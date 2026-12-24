"""Test for shot.py --session: state carries over between calls. Needs an interpreter with playwright.

    /opt/anaconda3/bin/python skills/viz-prototype/tests/test_shot.py
"""
import subprocess, sys, tempfile
from pathlib import Path

SHOT = Path(__file__).resolve().parent.parent / "scripts/shot.py"
PAGE = """<!doctype html><body style="margin:0">
<button style="position:absolute;left:0;top:0;width:80px;height:30px" onclick="n++">Add</button>
<input style="position:absolute;left:0;top:40px;width:120px;height:30px" value="old">
<select style="position:absolute;left:0;top:80px;width:120px;height:30px"><option>Hafen</option><option>Old Town</option></select>
<script>let n = 0; onmousemove = e => { if (e.clientX > 300) console.error(`state ${n} ${document.querySelector('input').value} ${document.querySelector('select').value}`); };</script>"""

with tempfile.TemporaryDirectory() as d:
    d = Path(d)
    (d / "p.html").write_text(PAGE)
    def shot(*actions):
        args = [x for a in actions for x in ("--do", a)]
        r = subprocess.run([sys.executable, str(SHOT), str(d / "p.html"), str(d / "o.png"), "--session", str(d / "log.json"), "--wait-ms", "50", *args], capture_output=True, text=True)
        assert r.returncode == 0, r.stderr
        return r.stdout
    shot("click 40,15")
    shot("click 40,15", "type 60,55 Hafen, north")
    shot("type 60,95 Old Town")
    out = shot("hover 400,200")
    assert "state 2 Hafen, north Old Town" in out and "5 action(s) so far" in out, out
    assert "5 action(s) so far" in shot()
print("ok")
