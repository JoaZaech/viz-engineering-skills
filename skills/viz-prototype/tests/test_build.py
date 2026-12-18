"""Contract tests for scripts/build.py and scripts/feedback.js: plain asserts, no pytest.

    /opt/anaconda3/bin/python skills/viz-prototype/tests/test_build.py     # any python that has `markdown`

Builds a small fixture project in a temp dir (two questions, decisions.md files that follow references/decisions-template.md, pages that
satisfy the page contract, section-7 feedback with a 5-star row and a deleted row) and checks what build.py makes of it.
"""
import re, shutil, subprocess, sys, tempfile, traceback
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent.parent / "scripts"
BUILD = SCRIPTS / "build.py"
D3 = "https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js"


def decisions_md(n, name, status, designs=2, feedback=None):
    """A decisions.md with every section of decisions-template.md."""
    names = ["Bars", "Lines", "Dots", "Table", "Rings", "Maps"][:designs]
    drows = "\n".join(
        f"| {i + 1} | {nm} | bars | position | colour | the share | hard to read small | Effectiveness: aligned position; Gestalt proximity: groups |"
        for i, nm in enumerate(names))
    fb = feedback if feedback is not None else ["| 1 | 1 Bars | 5/5 |  | Colours |", "| 1 | 2 Lines | 1/5 | deleted | Hard to read |"]
    return f"""# Prototype decisions: Q{n}: {name}?

{status}

## 1. Domain situation
| P1 | The persona decides on weekends | doc |
| P2 | Tone is plain | assumed |

## 2. Data abstraction
| P3 | One row per day | data |

## 3. Task abstraction
| P4 | The main task is {{compare, month}} | assumed |

## 4. Encoding
| # | Design | Marks | Strongest channel | Other channels | Best for | Trade-off | Principles |
|---|---|---|---|---|---|---|---|
{drows}

| P5 | One blue for the main series | user |

## 5. Build
| P6 | D3 v7 | doc |

## 6. Open
- [ ] P2 Tone is plain: confirm

## 7. Feedback
| Round | Design | Closeness | Status | Issues |
|---|---|---|---|---|
{chr(10).join(fb)}

## 8. Outcome
Empty.

## 9. Idiom round (round 2)
Empty.

## 10. Link round (round 3)
Empty.
"""


PAGE = """<!doctype html><html><head><meta charset="utf-8"><title>t</title><script src="%s"></script></head><body>
<header><h1>Q%d: question</h1></header><nav>%s</nav><main id="v"></main>
<script>const D=[%s];let cur=0;function show(i){cur=i;}</script></body></html>"""


def make_project(root, status="| | |\n|---|---|\n| **Status** | round 1. Every call assumed |", designs=2, link=False, feedback=None, extra_files=()):
    proto = root / "prototypes"
    for n, folder in ((1, "q1-alpha"), (2, "q2-beta")):
        f = proto / folder
        f.mkdir(parents=True)
        (f / "decisions.md").write_text(decisions_md(n, f"Question {n}", status, designs, feedback))
        nav = "".join(f'<button data-design="{i + 1}">{i + 1}</button>' for i in range(designs))
        (f / "index.html").write_text(PAGE % (D3, n, nav, ",".join('{short:"d%d"}' % (i + 1) for i in range(designs))))
        (f / "interactive.html").write_text(PAGE % (D3, n, "", '{short:"one"}')) if n == 1 else None
    if link:
        (proto / "link.html").write_text(PAGE % (D3, 1, "", '{short:"link"}'))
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
    assert '"interactive": true' in hub and '"interactive": false' in hub  # only q1 has interactive.html
    for page in ("compare.html", "q1-alpha/decisions.html", "q2-beta/decisions.html"):
        assert (proto / page).is_file(), page
    # pages got the pill and the vendored d3, inline
    for page in ("q1-alpha/index.html", "q1-alpha/interactive.html", "link.html"):
        s = (proto / page).read_text()
        assert "viz-feedback" in s and f'data-src="{D3}"' in s and f'<script src="{D3}"' not in s, page
    # the pill's assumptions are inlined as JSON, once per page even after a rebuild, and empty for link.html (no decisions.md beside it)
    rc, out = run([proto]); assert rc == 0, out
    for page, n in (("q1-alpha/index.html", 1), ("q1-alpha/interactive.html", 1), ("link.html", 1)):
        assert (proto / page).read_text().count('id="viz-assumptions">') == n, page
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


def test_stars_and_deleted_in_compare_and_decisions():
    root = tmp() / "proj"
    proto = make_project(root, extra_files=[("q1-alpha/feedback.md", "| Design | Closeness | Status | Issues |\n|---|---|---|---|\n| 1 Bars | 1/5 | deleted |  |\n"),
                                            ("feedback-link.md", "| Design | Closeness | Status | Issues |\n|---|---|---|---|\n| 1 x | 3/5 |  |  |\n")])
    rc, out = run([proto])
    assert rc == 0, out
    cmp_ = (proto / "compare.html").read_text()
    assert '<span class="r">5/5</span>' in cmp_, "5-star badge missing"
    assert '<span class="r dead">deleted</span>' in cmp_, "deleted badge missing"
    assert 'class="th deleted"' in cmp_
    assert "3/5" not in cmp_, "feedback-*.md must not be parsed"
    assert "style=\"--n:2\"" in cmp_
    dec = (proto / "q1-alpha" / "decisions.html").read_text()
    assert "Your feedback" in dec and "5/5" in dec and "deleted" in dec
    shutil.rmtree(root.parent)


def test_only_current_round_counts():
    fb = ["| 1 | 1 Bars | 5/5 |  |  |", "| 2 | 1 Bars | 2/5 |  |  |"]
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
    fb = ["| 1 | 1 Bars | 5/5 |  |  |", "| 2 | 1 Bars | 2/5 |  |  |"]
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


def test_design_counts():
    for n, ok in ((1, True), (5, True), (6, False)):
        root = tmp() / "proj"
        proto = make_project(root, designs=n)
        rc, out = run([proto])
        if ok:
            assert rc == 0, (n, out)
            assert f'style="--n:{n}"' in (proto / "compare.html").read_text()
        else:
            assert rc != 0 and "1-5 designs" in out, (n, rc, out)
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
    for needed in ('"feedback.md"', '"feedback-"', "beforeunload", "download", "thumb", "| Design | Closeness | Status | Issues |", "closest", "Pins", "viz-assumptions"):
        assert needed in js, needed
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
