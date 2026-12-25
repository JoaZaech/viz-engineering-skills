"""Tests for scripts/bench.mjs on a spec with known faults. Needs node.

    python3 skills/viz-benchmark/tests/test_bench.py
"""
import json, subprocess, tempfile
from pathlib import Path

BENCH = Path(__file__).resolve().parent.parent / "scripts/bench.mjs"
SPEC = """
export const rows = Array.from({ length: 300 }, (_, i) => ({ g: "abc"[i % 3], v: i }));
const total = (r) => r.reduce((s, d) => s + d.v, 0);
export const model = {
  good: total,
  wrong: (r) => r.length ? total(r) / r.length : NaN,
  empty: (r) => r[0].v,
  writes: (r) => { r.forEach((d) => { d.v += 0; d.seen = true; }); return r.length; },
  endless: (r) => r.length ? 1 : Infinity,
  big: (r) => { if (r.length > 5000) throw new Error("too many"); return r.length; },
  quadratic: (r) => { let n = 0; for (const a of r) for (const b of r) n += a.v === b.v; return n; },
};
export const reference = {
  good: total,
  wrong: (r) => r.length ? total(r) / r.length : 0,
  empty: (r) => r[0]?.v,
  writes: (r) => r.length,
  quadratic: (r) => r.length,
  endless: (r) => r.length ? 1 : 0,
  big: (r) => r.length,
};
"""

with tempfile.TemporaryDirectory() as d:
    d = Path(d)
    (d / "s.mjs").write_text(SPEC)
    run = subprocess.run(["node", BENCH, d / "s.mjs", d / "out/model.json"], capture_output=True, text=True)
    assert run.returncode == 0, run.stderr
    got = {(c["where"], c["check"]): c for c in json.loads((d / "out/model.json").read_text())["checks"]}
    ok = lambda where, what: got[where, what]["ok"]
    assert all(c["ok"] for (where, _), c in got.items() if where == "good"), got
    assert ok("wrong", "right on real rows") and not ok("wrong", "right on no rows")
    assert not ok("empty", "right on no rows") and "throws" in got["empty", "right on no rows"]["detail"]
    assert "changes the rows" in got["writes", "right on real rows"]["detail"]
    assert not ok("quadratic", "time grows no faster than about the rows"), got["quadratic", "time grows no faster than about the rows"]
    assert ok("quadratic", "recomputes within 100 ms")
    assert not ok("endless", "right on no rows"), "infinity compared equal to a number"
    assert all(c["ok"] for (where, _), c in got.items() if where == "big")
    assert "big: throws on 30000 rows" in json.loads((d / "out/model.json").read_text())["leads"][0]
    (d / "b/probes/1").mkdir(parents=True)
    (d / "b/test.json").write_text(json.dumps({"budgets": {"compute_ms": 0, "data_factor": 1}}))
    assert subprocess.run(["node", BENCH, d / "s.mjs", d / "b/probes/1/model.json"], capture_output=True).returncode == 0
    mine = json.loads((d / "b/probes/1/model.json").read_text())["checks"]
    assert not any(c["part"] == "Scaling" for c in mine) and any(c["check"] == "recomputes within 0 ms" and not c["ok"] for c in mine)
    (d / "s.mjs").write_text("export const rows = [1];")
    assert subprocess.run(["node", BENCH, d / "s.mjs", d / "o.json"], capture_output=True).returncode == 2
print("ok")
