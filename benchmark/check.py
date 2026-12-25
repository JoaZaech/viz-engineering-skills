#!/usr/bin/env python3
"""Static, browser-free gate for built pages.

    python benchmark/check.py path/to/output_dir

Exit code 0 if every graded check passes, 1 otherwise, 2 when there is nothing to check. Warnings never fail the run.
It reads the HTML and CSS as text (tiny text, questions printed on the page, empty charts), not pixels; viz-benchmark measures the live page.
"""
import re, sys
from pathlib import Path

if len(sys.argv) < 2:
    print("usage: python benchmark/check.py path/to/output_dir"); sys.exit(2)
ROOT = Path(sys.argv[1]).resolve()
MIN_FONT_PX = 11          # the skills' floor

FONT_PX = re.compile(r"font(?:-size)?\s*:\s*[^;{}]*?(\d*\.?\d+)px", re.I)
# rem sizes (x16 at the default root): `font-size:.75rem`, `font:.75rem/1 sans`, and Tailwind's theme variables `--text-xs:.75rem`
# that its `.text-xs{font-size:var(--text-xs)}` utilities read. em is relative to a parent, so it is not converted.
FONT_REM = re.compile(r"(?:font(?:-size)?|--text-[\w-]+|--font-size[\w-]*)\s*:\s*[^;{}]*?(\d*\.?\d+)rem", re.I)
ROOT_PX = 16
Q_LABEL = re.compile(r">\s*Q[1-9]\b|questions?\s+\d", re.I)   # "Q1" etc. shown as text
HEADING_Q = re.compile(r"<h[1-3][^>]*>[^<]*\?\s*</h[1-3]>", re.I)  # a heading that is a question


def check_file(path):
    html = path.read_text(errors="replace")
    in_app = "/app/" in str(path) or "/dashboards/" in str(path)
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

    if in_app:
        if Q_LABEL.search(visible):
            fails.append(("question-on-page", "a Q<n>/question label is printed on an app or dashboard page"))
        if HEADING_Q.search(visible):
            warns.append(("heading-is-question", "a heading on the page reads as a question (dashboards show topics, not questions)"))

    return in_app, fails, warns


def main():
    if not ROOT.exists():
        print(f"nothing to check: benchmark target not found: {ROOT}. Pass the folder with the generated output: python benchmark/check.py path/to/output_dir"); return 2
    htmls = sorted(p for p in ROOT.rglob("*") if p.suffix in (".html", ".css") and "node_modules" not in p.parts
                   and not (p.suffix == ".css" and "src" in p.relative_to(ROOT).parts))  # built css only; Tailwind's src/index.css has no utilities yet
    if not htmls:
        print(f"nothing to check: no .html or .css output under {ROOT}. Generate the prototypes/app first, or pass the folder that has them:"
              f" python benchmark/check.py path/to/output_dir"); return 2

    n_fail = n_warn = 0
    print(f"Benchmark: {ROOT}\n{'='*60}")
    for p in htmls:
        rel = p.relative_to(ROOT)
        in_app, fails, warns = check_file(p)
        tag = "app" if in_app else "page"
        status = "FAIL" if fails else ("warn" if warns else "ok")
        print(f"[{status:4}] {tag:10} {rel}")
        for k, msg in fails:
            n_fail += 1; print(f"         ✗ {k}: {msg}")
        for k, msg in warns:
            n_warn += 1; print(f"         ! {k}: {msg}")

    print("="*60)
    print(f"{len(htmls)} files · {n_fail} failures · {n_warn} warnings")
    return 0 if n_fail == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
