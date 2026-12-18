#!/usr/bin/env python3
"""Static, browser-free quality gate for the visualizations these skills produce.

The benchmark is the committed visual output under examples/ (the fixed reference).
This checker validates any such output against the rules the skills themselves assert,
so a skill change that regresses the output is caught without a browser or a server.

    python benchmark/check.py                      # checks examples/seattle-rides
    python benchmark/check.py path/to/output_dir   # checks regenerated output

Exit code 0 if every graded check passes, 1 otherwise, 2 when there is nothing to check. Warnings never fail the run.
It reads the HTML as text — it does not render it, so it catches structural and
rule violations (tiny text in px or rem, in .html and built .css, missing D3, questions printed on the page, empty charts),
not pixels. Open the HTML files in a browser for the visual judgement.
"""
import re, sys
from pathlib import Path

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else "examples/seattle-rides").resolve()
MIN_FONT_PX = 12          # impeccable/accessibility floor: no text below 12px
D3_PIN = "d3@7"           # skills mandate D3 v7, pinned from the CDN

FONT_PX = re.compile(r"font(?:-size)?\s*:\s*[^;{}]*?(\d*\.?\d+)px", re.I)
# rem sizes (x16 at the default root): `font-size:.75rem`, `font:.75rem/1 sans`, and Tailwind's theme variables `--text-xs:.75rem`
# that its `.text-xs{font-size:var(--text-xs)}` utilities read. em is relative to a parent, so it is not converted.
FONT_REM = re.compile(r"(?:font(?:-size)?|--text-[\w-]+|--font-size[\w-]*)\s*:\s*[^;{}]*?(\d*\.?\d+)rem", re.I)
ROOT_PX = 16
Q_LABEL = re.compile(r">\s*Q[1-9]\b|questions?\s+\d", re.I)   # "Q1" etc. shown as text
HEADING_Q = re.compile(r"<h[1-3][^>]*>[^<]*\?\s*</h[1-3]>", re.I)  # a heading that is a question
DRAWN = re.compile(r"\.(append|selectAll)\(\s*['\"](rect|circle|path|line|g)['\"]|<(rect|circle|path|line)\b", re.I)


def classify(html, path):
    is_chart = bool(re.search(r"d3(@7|\.v7|\.min\.js)", html))  # loads D3; marks are drawn at runtime
    in_app = "/app/" in str(path) or "/dashboards/" in str(path)
    return is_chart, in_app


def check_file(path):
    html = path.read_text(errors="replace")
    is_chart, in_app = classify(html, path)
    fails, warns = [], []

    # strip <script> bodies before scanning for on-page text, so JS string literals
    # like a question inside code don't count as printed text
    visible = re.sub(r"<script\b.*?</script>", "", html, flags=re.S | re.I)

    px = {float(m) for m in FONT_PX.findall(html) if float(m) < MIN_FONT_PX}
    rem = {float(m) * ROOT_PX for m in FONT_REM.findall(html) if float(m) * ROOT_PX < MIN_FONT_PX}
    tiny = sorted(px | rem)
    if tiny:
        fails.append(("tiny-text", f"font sizes below {MIN_FONT_PX}px: {', '.join(f'{t:g}px' for t in tiny)}"
                      + (" (rem sizes counted at 16px)" if rem else "")))

    if is_chart and D3_PIN not in html:
        fails.append(("d3-unpinned", "chart page does not load D3 v7 from the pinned CDN"))

    if is_chart and not DRAWN.search(html):
        fails.append(("empty-chart", "loads D3 but draws no marks (no rect/circle/path/line/append found)"))

    if in_app:
        if Q_LABEL.search(visible):
            fails.append(("question-on-page", "a Q<n>/question label is printed on an app or dashboard page"))
        if HEADING_Q.search(visible):
            warns.append(("heading-is-question", "a heading on the page reads as a question (dashboards show topics, not questions)"))

    return is_chart, in_app, fails, warns


def main():
    if not ROOT.exists():
        print(f"nothing to check: benchmark target not found: {ROOT}. Pass the folder with the generated output: python benchmark/check.py path/to/output_dir"); return 2
    htmls = sorted(p for p in ROOT.rglob("*") if p.suffix in (".html", ".css") and "node_modules" not in p.parts
                   and not (p.suffix == ".css" and "src" in p.relative_to(ROOT).parts))  # built css only; Tailwind's src/index.css has no utilities yet
    if not htmls:
        print(f"nothing to check: no .html or .css output under {ROOT}. Generate the prototypes/app first, or pass the folder that has them:"
              f" python benchmark/check.py path/to/output_dir"); return 2

    n_chart = n_fail = n_warn = 0
    print(f"Benchmark: {ROOT}\n{'='*60}")
    for p in htmls:
        rel = p.relative_to(ROOT)
        is_chart, in_app, fails, warns = check_file(p)
        n_chart += is_chart
        tag = "chart" if is_chart else "page"
        tag += "/app" if in_app else ""
        status = "FAIL" if fails else ("warn" if warns else "ok")
        print(f"[{status:4}] {tag:10} {rel}")
        for k, msg in fails:
            n_fail += 1; print(f"         ✗ {k}: {msg}")
        for k, msg in warns:
            n_warn += 1; print(f"         ! {k}: {msg}")

    print("="*60)
    print(f"{len(htmls)} files · {n_chart} chart pages · {n_fail} failures · {n_warn} warnings")
    return 0 if n_fail == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
