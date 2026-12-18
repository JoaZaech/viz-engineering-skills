"""Contract tests for scripts/build.py and scripts/feedback.js: plain asserts, no pytest.

    /opt/anaconda3/bin/python skills/viz-prototype/tests/test_build.py     # any python that has `markdown`

Builds a small fixture project in a temp dir (two questions, each with one prototype and a decisions.md that follows
references/decisions-template.md) and checks what build.py makes of it. One prototype per question: no designs gallery.
"""
import shutil, subprocess, sys, tempfile, traceback
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent.parent / "scripts"
BUILD = SCRIPTS / "build.py"
D3 = "https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js"


def decisions_md(n, name, status, feedback=None):
    """A decisions.md with every section of decisions-template.md."""
    fb = feedback if feedback is not None else ["| 1 | 4/5 | Colours |"]
    return f"""# Prototype decisions: Q{n}: {name}?

{status}

## 1. Domain situation
| P1 | The persona decides on weekends | doc |
| P2 | Tone is plain | assumed |

## 2. Data abstraction
| P3 | One row per day | data |

## 3. Task abstraction
| P4 | The main task is {{compare, month}} | assumed |

## 4. The visualization
| P5 | Line of trips by month, one blue series | doc |
| P6 | Brush on month to filter the companion | doc |

**Principles:** Effectiveness: trips on aligned position; Gestalt connection: the line

## 5. Build
| P7 | D3 v7 | doc |

## 6. Open
- [ ] P2 Tone is plain: confirm

## 7. Feedback
| Round | Closeness | Issues |
|---|---|---|
{chr(10).join(fb)}

## 8. Outcome
Empty.

## 9. Link
Empty.
"""


PAGE = """<!doctype html><html><head><meta charset="utf-8"><title>t</title><script src="%s"></script></head><body>
<header><h1>Q%d: question</h1></header><main id="v"></main></body></html>"""


def make_project(root, status="| | |\n|---|---|\n| **Status** | round 1. Every call assumed |", link=False, feedback=None, extra_files=()):
    proto = root / "prototypes"
    for n, folder in ((1, "q1-alpha"), (2, "q2-beta")):
        f = proto / folder
        f.mkdir(parents=True)
        (f / "decisions.md").write_text(decisions_md(n, f"Question {n}", status, feedback))
        (f / "index.html").write_text(PAGE % (D3, n))
    if link:
        (proto / "link.html").write_text(PAGE % (D3, 1))
    for rel, text in extra_files:
        (proto / rel).write_text(text)
    return proto


def run(args, blocked=False, cwd=None):
    """Run build.py in a subprocess; blocked=True makes `import markdown` fail."""
    if blocked:
        code = ("import sys, runpy; sys.modules['markdown'] = None; sys.argv = %r; runpy.run_path(%r, run_name='__main__')"
                % ([str(BUILD)] + [str(a) for a in args], str(BUILD)))
        cmd = [sys.executable, "-c", code]
    else:
        cmd = [sys.executable, str(BUILD)] + [str(a) for a in args]
    r = subprocess.run(cmd, capture_output=True, text=True, cwd=cwd, timeout=120)
    return r.returncode, r.stdout + r.stderr


def tmp():
    return Path(tempfile.mkdtemp(prefix="viz-build-test-"))


def test_clean_build_and_hub():
    root = tmp() / "my-demo_project"
    proto = make_project(root, link=True)
    rc, out = run([proto])
    assert rc == 0, out
    assert "warning" not in out.lower() and "no Status" not in out and "section headings" not in out, out
    hub = (proto / "index.html").read_text()
    assert "<title>My Demo Project \u2014 prototypes</title>" in hub, hub[:300]
    assert "Seattle" not in hub
    for q in ("q1-alpha", "q2-beta"):
        assert f'"folder": "{q}"' in hub, q
    assert '"id": "q1"' in hub and '"id": "q2"' in hub
    assert '"HAS_LINK": true' in hub
    assert "interactive" not in hub.lower()  # the prototype is interactive; no separate round
    for page in ("compare.html", "q1-alpha/decisions.html", "q2-beta/decisions.html"):
        assert (proto / page).is_file(), page
    # pages got the pill and the vendored d3, inline
    for page in ("q1-alpha/index.html", "link.html"):
        s = (proto / page).read_text()
        assert "viz-feedback" in s and f'data-src="{D3}"' in s and f'<script src="{D3}"' not in s, page
    # the pill's assumptions are inlined as JSON, once per page even after a rebuild, and empty for link.html (no decisions.md beside it)
    rc, out = run([proto]); assert rc == 0, out
    for page, nn in (("q1-alpha/index.html", 1), ("link.html", 1)):
        assert (proto / page).read_text().count('id="viz-assumptions">') == nn, page
    blob = (proto / "q1-alpha/index.html").read_text().split('id="viz-assumptions">')[1].split("</script>")[0]
    assert "P2: Tone is plain" in blob and "P4: " in blob, blob  # every assumed row, and only those
    assert (proto / "link.html").read_text().split('id="viz-assumptions">')[1].startswith("[]")
    shutil.rmtree(root.parent)


def test_title_flag():
    root = tmp() / "x"
    proto = make_project(root)
    rc, out = run([proto, "--title", "Rides & Co"])
    assert rc == 0, out
    assert "<title>Rides &amp; Co</title>" in (proto / "index.html").read_text()
    shutil.rmtree(root.parent)


def test_closeness_and_principles_in_compare_and_decisions():
    root = tmp() / "proj"
    proto = make_project(root, extra_files=[("q1-alpha/feedback.md", "| Closeness | Issues |\n|---|---|\n| 1/5 | Colours |\n")])
    rc, out = run([proto])
    assert rc == 0, out
    cmp_ = (proto / "compare.html").read_text()
    assert '<span class="r">4/5</span>' in cmp_, "closeness badge missing"
    assert "1/5" not in cmp_, "feedback.md must not be parsed"
    assert "Effectiveness" in cmp_ and "Gestalt" in cmp_, "principle chips missing"
    assert 'index.html?thumb' in cmp_, "prototype thumbnail missing"
    assert 'style="--n:2"' in cmp_
    dec = (proto / "q1-alpha" / "decisions.html").read_text()
    assert "Your feedback" in dec and "4/5" in dec
    assert "Why these choices" in dec, "section-4 principles missing from decisions.html"
    shutil.rmtree(root.parent)


def test_only_current_round_counts():
    fb = ["| 1 | 5/5 |  |", "| 2 | 2/5 |  |"]
    root = tmp() / "proj"
    proto = make_project(root, status="**Status:** round 2. Reworked", feedback=fb)
    rc, out = run([proto])
    assert rc == 0, out
    assert "no Status line" not in out, out
    cmp_ = (proto / "compare.html").read_text()
    assert '<span class="r">2/5</span>' in cmp_ and '<span class="r">5/5</span>' not in cmp_, "bold **Status:** line not honoured"
    shutil.rmtree(root.parent)
    # `**Status**: round 2` too
    root = tmp() / "proj"
    proto = make_project(root, status="**Status**: round 2", feedback=fb)
    rc, out = run([proto])
    assert "no Status line" not in out and '<span class="r">2/5</span>' in (proto / "compare.html").read_text()
    shutil.rmtree(root.parent)


def test_missing_status_warns_and_falls_back():
    fb = ["| 1 | 5/5 |  |", "| 2 | 2/5 |  |"]
    root = tmp() / "proj"
    proto = make_project(root, status="Run unattended.", feedback=fb)
    rc, out = run([proto])
    assert rc == 0, out
    assert "decisions.md: no Status line, falling back to the highest feedback round" in out, out
    assert '<span class="r">2/5</span>' in (proto / "compare.html").read_text()  # highest round wins
    shutil.rmtree(root.parent)


def test_heading_problems_warn():
    root = tmp() / "proj"
    proto = make_project(root)
    p = proto / "q1-alpha" / "decisions.md"
    p.write_text(p.read_text().replace("## 6. Open", "## Open").replace("## 8. Outcome\nEmpty.\n\n", ""))
    rc, out = run([proto])
    assert rc == 0, out
    assert "q1-alpha/decisions.md: section headings" in out and "'## 6. Open'" in out and "'## 8. Outcome'" in out and "not numbered: '## Open'" in out, out
    assert "q2-beta/decisions.md: section headings" not in out
    shutil.rmtree(root.parent)


def test_vendor_without_markdown():
    root = tmp() / "proj"
    proto = make_project(root)
    rc, out = run(["--vendor", proto / "q1-alpha" / "index.html"], blocked=True)
    assert rc == 0, out
    assert f'data-src="{D3}"' in (proto / "q1-alpha" / "index.html").read_text()
    # the full build without markdown stops early with a one-line message and writes nothing
    rc, out = run([proto], blocked=True)
    assert rc != 0 and "pip install markdown" in out and len(out.strip().splitlines()) == 1, out
    assert not (proto / "index.html").exists()
    shutil.rmtree(root.parent)


def test_feedback_js_contract():
    js = (SCRIPTS / "feedback.js").read_text()
    for banned in ("localStorage", "showDirectoryPicker", "indexedDB", "sessionStorage"):
        assert banned not in js, f"feedback.js must not use {banned}"
    for needed in ('"feedback.md"', '"feedback-"', "beforeunload", "download", "thumb", "| Closeness | Issues |", "Pins", "viz-assumptions"):
        assert needed in js, needed
    # the multi-design machinery is gone ("Closest" the feature, not the .closest() DOM call)
    for gone in ("Closest", "data-design", "showDeleted", "skipDeleted"):
        assert gone not in js, f"feedback.js should no longer mention {gone}"
    # build.py's docstring documents none of the removed storage either
    assert "localStorage" not in BUILD.read_text() and "showDirectoryPicker" not in BUILD.read_text()


if __name__ == "__main__":
    try:
        import markdown  # noqa: F401
    except ImportError:
        sys.exit("test_build.py needs a python with `markdown` (try /opt/anaconda3/bin/python)")
    failed = 0
    for name, fn in sorted((k, v) for k, v in globals().items() if k.startswith("test_") and callable(v)):
        try:
            fn()
            print("ok  ", name)
        except Exception:  # noqa: BLE001
            failed += 1
            print("FAIL", name)
            traceback.print_exc()
    print(f"{failed} failed" if failed else "all passed")
    sys.exit(1 if failed else 0)
