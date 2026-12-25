"""Test for scripts/probe.py on a page with known faults. Needs an interpreter with playwright; takes about 20 s.

    /opt/anaconda3/bin/python skills/viz-benchmark/tests/test_probe.py
"""
import json, sys, tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
import probe  # noqa: E402

PAGE = """<!doctype html><body style="margin:0;background:#fff;font:14px sans-serif">
<svg width="600" height="300" style="overflow:hidden">
  <rect id="ghost" x="5" y="5" width="0" height="10"/>
  <rect id="a" x="20" y="100" width="40" height="80" fill="#1f4e79"/><rect id="b" x="20" y="200" width="40" height="80" fill="#1f4e79"/>
  <text x="100" y="40">Overlap one</text><text x="130" y="42">Overlap two</text>
  <text x="300" y="306">Cut off</text><text x="300" y="40" style="font-size:8px">Tiny</text><text x="400" y="40" fill="#ccc">Faint</text><text x="480" y="40">Fine</text><text x="100" y="80">This is a whole sentence.</text>
</svg>
<button id="glide" style="position:absolute;left:0;top:320px;width:80px;height:30px">Glide</button>
<button id="chip" hidden style="position:absolute;left:300px;top:320px;width:80px;height:30px">Chip</button>
<div id="jump" style="position:absolute;left:100px;top:320px;width:80px;height:12px;cursor:pointer">Jump</div>
<button id="slow" style="position:absolute;left:200px;top:320px;width:80px;height:30px">Slow</button>
<button id="heap" style="position:absolute;left:400px;top:320px;width:80px;height:30px">Heap</button>
<style>#inert:hover{background:#000}</style><button id="inert" style="position:absolute;left:500px;top:320px;width:80px;height:30px">Inert</button>
<button disabled style="position:absolute;left:600px;top:320px;color:#ccc">Greyed</button>
<script>
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let at = 20, raf;
  const put = x => { at = x; a.setAttribute('x', x); };
  const to = (x, ms) => { cancelAnimationFrame(raf); const from = at, t0 = performance.now(); if (!ms || calm) return put(x);
    const f = t => { const k = Math.min(1, (t - t0) / ms); put(from + (x - from) * k); if (k < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
  glide.onclick = () => { ghost.setAttribute('x', ghost.x.baseVal.value + 9); chip.hidden = !chip.hidden; to(at > 100 ? 20 : 400, 500); };
  jump.onclick = () => b.setAttribute('x', 400);
  document.querySelector('svg').onmousemove = e => { if (e.clientX > 250 && e.clientY < 250) e.currentTarget.dataset.x = e.clientX; };
  const kept = []; heap.onclick = () => { kept.push(new Array(2e6).fill(kept.length + 0.5)); heap.textContent = "Heap " + kept.length; };
  slow.onclick = () => setTimeout(() => { slow.textContent = slow.textContent === 'Slow' ? 'Done' : 'Slow'; }, 1300);
</script>"""
GESTURES = {"viewport": [800, 400], "gestures": [
    {"id": "G1", "name": "glide", "keeps_items": True, "do": ["click 40,335"], "undo": ["click 40,335"]},
    {"id": "G2", "name": "jump", "keeps_items": True, "do": ["click 110,326"]},
    {"id": "G3", "name": "slow", "keeps_items": False, "do": ["click 240,335"], "undo": ["click 240,335"]},
    {"id": "G4", "name": "dead", "keeps_items": False, "do": ["hover 700,200"]},
    {"id": "G5", "name": "unseen", "keeps_items": False, "do": ["hover 300,200"]},
    {"id": "G6", "name": "heap", "keeps_items": False, "do": ["click 440,335"]},
    {"id": "G7", "name": "inert", "keeps_items": False, "do": ["click 540,335"]}]}

with tempfile.TemporaryDirectory() as d:
    d = Path(d)
    (d / "p.html").write_text(PAGE)
    (d / "g.json").write_text(json.dumps(GESTURES))
    # the "more data" page: 20 000 marks, a slow start and a slow click
    (d / "10x.html").write_text(PAGE + """<script>
  for (let i = 0; i < 20000; i++) a.parentNode.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'rect'));
  const busy = ms => { const t = performance.now(); while (performance.now() - t < ms); }; busy(2500);
  const was = glide.onclick; glide.onclick = e => { was(e); busy(1500); };
</script>""")
    assert probe.main(str(d / "p.html"), str(d / "g.json"), str(d / "out"), str(d / "10x.html")) == 0
    (d / "b/probes/1").mkdir(parents=True)
    (d / "b/test.json").write_text(json.dumps({"budgets": {"memory_mb": 0, "click_ms": 2000}}))
    (d / "one.json").write_text(json.dumps({**GESTURES, "gestures": GESTURES["gestures"][2:3]}))
    assert probe.main(str(d / "p.html"), str(d / "one.json"), str(d / "b/probes/1")) == 0
    mine = {c["check"]: c["ok"] for c in json.loads((d / "b/probes/1/probe.json").read_text())["checks"]}
    assert mine["holds at most 0 MB"] is False and mine["feedback within 2000 ms"] is True, mine
    out = json.loads((d / "out/probe.json").read_text())
    got = {(c["where"].split()[0], c["check"]): c for c in out["checks"]}
    ok = lambda where, what: got[where, what]["ok"]
    for what, only in (("only names and values, no sentences", "whole sentence"), ("no labels overlap", "Overlap one"), ("no label is cut off", "Cut off"), ("text is at least 11 px", "Tiny"), ("text stands out from its background", "Faint")):
        c = got["start", what]
        assert not c["ok"] and c["detail"].startswith("1: ") and only in c["detail"], c
        assert ok("G1", what), "an old fault was counted again"
    assert ok("start", "fits a 1024 px window")
    assert {"Fine", "This is a whole sentence.", "Glide"} <= set(out["strings"])
    assert probe.prose("Is it wet?") and not probe.prose("Good weekend days by month") and probe.prose("55 · 40%") and not probe.prose("55 %")
    assert probe.prose("8 of 10") and probe.prose("A | B") and not probe.prose("Dec–Feb")
    assert not ok("G4", "the page responds") and not ok("G5", "the page responds")
    assert ok("G1", "controls stay where they were")
    assert ok("G1", "marks travel instead of jumping") and ok("G1", "stops when the system asks for reduced motion") and ok("G1", "can be undone")
    assert 450 <= out["raw"]["G1"]["motion"]["ms"] <= 650, out["raw"]["G1"]
    assert not ok("G2", "marks travel instead of jumping") and not ok("G2", "can be undone")
    assert not ok("G2", "target is at least 24 px") and not ok("G2", "reachable by keyboard") and ok("G1", "reachable by keyboard")
    assert not ok("G3", "feedback within 1000 ms") and ("G3", "marks travel instead of jumping") not in got
    assert not ok("G4", "the page responds") and out["rules"] == probe.RULES
    assert not ok("G7", "the page responds"), "hover styling passed as a response to a click"
    assert ok("start", "drawn within 2000 ms") and ok("start", "holds at most 100 MB") and ok("start", "at most 10000 marks")
    assert ok("G1", "repeating it piles nothing up") and not ok("G6", "repeating it piles nothing up"), got["G6", "repeating it piles nothing up"]
    assert not ok("10x", "drawn within 2000 ms") and not ok("10x", "at most 10000 marks") and got["10x", "at most 10000 marks"]["part"] == "Scaling"
    slow = [c for c in out["checks"] if c["where"] == "10x G1 glide"]
    assert len(slow) == 1 and not slow[0]["ok"], slow
    assert not any(c["where"].startswith("10x G4") for c in out["checks"]), "a dead gesture was reported twice"
    assert (d / "out/G1-film.png").exists() and not (d / "out/G4-film.png").exists()
print("ok")
