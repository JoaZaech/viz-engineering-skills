#!/usr/bin/env python3
"""Measure labels, interactions, motion, speed and memory on the live page. Needs python playwright.

    python probe.py <page.html> <gestures.json> <out_dir> [<page built on more data.html> ...]

gestures.json (example: ../references/formats.md): {"viewport": [w, h], "gestures": [{"id", "name", "keeps_items", "do": [...], "undo": [...]}]}
with the actions of viz-prototype's `shot.py --do`. For each gesture, on a fresh page, it records what changed, how fast, how the marks
moved and whether "undo" brings the start back. It also times the first draw, reads the memory held and repeats each gesture to
see whether it piles up; a page built on more data gets the same draw, memory and feedback checks as "Scaling". It writes out_dir/probe.json (checks for score.py, unscored leads, every string on the start page),
one <state>.png per state, and <id>-film.png (frames from before to after) for each gesture that moves marks.
Limits: HTML and SVG only (a canvas is one picture to it); timings are this machine's; motion is what follows a click or the release of a
drag, since during a drag or scroll the view should follow the hand. Exit 0: written; 2: could not run.
"""
import base64, json, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "viz-prototype/scripts"))
from browser import find_browser  # noqa: E402
from shot import act, parse_action, to_url  # noqa: E402

RULES = 6  # raise it when a check here or a judged statement in references/judging.md changes: score.py compares only equal rules
MIN_FONT = 11                                     # viz-prototype's floor
CONTRAST, CONTRAST_LARGE, MARK_CONTRAST = 4.5, 3.0, 3.0   # WCAG 1.4.3, 1.4.11
MIN_TARGET = 24                                   # WCAG 2.5.8
MAX_WORDS, NARROW = 6, 1024                       # a label names; a page fits a small laptop window
RESPOND = {"hover": 100, "drag": 100, "scroll": 100, "click": 1000, "doubleclick": 1000, "type": 1000}  # viz-encoding step 5
FRAME = 17                                        # a response is only seen at the next frame
MAX_MOTION, MAX_GAP = 2000, 100                   # longest tested animation (Heer & Robertson 2007); a visible stutter
WATCH, QUIET = 2600, 500                          # ms observed after a gesture: at most, and without any change
BUDGETS = {"draw_ms": 2000, "memory_mb": 100}     # defaults; the user's own are in test.json's "budgets", with hover_ms and click_ms
MAX_LEAK = 5                                      # MB over ten repeats
MAX_MARKS = 10000                                 # viz-prototype's SVG budget
MARKS = "document.querySelectorAll('svg path, svg line, svg polyline, svg rect, svg circle').length"
# when the page last changed while it was first drawn
DRAWN = "window.__drawn = 0; new MutationObserver(() => { const t = performance.now(); if (t < 10000) window.__drawn = t; }).observe(document, {subtree: true, childList: true, attributes: true, characterData: true});"

JS = r"""
(() => {
  const P = window.__probe = {ids: new WeakMap(), next: 1};
  P.touched = performance.now();
  new MutationObserver(() => { P.touched = performance.now(); }).observe(document.body, {subtree: true, childList: true, attributes: true, characterData: true});
  P.quiet = (still, most, first) => new Promise(done => { const t0 = performance.now(); const look = () => { const t = performance.now();
    (t - Math.max(t0, P.touched) >= still && (!first || P.seen)) || t - t0 >= most ? done() : setTimeout(look, 50); }; look(); });
  const id = e => { if (!P.ids.has(e)) P.ids.set(e, P.next++); return P.ids.get(e); };
  const SHAPES = new Set(['rect','circle','ellipse','path','line','polygon','polyline']);
  const alpha = e => { let a = 1; for (; e && e.nodeType === 1; e = e.parentElement) a *= +getComputedStyle(e).opacity; return a; };
  const visible = e => e.checkVisibility({visibilityProperty: true}) && alpha(e) > 0.15;
  const box = r => [r.left, r.top, r.right, r.bottom].map(v => Math.round(v * 10) / 10);
  const elements = () => [...document.body.querySelectorAll('*')].filter(e => !['SCRIPT','STYLE'].includes(e.tagName)).slice(0, 4000);

  // the opaque floating panel an element sits on, if any: a tooltip may cover labels
  const panel = e => { for (; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e);
    if (/absolute|fixed/.test(s.position) && !/rgba\(.*, 0\)|transparent/.test(s.backgroundColor)) return e; } return null; };

  P.texts = () => { const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const t = w.currentNode, e = t.parentElement;
      if (!t.data.trim() || ['SCRIPT','STYLE','OPTION','TITLE','DESC','NOSCRIPT'].includes(e.tagName.toUpperCase()) || !visible(e)) continue;
      const g = document.createRange(); g.selectNodeContents(t); const r = g.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      const s = getComputedStyle(e), svg = e instanceof SVGElement, m = svg && e.getScreenCTM ? e.getScreenCTM() : null;
      let cut = 0;
      for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) {
        const o = getComputedStyle(a); if (a === document.body || (o.overflowX === 'visible' && o.overflowY === 'visible')) continue;
        if (a instanceof SVGElement && a.tagName !== 'svg') continue;
        const b = a.getBoundingClientRect(), scrolls = /auto|scroll/.test(o.overflowX + o.overflowY);
        if (!scrolls) cut = Math.max(cut, b.left - r.left, b.top - r.top, r.right - b.right, r.bottom - b.bottom); }
      cut = Math.max(cut, -r.left - scrollX, -r.top - scrollY);
      const p = panel(e);
      out.push({full: t.data.trim().replace(/\s+/g, ' '), text: t.data.trim().replace(/\s+/g, ' ').slice(0, 60), box: box(r), px: parseFloat(s.fontSize) * (m ? Math.hypot(m.b, m.d) : 1),
        bold: +s.fontWeight >= 700, color: svg ? s.fill : s.color, alpha: alpha(e) * (svg ? +s.fillOpacity : 1), cut: Math.round(cut), panel: p ? id(p) : 0, off: !!e.closest(':disabled, [aria-disabled="true"]')}); }
    return out; };

  P.marks = () => { const seen = {};
    for (const e of document.querySelectorAll('svg path, svg line, svg polyline, svg rect, svg circle')) { if (!visible(e)) continue;
      const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (r.width + r.height < 20) continue;
      const line = s.fill === 'none' || e.tagName === 'line', c = line ? s.stroke : s.fill;
      if (!/^rgb/.test(c)) continue;
      const k = c + alpha(e); seen[k] ??= {color: c, alpha: alpha(e) * (line ? +s.strokeOpacity : +s.fillOpacity), kind: line ? 'line' : 'area', n: 0}; seen[k].n++; }
    return Object.values(seen); };

  P.snap = () => { const m = new Map(); for (const e of elements()) { const r = e.getBoundingClientRect(), s = SHAPES.has(e.tagName);
      m.set(id(e), {b: box(r), d: s ? (e.getAttribute('d') || '') : '', mark: s && visible(e) && r.width + r.height > 3,
        ctl: /^(BUTTON|INPUT|SELECT|LABEL)$/.test(e.tagName) || e.getAttribute('role') === 'button'}); } return m; };
  // one string per visible element: equal lists mean the page looks the same
  P.print = () => elements().filter(e => visible(e) && !(e.tagName === 'rect' && !(e.getBoundingClientRect().width && e.getBoundingClientRect().height))).map(e => { const s = getComputedStyle(e), leaf = !e.children.length;
      return [e.tagName, box(e.getBoundingClientRect()).map(Math.round), e.getAttribute('d') || '', leaf ? e.textContent : '', leaf ? s.fill + s.color + s.stroke + s.opacity : ''].join('|'); }).sort().join('\n');

  P.target = (x, y) => { const e = document.elementFromPoint(x, y); if (!e) return null;
    let t = e; while (t.parentElement && getComputedStyle(t.parentElement).cursor === 'pointer') t = t.parentElement;
    const r = t.getBoundingClientRect(); let f = e; while (f && !(f.tabIndex >= 0)) f = f.parentElement;
    return {w: Math.round(r.width), h: Math.round(r.height), clickable: getComputedStyle(t).cursor === 'pointer', focusable: !!f}; };

  P.watch = () => { const now = () => performance.now();
    P.last = null; P.lag = 0; P.seen = false; P.waiting = false; P.muts = []; P.base = null; P.frames = []; P.changed = new Set();
    for (const k of ['pointermove','pointerdown','pointerup','click','dblclick','wheel'])
      addEventListener(k, () => { P.last = now(); P.waiting = true;
        if (k === 'pointerup' || k === 'dblclick') { P.base = P.snap(); P.t0 = now(); P.frames = []; } }, {capture: true, passive: true});
    new MutationObserver(ms => { const t = now(); P.seen = true; P.muts.push(t);
      if (P.waiting) { P.lag = Math.max(P.lag, t - P.last); P.waiting = false; }
      for (const m of ms) { const e = m.type === 'characterData' ? m.target.parentElement : m.target; if (e && e.nodeType === 1) P.changed.add(e);
        for (const n of m.addedNodes) if (n.nodeType === 1) { P.changed.add(n); for (const k of n.querySelectorAll('*')) P.changed.add(k); } }
    }).observe(document.body, {subtree: true, childList: true, attributes: true, characterData: true});
    const tick = () => { if (P.base && now() - P.t0 < 2500) P.frames.push([now(), P.snap()]); requestAnimationFrame(tick); }; requestAnimationFrame(tick); };

  P.result = (x, y) => { let near = null;
    for (const e of P.changed) { if (!e.isConnected || !visible(e) || !e.textContent.trim() || e.textContent.length > 80) continue;
      const r = e.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      if (near === null || d < near) near = d; }
    const out = {mutated: P.seen, lag: Math.round(P.lag), near: near === null ? null : Math.round(near), motion: null};
    if (!P.base) return out;
    const end = P.snap(), stepped = new Map(), moved = []; let gone = 0, born = 0;
    for (const [k, a] of P.base) if (a.mark) { const b = end.get(k); if (!b) { gone++; continue; }
      if (a.d !== b.d || a.b.some((v, i) => Math.abs(v - b.b[i]) > 10)) moved.push(k); }
    for (const [k, b] of end) if (b.mark && !P.base.has(k)) born++;
    for (const k of moved) { const s = new Set(); for (const [, f] of P.frames) { const g = f.get(k); if (g) s.add(g.b + g.d); } stepped.set(k, s.size); }
    const after = P.muts.filter(t => t >= P.t0), last = after.length ? after[after.length - 1] : P.t0;
    const run = P.frames.map(f => f[0]).filter(t => t <= last + 20), gaps = run.slice(1).map((t, i) => t - run[i]);
    out.motion = {moved: moved.length, animated: [...stepped.values()].filter(n => n >= 4).length, gone, born,
      ms: Math.round(last - P.t0), gap: gaps.length ? Math.round(Math.max(...gaps)) : 0};
    return out; };
})();
"""

# contrast against the real pixels behind each item: decoded in a blank page, so no imaging library is needed
PIXELS = r"""
async ([png, texts, marks]) => {
  const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode();
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(img, 0, 0);
  const mode = (x, y, w, h) => { x = Math.max(0, Math.floor(x)); y = Math.max(0, Math.floor(y)); w = Math.min(c.width - x, Math.ceil(w)); h = Math.min(c.height - y, Math.ceil(h));
    if (w < 1 || h < 1) return null; const d = g.getImageData(x, y, w, h).data, n = {}; let best = null;
    for (let i = 0; i < d.length; i += 4) { const k = d[i] + ',' + d[i+1] + ',' + d[i+2]; n[k] = (n[k] || 0) + 1; if (!best || n[k] > n[best]) best = k; } return best.split(',').map(Number); };
  const lum = v => { const [r, q, b] = v.map(u => (u /= 255) <= .04045 ? u / 12.92 : ((u + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * q + .0722 * b; };
  const ratio = (color, a, bg) => { const m = color.match(/[\d.]+/g); if (!m || !/^rgb/.test(color) || !bg) return null; const al = a * (m[3] === undefined ? 1 : +m[3]);
    const f = bg.map((v, i) => v + (+m[i] - v) * al), x = lum(f), y = lum(bg); return Math.round((Math.max(x, y) + .05) / (Math.min(x, y) + .05) * 10) / 10; };
  const page = mode(0, 0, c.width, c.height);
  return [texts.map(t => ratio(t.color, t.alpha, mode(t.box[0] - 2, t.box[1], t.box[2] - t.box[0] + 4, t.box[3] - t.box[1]))), marks.map(m => ratio(m.color, m.alpha, page))]; }
"""


# whether two screenshots look different: rendering noise of a grey level or two is not a change
CHANGED = r"""
async ([a, b]) => {
  const read = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
    const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
  const [x, y] = [await read(a), await read(b)];
  return x.length !== y.length || x.some((v, i) => Math.abs(v - y[i]) > 8); }
"""


class Bad(Exception):
    pass


def overlaps(texts):
    """Pairs of labels that run into each other. Boxes lose 15 % at top and bottom: line height, not ink."""
    out = []
    for i, a in enumerate(texts):
        for b in texts[i + 1:]:
            if a["panel"] != b["panel"] or a["text"] == b["text"]:
                continue
            (al, at, ar, ab), (bl, bt, br, bb) = a["box"], b["box"]
            pa, pb = 0.15 * (ab - at), 0.15 * (bb - bt)
            w, h = min(ar, br) - max(al, bl), min(ab - pa, bb - pb) - max(at + pa, bt + pb)
            if w > 1 and h > 1 and w * h > 0.05 * min((ar - al) * (ab - at), (br - bl) * (bb - bt)):
                out.append(f"\"{a['text']}\" / \"{b['text']}\"")
    return out


def prose(text):
    """A sentence, a question, a joined chain or an "8 of 10": the page carries names and values only."""
    words = len([w for w in text.split() if any(ch.isalpha() for ch in w)])
    return "?" in text or " · " in text or " | " in text or bool(re.search(r"\d of \d", text)) or words > MAX_WORDS or (words >= 4 and text.endswith("."))


class Probe:
    def __init__(self, browser, url, viewport, out):
        self.browser, self.url, self.out = browser, url, out
        test = out.parent.parent / "test.json"  # out is <benchmark>/probes/<n>
        mine = json.loads(test.read_text(encoding="utf-8")).get("budgets", {}) if test.exists() else {}
        self.max = {**BUDGETS, **mine}
        self.respond = {k: mine.get("hover_ms" if v == 100 else "click_ms", v) for k, v in RESPOND.items()}
        self.size = {"width": viewport[0], "height": viewport[1]}
        self.blank = browser.new_page()
        self.checks, self.leads, self.errors, self.strings = [], [], [], []
        self.known, self.normal = set(), {}  # faults and label opacity at the start: a gesture's state answers only for what it adds

    def open(self, reduced=False, clock=False, url=None):
        ctx = self.browser.new_context(viewport=self.size, reduced_motion="reduce" if reduced else "no-preference")
        ctx.add_init_script(DRAWN)
        page = ctx.new_page()
        page.on("pageerror", lambda e: self.errors.append(str(e).splitlines()[0]))
        if clock:
            page.clock.install()
        page.goto(url or self.url, wait_until="load", timeout=30000)
        page.evaluate("Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 5000))])")
        page.evaluate(JS)
        self.settle(page)  # entry animations
        return page

    def settle(self, page, first=False):
        """Wait until nothing changes; with first, wait for a first change too, so that a slow answer isn't missed."""
        page.evaluate("([a, b, c]) => __probe.quiet(a, b, c)", [QUIET, WATCH, first])

    def check(self, part, where, what, ok, detail=""):
        self.checks.append({"part": part, "where": where, "check": what, "ok": bool(ok), "detail": detail})

    def layout(self, page, where, name):
        png = page.screenshot(path=str(self.out / f"{name}.png"))
        texts, marks = page.evaluate("__probe.texts()"), page.evaluate("__probe.marks()")
        inside = [t for t in texts if t["box"][3] > 0 and t["box"][1] < self.size["height"]]
        tc, mc = self.blank.evaluate(PIXELS, [base64.b64encode(png).decode(), inside, marks])
        if where == "start":
            self.normal = {t["text"]: t["alpha"] for t in texts}
            self.strings = list(dict.fromkeys(t["full"] for t in texts))
        dimmed = {t["text"] for t in texts if t["alpha"] < self.normal.get(t["text"], 0)}  # faded by the gesture, on purpose
        faint = [f"\"{t['text']}\" {c}:1" for t, c in zip(inside, tc)
                 if c is not None and not t["off"] and t["text"] not in dimmed and c < (CONTRAST_LARGE if t["px"] >= 24 or (t["bold"] and t["px"] >= 18.66) else CONTRAST)]
        cut = [f"\"{t['text']}\" by {t['cut']} px" for t in texts if t["cut"] > 0.3 * t["px"]]  # less than that is empty line height
        small = [f"\"{t['text']}\" {t['px']:.1f} px" for t in texts if t["px"] < MIN_FONT - 0.05 and any(ch.isalnum() for ch in t["text"])]  # an icon glyph is not reading text
        wordy = [f"\"{t['text']}\"" for t in texts if prose(t["full"])]
        for what, bad in (("only names and values, no sentences", wordy), ("no labels overlap", overlaps(texts)), ("no label is cut off", cut), (f"text is at least {MIN_FONT} px", small), ("text stands out from its background", faint)):
            bad = [b for b in dict.fromkeys(bad) if (what, b) not in self.known]
            self.known.update((what, b) for b in bad if where == "start")
            self.check("Layout", where, what, not bad, f"{len(bad)}: " + "; ".join(bad[:6]) if bad else "")
        for m, c in zip(marks, mc):
            if m["kind"] == "line" and c is not None and c < MARK_CONTRAST:
                key = ("line", m["color"])
                if key in self.known:
                    continue
                self.known.add(key)
                self.leads.append(f"{where}: {m['n']} line(s) in {m['color']} have {c}:1 contrast; below {MARK_CONTRAST:g}:1 only gridlines and context should be")

    def heap(self, page):
        """MB of JavaScript memory still held after a garbage collection."""
        cdp = page.context.new_cdp_session(page)
        cdp.send("HeapProfiler.collectGarbage")
        used = cdp.send("Runtime.getHeapUsage")["usedSize"]
        cdp.detach()
        return used / 1e6

    def size_up(self, where, url=None):
        """Draw time, memory and marks of a freshly opened page; for a page built on more data all three count as scaling."""
        page = self.open(url=url)
        ms = page.evaluate("Math.max(window.__drawn, performance.getEntriesByType('navigation')[0].loadEventEnd)")
        mb, marks = self.heap(page), page.evaluate(MARKS)
        page.context.close()
        self.check("Scaling" if url else "Speed", where, f"drawn within {self.max['draw_ms']} ms", ms <= self.max["draw_ms"], f"{ms:.0f} ms")
        self.check("Scaling" if url else "Memory", where, f"holds at most {self.max['memory_mb']} MB", mb <= self.max["memory_mb"], f"{mb:.0f} MB")
        self.check("Scaling" if url else "Memory", where, f"at most {MAX_MARKS} marks", marks <= MAX_MARKS, f"{marks} marks")

    def repeat(self, where, cycle):
        """Ten more rounds of a gesture should leave no more behind than two did."""
        page = self.open()
        def rounds(n):
            for _ in range(n):
                self.play(page, cycle)
                page.wait_for_timeout(100)
            self.settle(page)
            return self.heap(page), page.evaluate("document.querySelectorAll('*').length")
        (mb, els), (mb2, els2) = rounds(2), rounds(10)
        page.context.close()
        self.check("Memory", where, "repeating it piles nothing up", mb2 - mb <= MAX_LEAK and els2 <= els, f"ten rounds add {mb2 - mb:.1f} MB and {els2 - els} elements")

    def grown(self, url, where, gestures):
        """The same gestures on a page built on more data: does it still answer in time?"""
        self.size_up(where, url)
        for g in gestures:
            do = [parse_action(a) for a in g["do"]]
            last, nums = do[-1]
            page = self.open(url=url)
            self.play(page, do[:-1])
            armed = self.armed(page, last, nums)
            page.evaluate("__probe.watch()")
            self.play(page, do[-1:])
            self.settle(page, True)
            lag = page.evaluate("([x, y]) => __probe.result(x, y)", nums[:2])["lag"]
            responds = self.looks_changed(armed, page.screenshot())
            page.context.close()
            self.check("Scaling", f"{where} {g['id']} {g['name']}", f"feedback within {self.respond[last]} ms", responds and lag <= self.respond[last] + FRAME,
                       f"{lag} ms" if responds else "no response: see whether the gesture still hits its target")

    def looks_changed(self, a, b):
        return self.blank.evaluate(CHANGED, [base64.b64encode(x).decode() for x in (a, b)])

    def armed(self, page, name, nums):
        """The picture to compare with: the pointer already on the target, so hover styling alone is no response to a click."""
        if name != "hover":
            page.mouse.move(nums[0], nums[1], steps=5)
            self.settle(page)
        return page.screenshot()

    def play(self, page, actions):
        for name, nums in actions:
            act(page, name, nums)

    def gesture(self, g):
        try:
            do, undo = [parse_action(a) for a in g["do"]], [parse_action(a) for a in g.get("undo", [])]
        except Exception as e:  # argparse's error type
            raise Bad(f"{g['id']}: {e}")
        if not do:
            raise Bad(f"{g['id']}: 'do' is empty")
        where, (last, nums) = f"{g['id']} {g['name']}", do[-1]
        page = self.open()
        page.mouse.move(1, 1)
        page.wait_for_timeout(300)
        start = page.evaluate("__probe.print()")
        self.play(page, do[:-1])
        target = page.evaluate("([x, y]) => __probe.target(x, y)", nums[:2])
        controls = page.evaluate("Object.fromEntries([...__probe.snap()].filter(([, v]) => v.ctl && v.b[2] > v.b[0]).map(([k, v]) => [k, v.b]))")
        armed = self.armed(page, last, nums)
        page.evaluate("__probe.watch()")
        self.play(page, do[-1:])
        self.settle(page, True)
        r = page.evaluate("([x, y]) => __probe.result(x, y)", nums[-2:] if last == "drag" else nums[:2])
        moved_controls = page.evaluate("""old => { const now = __probe.snap(); return Object.entries(old).filter(([k, b]) => { const n = now.get(+k); return n && n.b.some((v, i) => Math.abs(v - b[i]) > 2); }).length; }""", controls)
        responds = self.looks_changed(armed, page.screenshot())  # a DOM write nobody can see is no response
        self.check("Interaction", where, "the page responds", responds)
        self.layout(page, where, g["id"])
        if responds:
            lag = r["lag"]
            self.check("Speed", where, f"feedback within {self.respond[last]} ms", lag <= self.respond[last] + FRAME, f"{lag} ms" if r["mutated"] else "style change only, not timed")
            self.check("Interaction", where, "controls stay where they were", not moved_controls, f"{moved_controls} moved" if moved_controls else "")
            if undo:
                self.play(page, undo)
                page.mouse.move(1, 1)
                self.settle(page)
                left = set(page.evaluate("__probe.print()").split("\n")) ^ set(start.split("\n"))
                self.check("Interaction", where, "can be undone", not left, f"{', '.join(g['undo'])} leaves {len(left)} differences, see {g['id']}-undone.png" if left else "")
                if left:
                    page.screenshot(path=str(self.out / f"{g['id']}-undone.png"))
            else:
                self.check("Interaction", where, "can be undone", False, "no way back was found")
            if r["near"] is not None and r["near"] > 300:
                self.leads.append(f"{where}: the nearest text that changes is {r['near']} px from the pointer")
        if responds and last in ("click", "doubleclick") and target:  # a dead control is one fault, not three
            self.check("Interaction", where, f"target is at least {MIN_TARGET} px", min(target["w"], target["h"]) >= MIN_TARGET, f"{target['w']}x{target['h']} px")
            self.check("Interaction", where, "reachable by keyboard", target["focusable"])
        page.context.close()
        if responds:
            self.repeat(where, do + undo)
        if r["motion"]:
            self.motion(g, where, do, r["motion"])
        return r

    def motion(self, g, where, do, m):
        redrawn = min(m["gone"], m["born"])
        if not m["moved"] and not redrawn:
            return
        self.film(g["id"], do, m["ms"] if m["animated"] else 0)
        how = f"{m['moved']} marks changed place or shape, {m['animated']} of them in visible steps" + (f"; {redrawn} were deleted and redrawn" if redrawn else "")
        if g["keeps_items"]:  # other data in the same place should not pretend to be the old data moving
            self.check("Motion", where, "marks travel instead of jumping", m["animated"] >= 0.5 * (m["moved"] + redrawn), how)
        if m["animated"]:
            self.check("Motion", where, f"done within {MAX_MOTION} ms", m["ms"] <= MAX_MOTION, f"{m['ms']} ms")
            self.check("Motion", where, "no stutter", m["gap"] <= MAX_GAP, f"longest frame {m['gap']} ms")
            page = self.open(reduced=True)
            self.play(page, do[:-1])
            page.evaluate("__probe.watch()")
            self.play(page, do[-1:])
            self.settle(page, True)
            calm = page.evaluate("__probe.result(0, 0)")["motion"]
            self.check("Motion", where, "stops when the system asks for reduced motion", not calm["animated"])
            page.context.close()

    def film(self, name, do, ms):
        """Six frames on a stopped clock (two for a jump), tiled into one picture."""
        page = self.open(clock=True)
        self.play(page, do[:-1])
        shots = [("before", page.screenshot())]
        page.clock.pause_at(page.evaluate("Date.now()") + 50)
        self.play(page, do[-1:])
        steps = 5 if ms else 1
        for i in range(1, steps + 1):
            page.clock.run_for(max(20, round(ms / steps)) + (50 if i == steps else 0))
            shots.append((f"{round(ms * i / steps)} ms" if ms else "after", page.screenshot()))
        page.context.close()
        tiles = "".join(f"<figure><figcaption>{t}</figcaption><img src='data:image/png;base64,{base64.b64encode(p).decode()}'></figure>" for t, p in shots)
        sheet = self.browser.new_page(viewport={"width": 1600, "height": 100})
        sheet.set_content(f"<style>body{{margin:8px;display:grid;grid-template-columns:repeat(2,1fr);gap:8px;font:16px sans-serif}}figure{{margin:0}}img{{width:100%;border:1px solid #999}}</style>{tiles}")
        sheet.wait_for_timeout(300)
        sheet.screenshot(path=str(self.out / f"{name}-film.png"), full_page=True)
        sheet.close()


def main(page, gestures, out, *grown):
    try:
        from playwright.sync_api import sync_playwright, Error as PWError
    except ImportError:
        print("probe.py: python playwright is missing in this interpreter; viz-auto/scripts/preflight.py names one that has it", file=sys.stderr)
        return 2
    try:
        spec = json.loads(Path(gestures).read_text(encoding="utf-8"))
        out = Path(out)
        out.mkdir(parents=True, exist_ok=True)
        with sync_playwright() as pw:
            exe = find_browser()
            browser = pw.chromium.launch(headless=True, **({"executable_path": exe} if exe else {}))
            p = Probe(browser, to_url(page), spec["viewport"], out)
            for g in spec["gestures"]:
                g["keeps_items"], g["name"]  # a missing field should fail now, not after a minute
            start = p.open()
            p.layout(start, "start", "start")
            width = min(NARROW, spec["viewport"][0])
            start.set_viewport_size({"width": width, "height": spec["viewport"][1]})
            p.settle(start)
            over = max([t["box"][2] for t in start.evaluate("__probe.texts()")] + [start.evaluate("document.documentElement.scrollWidth")]) - width
            p.check("Layout", "start", f"fits a {NARROW} px window", over <= 1, f"{over:.0f} px too wide" if over > 1 else "")
            start.context.close()
            p.size_up("start")
            raw = {g["id"]: p.gesture(g) for g in spec["gestures"]}
            dead = {c["where"] for c in p.checks if c["check"] == "the page responds" and not c["ok"]}
            alive = [g for g in spec["gestures"] if f"{g['id']} {g['name']}" not in dead]  # a dead one is already a fault
            for bigger in grown:
                p.grown(to_url(bigger), Path(bigger).stem, alive)
            browser.close()
    except (OSError, ValueError, KeyError, Bad, PWError) as e:
        print(f"probe.py: {'missing field ' if isinstance(e, KeyError) else ''}{str(e).splitlines()[0]}", file=sys.stderr)
        return 2
    result = {"rules": RULES, "gestures": [{"id": g["id"], "name": g["name"]} for g in spec["gestures"]], "checks": p.checks, "strings": p.strings,
              "leads": list(dict.fromkeys(p.leads)), "page_errors": sorted(set(p.errors)), "raw": raw}
    (out / "probe.json").write_text(json.dumps(result, indent=1, ensure_ascii=False), encoding="utf-8")
    for c in p.checks:
        if not c["ok"]:
            print(f"FAIL {c['part']:11} {c['where']}: {c['check']}. {c['detail']}")
    print(f"{sum(c['ok'] for c in p.checks)} of {len(p.checks)} checks passed; {len(p.leads)} leads; {out}/probe.json")
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    sys.exit(main(*sys.argv[1:]))
