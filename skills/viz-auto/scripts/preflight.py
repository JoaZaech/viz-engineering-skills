#!/usr/bin/env python3
"""Preflight for an unattended viz run: what is present, what is missing, and what will be skipped without it.

    python preflight.py

Prints a table, then the exact screenshot / build commands to use (with the interpreter that actually has what they need), then a final
line `READY` or `DEGRADED: <what will be skipped>`. Always exits 0: a missing tool is information for the run, not a failure.
Checks: python version, python `markdown` (needed by build.py for decisions.html / compare.html / the hub), `node` and `npm` (the app
build), the npm registry (3 s timeout; offline is a valid answer), a Chromium-family browser (shared finder: viz-prototype/scripts/browser.py)
python `playwright` (screenshots with scroll/click and error capture) and the shadcn skill (the controls around the charts).
"""
import socket, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
PROTO = HERE.parent.parent / "viz-prototype" / "scripts"
sys.path.insert(0, str(PROTO))
import browser  # noqa: E402  (viz-prototype/scripts/browser.py, found relative to this file)


def run(cmd):
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=15)
        return r.stdout.strip() if r.returncode == 0 else None
    except (OSError, subprocess.SubprocessError):
        return None


def online(host="registry.npmjs.org", port=443, timeout=3):
    try:
        socket.create_connection((host, port), timeout=timeout).close()
        return True
    except OSError:
        return False


def shadcn_skill():
    """Where shadcn's skill is installed, for this user or this project; None when it is not."""
    for root in (Path.home(), Path.cwd()):
        for agent in (".claude", ".agents"):
            found = root / agent / "skills" / "shadcn" / "SKILL.md"
            if found.is_file():
                return str(found.parent)
    return None


def main():
    pys = browser.candidate_pythons()
    with_md = [p for p in pys if browser.python_has(p, "markdown")]
    with_pw = [p for p in pys if browser.python_has(p, "playwright")]
    br = browser.find_browser()
    node, npm = run(["node", "-v"]), run(["npm", "-v"])
    net = online()
    py_ok = sys.version_info >= (3, 9)
    shadcn = shadcn_skill()
    # the interpreter to use: markdown for build.py, playwright for shots; prefer one that has both
    both = [p for p in with_md if p in with_pw]
    build_py = (both or with_md or [None])[0]
    shot_py = (both or with_pw or [None])[0]

    rows = [
        ("python", f"{sys.version.split()[0]} ({sys.executable})", "ok" if py_ok else "OLD: 3.9+ expected", ""),
        ("python `markdown`", ", ".join(with_md) or "-", "ok" if with_md else "MISSING", "build.py cannot write decisions.html / compare.html / the hub (pip install markdown)"),
        ("node", node or "-", "ok" if node else "MISSING", "no app build (npm create vite / install / build)"),
        ("npm", npm or "-", "ok" if npm else "MISSING", "no app build"),
        ("network (registry.npmjs.org)", "reachable" if net else "unreachable", "ok" if net else "OFFLINE", "no npm installs: app skipped unless node_modules already exist; web fonts and CDN-only libraries won't load"),
        ("browser", br or "-", "ok" if br else "MISSING", "headless screenshots only via playwright's own chromium, if installed; otherwise not visually checked"),
        ("python `playwright`", ", ".join(with_pw) or "-", "ok" if with_pw else "MISSING", "shot.py falls back to the bare browser CLI: one viewport shot, no --scroll/--click/error capture"),
        ("shadcn skill", shadcn or "- (install: npx skills add shadcn/ui -g)", "ok" if shadcn else "MISSING", "no shadcn skill for the pages and the app: ask the user to run `npx skills add shadcn/ui -g`"),
    ]
    w = max(len(r[0]) for r in rows)
    print(f"{'check'.ljust(w)}  status   detail")
    for name, detail, status, _ in rows:
        print(f"{name.ljust(w)}  {status.ljust(8)} {detail}")

    shot = f"{shot_py or 'python3'} {PROTO / 'shot.py'} <url-or-file> <out.png> [--scroll] [--full] [--click SELECTOR] [--width 1000 --height 620]"
    build = f"{build_py or '<python with markdown>'} {PROTO / 'build.py'} prototypes"
    print("\nscreenshot:", shot)
    print("build:     ", build)
    print("vendor only (no markdown needed):", f"{sys.executable} {PROTO / 'build.py'} --vendor <page.html>")
    if with_md and with_pw and not both:
        print(f"note: markdown is only in {with_md[0]} and playwright only in {with_pw[0]}: use each for its own command")

    skipped = [skip for _, _, st, skip in rows if st != "ok" and skip]
    if not br and not with_pw:
        skipped = [s for s in skipped if not s.startswith("shot.py falls back")]
    print("\nREADY" if not skipped else "\nDEGRADED: " + "; ".join(skipped))
    return 0


if __name__ == "__main__":
    sys.exit(main())
