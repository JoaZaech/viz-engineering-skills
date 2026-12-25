#!/usr/bin/env python3
"""Screenshot a page headlessly, with whatever browser is on the machine.

    python shot.py <url-or-file> <out.png> [--width 1000 --height 620 --wait-ms 600 --scroll --full --click SELECTOR ... --do ACTION ... --session LOG --vision KIND]

- <url-or-file>: an http(s)/file URL, or a local path (turned into a file:// URL). No server is needed or started.
- Browser: env VIZ_BROWSER, then Chrome/Chromium/Brave/Edge at their standard paths, then `which` (see browser.py).
- Preferred driver: python playwright (launched with the browser found, or playwright's own chromium when none is found). It waits for
  fonts, supports --scroll / --full / --click and reports console and page errors. Without playwright for this interpreter it falls back to
  `<browser> --headless=new --screenshot=...` with a throw-away profile (never your own running browser's) and a hard kill after 60 s;
  that fallback takes a single viewport shot at the load event with remote fonts disabled and ignores --scroll/--full/--click/--do (it says so).
- --scroll: scrolls the whole page in viewport steps, pausing at each, so lazy-loaded content (compare.html's thumbnails) renders; then
  returns to the top before the shot. --full: capture the whole page height, not just the viewport. --click SELECTOR (repeatable):
  click the element, in order, before the shot (e.g. the nav button of design 3).
- --do ACTION (repeatable): act on the page like a person, at viewport pixels, in order, after --click and before the shot:
  "hover X,Y", "click X,Y", "doubleclick X,Y", "drag X,Y X2,Y2", "scroll X,Y DY" (wheel at that point, positive is down) or
  "type X,Y some text" (click there, replace what it holds, press Enter: search boxes, and native dropdowns by option name).
  Every call starts from a fresh page, so repeat the earlier actions to go one step further, or use --session.
- --session LOG: use the page across calls. Replays the actions recorded in LOG, does the new --do ones, takes the shot and records
  them, so each call goes on where the last one stopped. No --do: look again. Delete LOG to start over. Needs python playwright.
- --vision KIND: take the shot as such a reader sees it (Chrome's emulation): deuteranopia, protanopia, tritanopia (colour blindness),
  achromatopsia (no colour) or blurredVision (what stands out at a squint). Needs python playwright.
- Prints the console errors and uncaught page errors it saw. Exit codes: 0 shot taken; 1 the page threw an uncaught error (shot still
  saved); 2 no shot could be taken (no browser, bad input, browser failed or timed out). A failed remote font is reported as a note,
  not an error, so an offline run isn't failed for it.
- Only ever stops the processes it started itself.
"""
import argparse, json, os, shutil, signal, subprocess, sys, tempfile, time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from browser import find_browser  # noqa: E402

HARD_KILL_S = 60


def die(msg):
    print(msg, file=sys.stderr)
    sys.exit(2)


def to_url(arg):
    if "://" in arg:
        return arg
    p = Path(arg).expanduser()
    if not p.exists():
        die(f"shot.py: no such file: {arg}")
    return p.resolve().as_uri()


def parse_action(text):
    """'drag 10,20 30,40' -> ('drag', [10, 20, 30, 40]); 'type 10,20 Old Town' -> ('type', [10, 20, 'Old Town'])"""
    words = text.split(None, 2)
    if words[:1] == ["type"] and len(words) == 3:
        try:
            x, y = map(float, words[1].split(","))
            return "type", [x, y, words[2]]
        except ValueError:
            pass
    name, *rest = text.replace(",", " ").split() or [""]
    want = {"hover": 2, "click": 2, "doubleclick": 2, "drag": 4, "scroll": 3}
    try:
        nums = [float(n) for n in rest]
    except ValueError:
        nums = []
    if len(nums) != want.get(name):
        raise argparse.ArgumentTypeError(f"'{text}' is not hover|click|doubleclick X,Y, drag X,Y X2,Y2, scroll X,Y DY or type X,Y TEXT")
    return name, nums


def act(page, name, n):
    page.mouse.move(n[0], n[1], steps=5)
    if name == "click":
        page.mouse.click(n[0], n[1])
    elif name == "doubleclick":
        page.mouse.dblclick(n[0], n[1])
    elif name == "drag":
        page.mouse.down()
        page.mouse.move(n[2], n[3], steps=12)
        page.mouse.up()
    elif name == "scroll":
        page.mouse.wheel(0, n[2])
    elif name == "type":
        page.mouse.click(n[0], n[1])
        page.keyboard.press("ControlOrMeta+a")
        page.keyboard.type(n[2])
        page.keyboard.press("Enter")
    page.wait_for_timeout(200)


def shot_playwright(url, out, a, browser):
    from playwright.sync_api import sync_playwright, Error as PWError
    errors, notes = [], []
    with sync_playwright() as pw:
        kw = {"headless": True}
        if browser:
            kw["executable_path"] = browser
        try:
            br = pw.chromium.launch(**kw)
        except PWError as e:
            if browser:  # the found browser wouldn't launch under playwright: try playwright's own chromium
                notes.append(f"playwright could not launch {browser} ({str(e).splitlines()[0]}); trying its own chromium")
                br = pw.chromium.launch(headless=True)
            else:
                raise
        try:
            page = br.new_page(viewport={"width": a.width, "height": a.height})
            page.on("pageerror", lambda e: errors.append(f"page error: {e}"))
            page.on("console", lambda m: m.type == "error" and (notes if "Failed to load resource" in m.text else errors).append(
                f"console error: {m.text}"))
            page.on("requestfailed", lambda r: notes.append(f"request failed: {r.url[:100]}"))
            page.goto(url, wait_until="domcontentloaded", timeout=30000)
            try:
                page.wait_for_load_state("load", timeout=10000)
            except PWError:
                notes.append("load event not reached in 10 s; shot taken anyway")
            try:  # web fonts decide label widths; never wait on them for more than 5 s
                page.evaluate("Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 5000))])")
            except PWError:
                pass
            if a.scroll:
                page.evaluate("""async () => {
                    const sleep = ms => new Promise(r => setTimeout(r, ms));
                    for (let y = 0; y < document.documentElement.scrollHeight; y += Math.max(200, innerHeight - 100)) { scrollTo(0, y); await sleep(250); }
                    scrollTo(0, document.documentElement.scrollHeight); await sleep(400); scrollTo(0, 0); await sleep(200);
                }""")
            for sel in a.click or []:
                page.click(sel, timeout=5000)
                page.wait_for_timeout(200)
            if a.session:  # each action was chosen from a settled picture, so replay it onto a settled page
                page.wait_for_timeout(a.wait_ms)
            for name, nums in a.do or []:
                act(page, name, nums)
                if a.session:
                    page.wait_for_timeout(a.wait_ms)
            page.wait_for_timeout(a.wait_ms)
            if a.vision:
                page.context.new_cdp_session(page).send("Emulation.setEmulatedVisionDeficiency", {"type": a.vision})
            page.screenshot(path=out, full_page=a.full)
        finally:
            br.close()
    return errors, notes


def shot_cli(url, out, a, browser):
    notes = []
    for flag, on in (("--scroll", a.scroll), ("--full", a.full), ("--click", a.click), ("--do", a.do)):
        if on:
            notes.append(f"{flag} ignored: it needs python playwright (this interpreter has none); single viewport shot only")
    notes.append("cli fallback: remote web fonts are disabled (pages that draw after fonts load come out blank otherwise) and the shot "
                 "is taken at the load event, so labels use the fallback font: label widths can differ from the real page")
    prof = tempfile.mkdtemp(prefix="viz-shot-")
    cmd = [browser, "--headless=new", f"--screenshot={Path(out).resolve()}", f"--window-size={a.width},{a.height}",
           f"--user-data-dir={prof}", "--hide-scrollbars", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
           "--force-device-scale-factor=1", "--disable-remote-fonts", url]
    # a fresh profile makes this a new browser process even when the same browser is open elsewhere; no virtual-time-budget: it hangs
    # on remote fonts. Own process group, so a hang is killed with all of its children and nothing else. Some builds write the file
    # and never exit, so a stable non-empty file also ends the wait.
    target = Path(out).resolve()
    if target.exists():
        target.unlink()
    logf = tempfile.TemporaryFile(mode="w+")
    p = subprocess.Popen(cmd, stdout=logf, stderr=subprocess.STDOUT, text=True, start_new_session=True)
    t0, last, stable = time.time(), -1, 0.0
    try:
        while time.time() - t0 < HARD_KILL_S:
            size = target.stat().st_size if target.exists() else 0
            if p.poll() is not None:
                break
            if size and size == last:
                stable += 0.25
                if stable >= 1.0:
                    break
            else:
                stable = 0.0
            last = size
            time.sleep(0.25)
        else:
            raise RuntimeError(f"browser wrote no screenshot within {HARD_KILL_S} s, killed")
    finally:
        try:
            os.killpg(p.pid, signal.SIGKILL)  # our own process group only: the browser we started and its children
        except (ProcessLookupError, PermissionError):
            pass
        p.wait()
        shutil.rmtree(prof, ignore_errors=True)
    logf.seek(0)
    log = logf.read()
    errors = [l.strip() for l in (log or "").splitlines() if "ERROR:CONSOLE" in l]
    return errors, notes


def main():
    ap = argparse.ArgumentParser(description="Screenshot a page with a headless browser.")
    ap.add_argument("url", metavar="url-or-file")
    ap.add_argument("out", metavar="out.png")
    ap.add_argument("--width", type=int, default=1000)
    ap.add_argument("--height", type=int, default=620)
    ap.add_argument("--wait-ms", type=int, default=600, help="extra wait after load, before the shot (default 600)")
    ap.add_argument("--scroll", action="store_true", help="scroll the full page first so lazy content renders")
    ap.add_argument("--full", action="store_true", help="capture the full page height")
    ap.add_argument("--click", action="append", metavar="SELECTOR", help="click this selector before the shot (repeatable, in order)")
    ap.add_argument("--do", action="append", type=parse_action, metavar="ACTION",
                    help='act at viewport pixels before the shot, e.g. "hover 500,300" (repeatable, in order)')
    ap.add_argument("--session", metavar="LOG", help="keep the page's state across calls: replay LOG, then --do, and record them")
    ap.add_argument("--vision", choices=["deuteranopia", "protanopia", "tritanopia", "achromatopsia", "blurredVision"],
                    help="emulate how such a reader sees the page")
    a = ap.parse_args()
    log = Path(a.session).expanduser() if a.session else None
    if log and log.exists():
        try:
            a.do = json.loads(log.read_text(encoding="utf-8")) + (a.do or [])
        except ValueError:
            die(f"shot.py: {log} is not a session log")
    url = to_url(a.url)
    out = str(Path(a.out).expanduser())
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    browser = find_browser()
    try:
        import playwright.sync_api  # noqa: F401
        have_pw = True
    except ImportError:
        have_pw = False
    if log and not have_pw:
        die("shot.py: --session needs python playwright; see viz-auto/scripts/preflight.py")
    if a.vision and not have_pw:  # a plain shot would pass for the emulated one
        die("shot.py: --vision needs python playwright; see viz-auto/scripts/preflight.py")
    if not have_pw and not browser:
        die("shot.py: no browser found and python playwright is not installed here. Set VIZ_BROWSER to a Chrome/Chromium/Brave/Edge "
                 "executable, or use an interpreter with playwright (see viz-auto/scripts/preflight.py).")
    try:
        errors, notes = shot_playwright(url, out, a, browser) if have_pw else shot_cli(url, out, a, browser)
    except Exception as e:  # noqa: BLE001 - report any driver failure as "no shot"
        if have_pw and browser and not log and not a.vision:
            print(f"shot.py: playwright failed ({str(e).splitlines()[0]}); trying the browser directly", file=sys.stderr)
            try:
                errors, notes = shot_cli(url, out, a, browser)
            except Exception as e2:  # noqa: BLE001
                die(f"shot.py: {e2}")
        else:
            die(f"shot.py: {str(e).splitlines()[0] if str(e) else e}")
    if not Path(out).is_file() or Path(out).stat().st_size == 0:
        die(f"shot.py: the browser exited but wrote no screenshot to {out}")
    if log:
        log.write_text(json.dumps(a.do or []), encoding="utf-8")
        print(f"session: {len(a.do or [])} action(s) so far")
    for n in notes:
        print("note:", n)
    for e in errors:
        print(e)
    print(f"{out} ({a.width}x{a.height}{', full page' if a.full else ''}) via {'playwright' if have_pw else 'cli'}: "
          f"{browser or 'playwright chromium'}; {len(errors)} error(s)")
    sys.exit(1 if any(e.startswith("page error") for e in errors) else 0)


if __name__ == "__main__":
    main()
