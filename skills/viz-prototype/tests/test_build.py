"""Contract tests for scripts/build.py: plain asserts, no pytest.

    /opt/anaconda3/bin/python skills/viz-prototype/tests/test_build.py     # any python that has `markdown`

Builds a small fixture project in a temp dir (two questions, each with one prototype and a decisions.md that follows
references/decisions-template.md) and checks what build.py makes of it. One prototype per question: no designs gallery.
"""
import shutil, subprocess, sys, tempfile, traceback
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent.parent / "scripts"
BUILD = SCRIPTS / "build.py"
D3 = "https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js"


def decisions_md(n, name, status):
    """A decisions.md with every section of decisions-template.md."""
    return f"""# Prototype decisions: Q{n}: {name}?

{status}

## 1. Domain situation
| P1 | The persona decides on weekends | Task: the page must read in one glance | - | doc |
| P2 | Tone is plain | Task: no terms the persona lacks | - | assumed |

## 2. Data abstraction
| P3 | One row per day | Integrity: a month is a sum of its days | - | data |

## 3. Task abstraction
| P4 | The main task is {{compare, month}} | Task: the question names months | - | assumed |

## 4. The visualization
| P5 | Line of trips by month, one blue series | Effectiveness: trips on aligned position. Gestalt continuity: one path. | Pie per month. Stevens: angles read worse | doc |
| P6 | Brush on month to filter the companion | Gestalt connection: both read the same months. Cost: hidden until tried | A dropdown | user |

## 5. Build
| P7 | D3 v7 | Task: nothing to read here | - | doc |

## 6. Open
- [ ] P2 Tone is plain: confirm

## 7. Outcome
Empty.

## 8. Link
Empty.
"""


PAGE = """<!doctype html><html><head><meta charset="utf-8"><title>t</title><script src="%s"></script></head><body>
<header><h1>Q%d: question</h1></header><main id="v"></main></body></html>"""


def make_project(root, status="| | |\n|---|---|\n| **Status** | round 1. Every call assumed |", link=False, extra_files=()):
    proto = root / "prototypes"
    for n, folder in ((1, "q1-alpha"), (2, "q2-beta")):
        f = proto / folder
        f.mkdir(parents=True)
        (f / "decisions.md").write_text(decisions_md(n, f"Question {n}", status))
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
    # pages point d3 at the vendored sibling copy (relative src), not the CDN URL; no feedback pill is injected
    for page in ("q1-alpha/index.html", "link.html"):
        s = (proto / page).read_text()
        assert "vendor/d3@7.9.0/dist/d3.min.js" in s and f'src="{D3}"' not in s, page
        assert "viz-feedback" not in s and "viz-assumptions" not in s, page
    shutil.rmtree(root.parent)


def test_title_flag():
    root = tmp() / "x"
    proto = make_project(root)
    rc, out = run([proto, "--title", "Rides & Co"])
    assert rc == 0, out
    assert "<title>Rides &amp; Co</title>" in (proto / "index.html").read_text()
    shutil.rmtree(root.parent)


def test_principles_and_thumbnail_in_compare_and_decisions():
    root = tmp() / "proj"
    proto = make_project(root)
    rc, out = run([proto])
    assert rc == 0, out
    cmp_ = (proto / "compare.html").read_text()
    assert "Effectiveness" in cmp_ and "Gestalt" in cmp_, "principle chips missing"
    assert 'index.html?thumb' in cmp_, "prototype thumbnail missing"
    assert 'style="--n:2"' in cmp_
    assert 'class="r"' not in cmp_, "no closeness badge now that feedback is gone"
    dec = (proto / "q1-alpha" / "decisions.html").read_text()
    assert "Why it works" in dec and "Pie per month" in dec and "Trips on aligned position" in dec, "why / instead of missing"
    assert 'class="cost">hidden until tried' in dec, "trade-off not set apart"
    for name in ("Effectiveness", "Gestalt continuity", "Stevens"):
        assert f"<summary>{name}</summary>" in dec, name  # several per cell, the alternative too
    assert "The principles behind this design" in dec and "Used in P5" in dec
    assert dec.index("Needs your answer") < dec.index('data-copy="Q1 P2:') < dec.index("What you see"), "open row not on top"
    assert dec.count('class="copy"') == 7, "one copy button per decision, none twice"
    assert 'data-copy="Q1 P2: Tone is plain"' in dec
    assert "<textarea id" not in dec and "/viz-iterate" not in dec, "the page is read-only"
    assert "Your feedback" not in dec, "no feedback section now that it is removed"
    shutil.rmtree(root.parent)


def test_row_without_why_warns_and_still_builds():
    root = tmp() / "proj"
    proto = make_project(root)
    p = proto / "q1-alpha" / "decisions.md"
    p.write_text(p.read_text().replace("| P7 | D3 v7 | Task: nothing to read here | - | doc |", "| P7 | D3 v7 | doc |")
                 + "\n**Principles:** Effectiveness: trips on position\n")
    rc, out = run([proto])
    assert rc == 0, out
    assert "q1-alpha/decisions.md: no principle in the why of P7" in out and "q2-beta/decisions.md: no principle" not in out, out
    assert "No reason recorded" in (proto / "q1-alpha" / "decisions.html").read_text()
    shutil.rmtree(root.parent)


def test_heading_problems_warn():
    root = tmp() / "proj"
    proto = make_project(root)
    p = proto / "q1-alpha" / "decisions.md"
    p.write_text(p.read_text().replace("## 6. Open", "## Open").replace("## 7. Outcome\nEmpty.\n\n", ""))
    rc, out = run([proto])
    assert rc == 0, out
    assert "q1-alpha/decisions.md: section headings" in out and "'## 6. Open'" in out and "'## 7. Outcome'" in out and "not numbered: '## Open'" in out, out
    assert "q2-beta/decisions.md: section headings" not in out
    shutil.rmtree(root.parent)


def test_kit_use_is_checked():
    root = tmp() / "proj"
    proto = make_project(root)
    for folder, code in (("q1-alpha", 'import { page } from "../../kit/kit";\nui.axis(svg, a);\nsvg.append("text").attr("class", "tick");'),
                         ("q2-beta", 'const b = document.createElement("button");\nd3.axisLeft(y);\nconst kpi = `1 → 2`;\nd3.select(x).style("font-size", "9px");')):
        (proto / folder / "src").mkdir()
        (proto / folder / "src" / "main.ts").write_text(code)
    rc, out = run([proto])
    assert rc == 0, out
    assert "q1-alpha" not in out.split("built")[0], out
    assert "q2-beta: does not use the page kit" in out and "q2-beta/src/main.ts: own control, axis, arrow glyph, font or font size" in out, out
    shutil.rmtree(root.parent)


def test_axis_wanted_only_for_a_position_scale():
    root = tmp() / "proj"
    proto = make_project(root)
    head = 'import { page } from "../../kit/kit";\n'
    for folder, code in (("q1-alpha", "const x = d3.scaleBand(), y = d3.scaleBand(), c = d3.scaleSequential(d3.interpolateBlues);"),
                         ("q2-beta", "const y = d3.scaleLinear();")):
        (proto / folder / "src").mkdir()
        (proto / folder / "src" / "main.ts").write_text(head + code)
    rc, out = run([proto])
    assert rc == 0, out
    assert "q1-alpha: no axis" not in out, out
    assert "q2-beta: no axis (ui.axis)" in out, out
    shutil.rmtree(root.parent)


def test_vendor_without_markdown():
    root = tmp() / "proj"
    proto = make_project(root)
    rc, out = run(["--vendor", proto / "q1-alpha" / "index.html"], blocked=True)
    assert rc == 0, out
    assert "../vendor/d3@7.9.0/dist/d3.min.js" in (proto / "q1-alpha" / "index.html").read_text()
    # the full build without markdown stops early with a one-line message and writes nothing
    rc, out = run([proto], blocked=True)
    assert rc != 0 and "pip install markdown" in out and len(out.strip().splitlines()) == 1, out
    assert not (proto / "index.html").exists()
    shutil.rmtree(root.parent)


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
