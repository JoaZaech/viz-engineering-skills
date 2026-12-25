#!/usr/bin/env python3
"""Score every run of one question's benchmark and write report.md.

    python score.py prototypes/<q>/benchmark

Reads test.json, runs/<n>.json and, when they exist, probes/<n>/probe.json and model.json (formats and formulas: ../references/formats.md). Exit 0: report written; 2: bad or incomplete input.
"""
import json, sys
from pathlib import Path

LEVELS = ("Domain", "Abstraction", "Encoding", "Layout", "Interaction", "Motion", "Algorithm", "Speed", "Memory", "Scaling")
LABEL = {"Domain": "Domain: needs met", "Abstraction": "Abstraction: answers shown", "Encoding": "Encoding: read correctly", "Layout": "Encoding: labels and layout",
         "Interaction": "Idiom: interaction", "Motion": "Idiom: motion", "Algorithm": "Algorithm: numbers right",
         "Speed": "Algorithm: speed", "Memory": "Algorithm: memory", "Scaling": "Algorithm: scaling"}
FIX = {"Domain": "viz-domain, or viz-encoding if the need is recorded but the design ignores it", "Abstraction": "viz-task-abstract, or viz-encoding if the task is right but the design left it out",
       "Encoding": "viz-encoding", "Layout": "viz-prototype, or viz-encoding for a wrong label or channel choice",
       "Interaction": "viz-encoding if the idiom is wrong, viz-prototype if only its build is", "Motion": "viz-prototype", "Algorithm": "viz-prototype",
       "Speed": "viz-prototype", "Memory": "viz-prototype", "Scaling": "viz-prototype: aggregate, precompute or change the renderer"}


PROBED = ("Layout", "Interaction", "Motion")
TIMED = ("Speed", "Memory", "Scaling")  # pass/fail checks from probe.py and bench.mjs, as is "Algorithm"
MIN_CHECKS = 3    # a row resting on fewer can't be the headline
MIN_EVIDENCE = 3  # questions' worth of unguessable answers; below that an encoding score would rest on luck


class BadInput(Exception):
    pass


def norm(v):
    return " ".join(str(v).split()).casefold()


def mean(xs):
    xs = list(xs)
    return sum(xs) / len(xs) if xs else None


def near(value, truth, tolerance):
    return abs(float(value) - float(truth)) <= float(tolerance) + 1e-9


def credit(item, answer, claim=None):
    """0..1 for one answer. None is 'can't read it off the page'."""
    kind = item["kind"]
    if kind == "claim":
        if not isinstance(claim, bool):
            raise BadInput(f"{item['id']}: claim items need true or false per reader")
        return float(claim)
    if answer is None:
        return 0.0
    if kind == "number":
        try:
            return float(near(answer, item["truth"], item.get("tolerance", 0)))
        except (TypeError, ValueError):
            raise BadInput(f"{item['id']}: '{answer}' is not a number")
    if kind == "text":
        accepted = item["truth"] if isinstance(item["truth"], list) else [item["truth"]]
        return float(norm(answer) in {norm(t) for t in accepted})
    if kind == "set":
        if not isinstance(answer, list):
            raise BadInput(f"{item['id']}: a set answer must be a list")
        got, want = {norm(a) for a in answer}, {norm(t) for t in item["truth"]}
        return 2 * len(got & want) / (len(got) + len(want)) if got or want else 1.0
    raise BadInput(f"{item['id']}: unknown kind '{kind}'")


def craft(run, probe):
    """Scores and lost points for Layout, Interaction and Motion: probe checks, judged checks and which gestures readers noticed."""
    rows = [(c["part"], c["where"], c["check"], c["ok"], c["detail"]) for c in probe["checks"] if c["part"] in PROBED]
    names = {g["id"]: f"{g['id']} {g['name']}" for g in probe["gestures"]}
    for c in run["craft"]:
        if len(c["judges"]) < 2:
            raise BadInput(f"\"{c['ask']}\" needs two judges")
        bad = [v for v in c["judges"].values() if v["met"] is not True]
        rows.append((c["part"], names.get(c["where"], c["where"]), c["ask"], not bad, bad[0]["evidence"] if bad else ""))
    for g, label in names.items():
        found = run["found"].get(g)
        if not found or set(found) != set(run["readers"]):
            raise BadInput(f"{g}: 'found' needs true or false for every reader")
        n = sum(found.values())
        rows.append(("Interaction", label, "readers notice it before trying anything", n * 2 > len(found), f"{n} of {len(found)}"))
    levels = {}
    for part in PROBED:
        # Layout groups by check, and one bad state fails it; the others group by gesture, so each gesture weighs the same
        groups = {}
        for p, where, what, ok, _ in rows:
            if p == part:
                groups.setdefault(what if part == "Layout" else where, []).append(ok)
        levels[part] = mean(float(all(v)) if part == "Layout" else mean(map(float, v)) for v in groups.values())
    lost, places = [], {}
    for p, where, what, ok, detail in rows:
        if ok:
            continue
        if p == "Layout":  # one fault, listed once with the places it shows up in
            places.setdefault(what, []).append((where, detail))
        else:
            lost.append((p, f"{where.split()[0]} {what}", f"{where}: {what}. {detail}".strip()))
    for what, at in places.items():
        lost.append(("Layout", what, f"Not met: {what}. In {at[0][0]}: {at[0][1]}" + (f" (also in {', '.join(w.split()[0] for w, _ in at[1:])})" if at[1:] else "")))
    return levels, lost, {part: sum(1 for r in rows if r[0] == part) for part in PROBED}


def score(test, run, probe=None, model=None, model_leads=()):
    readers = run["readers"]
    if not readers:
        raise BadInput("no readers")
    credits, shown, weight, lost = {}, {}, {}, []
    for it in test["items"]:
        i = it["id"]
        for r, answers in readers.items():
            if i not in answers:
                raise BadInput(f"reader {r} has no answer for {i}; runs are only comparable on the same test")
        if i not in run["blind"]:
            raise BadInput(f"the blind reader has no answer for {i}")
        claims = run.get("claims", {}).get(i, {})
        credits[i] = {r: credit(it, a[i], claims.get(r)) for r, a in readers.items()}
        got = mean(credits[i].values())
        entry = run.get("shown", {}).get(i)
        if entry is None and got < 0.5:
            raise BadInput(f"{i}: most readers missed it, so 'shown' must say whether the page has the answer in any state")
        shown[i] = entry["shown"] if entry else True
        weight[i] = 1 - credit(it, run["blind"][i], run["blind"][i])  # what a guess gets right says nothing about the chart
        if not shown[i]:
            lost.append(("Abstraction", i, f"{i} ({it['task']}): \"{it['ask']}\" The page never shows this. {entry.get('where', '')}".strip()))
        elif got < 1:
            where = f" It is there: {entry['where']}." if entry and entry.get("where") else ""
            lost.append(("Encoding", i, f"{i} ({it['task']}): \"{it['ask']}\" Readers got {got:.0%}.{where}"))

    tasks = {}
    for it in test["items"]:
        tasks.setdefault(it["task"], []).append(float(shown[it["id"]]))
    used = [i for i in credits if shown[i]]
    evidence = sum(weight[i] for i in used)
    per_reader = [sum(weight[i] * credits[i][r] for i in used) / evidence for r in readers] if evidence >= MIN_EVIDENCE else []

    judges, domain, split = run["judges"], {}, []
    for p in test["personas"]:
        if not p.get("primary") and p["id"] not in judges:  # this persona was left out of the run
            domain[p["id"]] = None
            continue
        verdicts = []
        for n in (n for n in test["needs"] if n["persona"] == p["id"]):
            for j in (p["id"], "neutral"):
                if n["id"] not in judges.get(j, {}):
                    raise BadInput(f"judge {j} has no verdict on {n['id']}")
            a, b = judges[p["id"]][n["id"]], judges["neutral"][n["id"]]
            ok = a["met"] is True and b["met"] is True
            verdicts.append(float(ok))
            if a["met"] != b["met"]:
                split.append(f"{n['id']}: {p['id']} says {word(a)} ({a['evidence']}); neutral says {word(b)} ({b['evidence']})")
            if not ok and p.get("primary"):
                why = a if a["met"] is not True else b
                lost.append(("Domain", n["id"], f"{n['id']} ({n['value']}): \"{n['need']}\" {word(why).capitalize()}: {why['evidence']}"))
        domain[p["id"]] = mean(verdicts)

    users = {}  # what each persona got out of using the page: reported, never part of a score
    for pid, u in run.get("users", {}).items():
        missing = [it["id"] for it in test["items"] if it["id"] not in u["answers"]]
        if missing:
            raise BadInput(f"user {pid} has no answer for {missing[0]}")
        users[pid] = {"right": sum(credit(it, u["answers"][it["id"]], run.get("claims", {}).get(it["id"], {}).get(pid)) for it in test["items"]),
                      "actions": u["actions"], "stuck": u["stuck"]}

    checks = [(c, near(c["shown"], c["truth"], c["tolerance"])) for c in run["numbers"]]
    lost += [("Algorithm", c["what"], f"{c['what']}: page says {c['shown']}, data says {c['truth']}") for c, ok in checks if not ok]
    timed = [c for c in [*(probe or {}).get("checks", []), *(model or [])] if c["part"] not in PROBED]
    lost += [(c["part"], f"{c['where']} {c['check']}", f"{c['where']}: {c['check']}. {c['detail']}") for c in timed if not c["ok"]]
    right = [float(ok) for _, ok in checks] + [float(c["ok"]) for c in timed if c["part"] == "Algorithm"]
    primary = next((p["id"] for p in test["personas"] if p.get("primary")), None)
    if primary is None:
        raise BadInput("no persona is marked primary")
    levels = {"Domain": domain[primary], "Abstraction": mean(mean(v) for v in tasks.values()),
              "Encoding": mean(per_reader), "Algorithm": mean(right)}
    levels |= {"Layout": None, "Interaction": None, "Motion": None}
    basis = {"Domain": sum(n["persona"] == primary for n in test["needs"]), "Abstraction": len(shown), "Encoding": round(evidence, 1), "Algorithm": len(right)}
    for part in TIMED:
        oks = [float(c["ok"]) for c in timed if c["part"] == part]
        levels[part], basis[part] = mean(oks), len(oks)
    if probe:
        extra, more, counts = craft(run, probe)
        basis |= counts
        levels |= extra
        lost += more
    noise = max(1 / evidence, max(per_reader) - min(per_reader)) if per_reader else None
    return {"levels": levels, "domain": domain, "noise": noise, "credits": credits, "basis": basis, "rules": probe.get("rules") if probe else None, "probed": bool(probe), "benched": bool(model), "model_leads": list(model_leads), "shown": shown, "weight": weight, "evidence": evidence,
            "lost": sorted(lost, key=lambda x: LEVELS.index(x[0])), "split": split, "users": users}


def word(v):
    return {True: "met", False: "not met", None: "can't tell"}[v["met"]]


def pts(x):
    return "n/a" if x is None else f"{100 * x:.0f}"


def actions(run, item):
    n = mean(run.get("steps", {}).get(item, {}).values())
    return "" if n is None else f"{n:.1f}"


def cell(text):
    return str(text).replace("|", "\\|").replace("\n", " ")


def since(previous, last):
    """What changed since the run before: the answer to 'did it get better?'"""
    name, _, old = previous
    skip = PROBED + TIMED if old.get("old_rules") or old["probed"] != last["probed"] else ()
    if old["benched"] != last["benched"]:
        skip += ("Algorithm",) + TIMED
    was, now = ({(k, key): t for k, key, t in s["lost"] if k not in skip} for s in (old, last))
    out = ["", f"## Since run {name}", ""]
    for title, items in (("New faults", [t for k, t in now.items() if k not in was]), ("Gone: fixed, or no longer reachable", [t for k, t in was.items() if k not in now]),
                         ("Still there, but not the same", [t for k, t in now.items() if k[0] == "Layout" and k in was and was[k] != t])):
        if items:
            out += [f"**{title}** ({len(items)})", ""] + [f"- {t}" for t in items] + [""]
    if len(out) == 3:
        out += ["Nothing changed.", ""]
    return out + (["Some rows are left out: " + ", ".join(LABEL[k] for k in LEVELS if k in skip) + ". The two runs can't be compared there."] if skip else [])


def report(test, runs, probe=None):
    names = [n for n, _, _ in runs]
    _, run, last = runs[-1]
    for _, _, s in runs[:-1]:  # other rules, other numbers: showing them side by side would look like a change in the design
        s["old_rules"] = s["probed"] and last["probed"] and s["rules"] != last["rules"]
    scored = {k: v for k, v in last["levels"].items() if v is not None and last["basis"][k] >= MIN_CHECKS}
    if not scored:
        raise BadInput("too few checks for any score")
    low = min(scored.values())
    weakest = [k for k in LEVELS if scored.get(k) == low]
    out = [f"# Benchmark: {test['question']}", "", "Generated by score.py; don't edit. Scores run from 0 to 100.", "",
           f"**Weakest: {' and '.join(LABEL[k] for k in weakest)}, {pts(low)}.**" if low < 1 else "**This test found no fault.** That is not proof that real users succeed.", "",
           "| What | " + " | ".join(cell(f"Run {n}: {r.get('label', '')}") for n, r, _ in runs) + " |", "|---|" + "---|" * len(runs)]
    out += [f"| {LABEL[k]} | " + " | ".join("other rules" if s.get("old_rules") and k in PROBED + TIMED else pts(s["levels"][k]) + (f" ({s['basis'][k]:g})" if s["levels"][k] is not None else "") for _, _, s in runs) + " |" for k in LEVELS]
    out.append("| Noise in the encoding score, ± | " + " | ".join(pts(s["noise"]) for _, _, s in runs) + " |")
    out += ["", f"In brackets: how many checks the score rests on. A row with fewer than {MIN_CHECKS} is never the headline."]
    if any(s.get("old_rules") for _, _, s in runs):
        out += ["", "**other rules**: that run was probed with a different version of the checks. Probe its saved page again to compare."]
    if len(runs) > 1:
        out += since(runs[-2], last)
    if last["levels"]["Encoding"] is None:
        out += ["", f"**No encoding score:** the questions a blind reader couldn't guess add up to {last['evidence']:.1f}, and it takes {MIN_EVIDENCE}."]
    if not last["benched"]:
        out += ["", "**The model was not benched in the last run**, so correctness rests on the page's printed numbers and the functions' speed and scaling are untested."]
    if test.get("budgets"):
        out += ["", "Limits set for this test: " + ", ".join(f"{k} {v:g}" for k, v in test["budgets"].items()) + "."]
    own = sum(1 for n in test["needs"] if any(p.get("primary") and p["id"] == n["persona"] for p in test["personas"]))
    out += ["", f"One need is worth {100 / own:.1f} points of the domain score."]
    out += ["", f"Test status: {test['status']}. Domain is judged, the rest is measured with simulated readers and on the live page; the judged checks in layout, interaction and motion need two judges to agree."
            + ("" if probe else " **The live page was not probed in the last run,** so layout, interaction and motion have no score."), "", f"## What lost points in run {names[-1]}", ""]
    for k in LEVELS:
        rows = [t for lvl, _, t in last["lost"] if lvl == k]
        if rows:
            out += [f"**{LABEL[k]}** (fix in {FIX[k]})", ""] + [f"- {t}" for t in rows] + [""]
    if not last["lost"]:
        out += ["Nothing.", ""]
    out += ["## Items", "", "| Item | Task | Asked | Truth | " + " | ".join(run["readers"]) + " | Shown | Weight | Actions |", "|---|---|---|---|" + "---|" * (len(run["readers"]) + 3)]
    for it in test["items"]:
        i, truth = it["id"], it["truth"]
        truth = ", ".join(map(str, truth)) if isinstance(truth, list) else truth
        out.append(f"| {i} | {cell(it['task'])} | {cell(it['ask'])} | {cell(truth)} | " + " | ".join(pts(c) for c in last["credits"][i].values())
                   + f" | {'yes' if last['shown'][i] else 'no'} | {pts(last['weight'][i])} | {actions(run, i)} |")
    out += ["", "## Personas", "", "| Persona | Source | Needs met | Found out by using the page | Actions |", "|---|---|---|---|---|"]
    for p in test["personas"]:
        u = last["users"].get(p["id"])
        used = f"{u['right']:.1f} of {len(test['items'])} | {u['actions']}" if u else "not run | "
        out.append(f"| {cell(p['name'])}{' (primary)' if p.get('primary') else ''} | {cell(p['source'])} | {pts(last['domain'][p['id']])} | {used} |")
    stuck = [f"- {p['name']}: {s}" for p in test["personas"] for s in last["users"].get(p["id"], {}).get("stuck", [])]
    if stuck:
        out += ["", "## What the personas ran into", "", "Dead ends while using the page. Not scored:", ""] + stuck
    leads = (probe["leads"] if probe else []) + last["model_leads"]
    if leads:
        out += ["", "## Leads", "", "Measured but not scored, because a number alone can't tell whether it is a fault:", ""] + [f"- {x}" for x in leads]
    if last["split"]:
        out += ["", "Where the persona and the neutral judge disagreed (counted as not met):", ""] + [f"- {s}" for s in last["split"]]
    notes = list(run.get("notes", []))
    if run.get("page_errors"):
        notes.insert(0, f"The page threw {run['page_errors']} error(s).")
    if notes:
        out += ["", "## Notes", ""] + [f"- {n}" for n in notes]
    return "\n".join(out) + "\n"


def main(folder):
    folder = Path(folder)
    current = folder / "test.json"
    try:
        test = json.loads(current.read_text(encoding="utf-8"))
        files = sorted((folder / "runs").glob("*.json"), key=lambda p: (not p.stem.isdigit(), int(p.stem) if p.stem.isdigit() else 0, p.stem))
        if not files:
            raise BadInput("no runs/*.json")
        runs = []
        for current in files:
            stem = current.stem
            run = json.loads(current.read_text(encoding="utf-8"))
            found = {}
            for name in ("probe", "model"):
                current = folder / "probes" / stem / f"{name}.json"
                found[name] = json.loads(current.read_text(encoding="utf-8")) if current.exists() else None
            probe = found["probe"]
            model = found["model"] or {}
            runs.append((stem, run, score(test, run, probe, model.get("checks"), model.get("leads", ()))))
    except (OSError, ValueError, KeyError, BadInput) as e:
        what = f"missing field {e}" if isinstance(e, KeyError) else e
        print(f"score.py: {current}: {what}", file=sys.stderr)
        return 2
    try:
        text = report(test, runs, probe)
    except BadInput as e:
        print(f"score.py: {e}", file=sys.stderr)
        return 2
    (folder / "report.md").write_text(text, encoding="utf-8")
    print(text.split("\n## Items")[0])
    return 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1]))
