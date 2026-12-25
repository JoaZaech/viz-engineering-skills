"""Tests for scripts/score.py: plain asserts, no pytest.

    python3 skills/viz-benchmark/tests/test_score.py

The fixture is the example in references/formats.md, so the documented format is the tested one.
"""
import copy, json, re, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import score as s  # noqa: E402

TEST, RUN, _ = (json.loads(b) for b in re.findall(r"```json\n(.*?)```", (ROOT / "references/formats.md").read_text(encoding="utf-8"), re.S))


def close(a, b):
    assert abs(a - b) < 1e-6, (a, b)


def fails(run, text):
    try:
        s.score(TEST, run)
    except s.BadInput as e:
        assert text in str(e), e
    else:
        raise AssertionError(f"accepted a run that should fail with: {text}")


r = s.score(TEST, RUN)
close(r["levels"]["Domain"], 0)            # the neutral judge disagrees, so the need doesn't count
close(r["levels"]["Abstraction"], 0.75)    # T1 2/2 shown, T2 1/2
close(r["levels"]["Encoding"], (2 / 3 + 1 + (0.8 + 1 + 1) / 3) / 3)  # I4 is not shown, so not the encoding's fault; exactly 3 left
close(r["levels"]["Algorithm"], 1)
assert len(r["split"]) == 1

run = copy.deepcopy(RUN); run["blind"]["I2"] = 3          # guessable without the chart: out of Encoding, still in Abstraction
r = s.score(TEST, run)
close(r["weight"]["I2"], 0)
assert r["levels"]["Encoding"] is None and r["noise"] is None      # only 2 questions left: no score instead of a lucky one
close(r["levels"]["Abstraction"], 0.75)

run = copy.deepcopy(RUN); run["shown"]["I4"] = {"shown": True, "where": "hover"}  # there but missed: moves the loss to Encoding
r = s.score(TEST, run)
close(r["levels"]["Abstraction"], 1)
assert [k for k, _, t in r["lost"] if t.startswith("I4")] == ["Encoding"]
run["blind"]["I3"] = ["Hafen", "Bahnhof", "Mitte"]  # one of three by luck: the item counts two thirds
r = s.score(TEST, run)
close(r["weight"]["I3"], 2 / 3)
close(r["levels"]["Encoding"], (2 / 3 + 1 + 2 / 3 * (0.8 + 1 + 1) / 3 + 0) / (3 + 2 / 3))

run = copy.deepcopy(RUN); run["numbers"][0]["shown"] = 4
close(s.score(TEST, run)["levels"]["Algorithm"], 0)

run = copy.deepcopy(RUN); run["judges"]["neutral"]["N1"]["met"] = True
close(s.score(TEST, run)["levels"]["Domain"], 1)

run = copy.deepcopy(RUN); del run["readers"]["r1"]["I2"]; fails(run, "no answer for I2")
run = copy.deepcopy(RUN); del run["shown"]["I4"]; fails(run, "'shown' must say")
run = copy.deepcopy(RUN); del run["claims"]["I1"]["r2"]; fails(run, "true or false per reader")
run = copy.deepcopy(RUN); del run["judges"]["neutral"]["N1"]; fails(run, "no verdict on N1")

u = s.score(TEST, RUN)["users"]["S1"]        # the persona's own answers: claim right, number right, one of three names, nothing
close(u["right"], 1 + 1 + 0.5); assert u["actions"] == 9 and len(u["stuck"]) == 1
run = copy.deepcopy(RUN); del run["users"]["S1"]["answers"]["I2"]; fails(run, "user S1 has no answer for I2")
two = copy.deepcopy(TEST); two["personas"].append({"id": "S2", "name": "Reader", "source": "assumed"})
assert s.score(two, RUN)["domain"]["S2"] is None   # left out of the run: no score, no error
assert "| Reader | assumed | n/a | not run |" in s.report(two, [("1", RUN, s.score(two, RUN))])


def check(part, where, what, ok):
    return {"part": part, "where": where, "check": what, "ok": ok, "detail": ""}


PROBE = {"rules": 1, "gestures": [{"id": "G1", "name": "sort"}], "leads": ["a lead"], "checks": [
    check("Layout", "start", "no labels overlap", True), check("Layout", "G1 sort", "no labels overlap", False), check("Layout", "start", "no label is cut off", True),
    check("Interaction", "G1 sort", "the page responds", True), check("Interaction", "G1 sort", "can be undone", False), check("Motion", "G1 sort", "no stutter", True)]}
assert s.score(TEST, RUN)["levels"]["Motion"] is None      # not probed: no score rather than a good one
r = s.score(TEST, RUN, PROBE)
close(r["levels"]["Layout"], 0.5)          # overlap in one state fails that check
close(r["levels"]["Interaction"], 2 / 3)   # responds, noticed by 2 of 3; no undo
close(r["levels"]["Motion"], 0.5)          # the judges disagree on following the items
run = copy.deepcopy(RUN); del run["found"]["G1"]["r3"]
try:
    s.score(TEST, run, PROBE)
    raise AssertionError("accepted a gesture without every reader")
except s.BadInput:
    pass

item = {"id": "X", "kind": "set", "truth": ["A", "B"]}
close(s.credit(item, ["b ", "a"]), 1); close(s.credit(item, ["a", "b", "c", "d"]), 2 / 3); close(s.credit(item, []), 0)
close(s.credit({"id": "X", "kind": "number", "truth": 0.3, "tolerance": 0.1}, 0.4), 1)

MODEL = [check("Algorithm", "monthly", "right on real rows", False), check("Speed", "monthly", "recomputes within 100 ms", True), check("Scaling", "monthly", "at 10x", False)]
r = s.score(TEST, RUN, {**PROBE, "checks": PROBE["checks"] + [check("Memory", "start", "holds at most 100 MB", False)]}, MODEL)
close(r["levels"]["Algorithm"], 0.5)   # one page number right, one model value wrong
close(r["levels"]["Speed"], 1); close(r["levels"]["Scaling"], 0); close(r["levels"]["Memory"], 0)
close(r["levels"]["Interaction"], 2 / 3)   # the new rows leave the judged ones alone
assert sorted(k for k, _, t in r["lost"] if k in ("Algorithm", "Scaling", "Memory")) == ["Algorithm", "Memory", "Scaling"]

with tempfile.TemporaryDirectory() as d:
    d = Path(d); (d / "runs").mkdir()
    assert s.main(d) == 2                                  # no test.json
    (d / "test.json").write_text(json.dumps(TEST))
    for n in (2, 10, 1):
        (d / f"runs/{n}.json").write_text(json.dumps({**RUN, "label": f"v{n}"}))
    assert s.main(d) == 0
    md = (d / "report.md").read_text()
    assert md.index("Run 1: v1") < md.index("Run 2: v2") < md.index("Run 10: v10")
    assert "not probed in the last run" in md and "One need is worth 100.0 points" in md
    assert "2.5 of 4 | 9 |" in md and "## What the personas ran into" in md
    (d / "probes/10").mkdir(parents=True); (d / "probes/10/probe.json").write_text(json.dumps(PROBE))
    assert s.main(d) == 0
    md = (d / "report.md").read_text()
    assert "Some rows are left out" in md      # run 2 has no probe
    assert "model was not benched" in md
    worse = copy.deepcopy(RUN); worse["numbers"][0]["shown"] = 9
    (d / "runs/11.json").write_text(json.dumps(worse)); (d / "probes/11").mkdir()
    (d / "probes/11/probe.json").write_text(json.dumps(PROBE))
    assert s.main(d) == 0
    new = (d / "report.md").read_text().split("## Since run 10")[1].split("##")[0]
    assert "**New faults** (1)" in new and "page says 9" in new and "left out" not in new
    (d / "probes/11/probe.json").write_text(json.dumps({**PROBE, "rules": 2}))
    assert s.main(d) == 0 and "| other rules |" in (d / "report.md").read_text()
    (d / "probes/11/model.json").write_text(json.dumps({"checks": MODEL}))
    assert s.main(d) == 0
    benched = (d / "report.md").read_text()
    assert "model was not benched" not in benched and "| Algorithm: scaling | n/a | n/a | other rules | 0 (1) |" in benched
    assert "a lead" in md and "| 0 | 1.5 |" not in md and "| 90 | 1.7 |" not in md and " | 1.7 |" in md
    assert "**Weakest: Encoding: labels and layout, 50.**" in md  # motion has 50 too, but on two checks only
    assert "| Idiom: motion | n/a | n/a | 50 (2) |" in md and "| Domain: needs met | 0 (1) |" in md
print("ok")
