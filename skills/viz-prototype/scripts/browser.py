"""Find a Chromium-family browser (and the python interpreters that can drive it). Shared by shot.py and viz-auto's preflight.py.

    python browser.py            # prints the browser found, or nothing and exit 1

Order: env VIZ_BROWSER (a path or a command name), then the standard macOS/Linux/Windows install paths for Chrome, Chromium, Brave and
Edge, then `which` for google-chrome / chromium / chromium-browser / brave. Nothing here starts or stops a browser.
"""
import os, shutil, subprocess, sys
from pathlib import Path

APP_PATHS = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "~/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "~/Applications/Chromium.app/Contents/MacOS/Chromium",
    "~/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser",
    "/usr/bin/brave-browser", "/usr/bin/brave", "/usr/bin/microsoft-edge", "/snap/bin/chromium",
    "/opt/google/chrome/chrome", "/opt/brave.com/brave/brave",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
]
COMMANDS = ["google-chrome", "chromium", "chromium-browser", "brave"]


def find_browser():
    """Path of the first usable browser, or None."""
    env = os.environ.get("VIZ_BROWSER", "").strip()
    if env:
        p = Path(env).expanduser()
        if p.is_file():
            return str(p)
        w = shutil.which(env)
        if w:
            return w
    for c in APP_PATHS:
        p = Path(c).expanduser()
        if p.is_file() and os.access(p, os.X_OK):
            return str(p)
    for c in COMMANDS:
        w = shutil.which(c)
        if w:
            return w
    return None


def candidate_pythons():
    """Distinct python interpreters on this machine worth asking about: the running one, the PATH ones, common Anaconda/Homebrew ones."""
    seen, out = set(), []
    for c in [sys.executable, shutil.which("python3"), shutil.which("python"), "/opt/anaconda3/bin/python",
              "/opt/homebrew/bin/python3", "/usr/local/bin/python3", "/usr/bin/python3",
              str(Path("~/anaconda3/bin/python").expanduser()), str(Path("~/miniconda3/bin/python").expanduser())]:
        if c and Path(c).is_file():
            r = str(Path(c).resolve())
            if r not in seen:
                seen.add(r)
                out.append(c)
    return out


def python_has(py, module):
    """True when interpreter `py` can import `module` (asks the interpreter; never imports into this process)."""
    try:
        return subprocess.run([py, "-I", "-c", f"import {module}"], capture_output=True, timeout=20).returncode == 0
    except (OSError, subprocess.SubprocessError):
        return False


def python_version(py):
    try:
        return subprocess.run([py, "-I", "-c", "import platform;print(platform.python_version())"],
                              capture_output=True, text=True, timeout=20).stdout.strip()
    except (OSError, subprocess.SubprocessError):
        return "?"


if __name__ == "__main__":
    b = find_browser()
    print(b or "no browser found (set VIZ_BROWSER to a Chrome/Chromium/Brave/Edge executable)")
    sys.exit(0 if b else 1)
