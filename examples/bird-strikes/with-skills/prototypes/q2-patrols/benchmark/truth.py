"""Recomputes every truth of test.json from the raw data.

Each answer is computed under the readings of the request an app could reasonably
take (month totals, average per year on record, average per day on record; exact
duplicate rows kept or dropped). The script fails if a reading changes an answer
or if test.json disagrees.
"""
import calendar
import collections
import csv
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE.parent.parent / "data" / "birdstrikes.csv"

with DATA.open(newline="") as f:
    ROWS = list(csv.DictReader(f))
DEDUP = list({tuple(r.values()): r for r in ROWS}.values())

LAST = (2002, 7)


def of(rows, airport):
    return [r for r in rows if r["Airport Name"] == airport]


def month(r):
    return int(r["Flight Date"][5:7])


def numbers():
    """Values the two apps print, recomputed from the raw rows. Added during the benchmark run."""
    sac = of(ROWS, "SACRAMENTO INTL")
    dmg = [r for r in sac if r["Effect Amount of damage"] != "None"]
    dfw = of(ROWS, "DALLAS/FORT WORTH INTL ARPT")
    years = lambda m: 13 if m <= LAST[1] else 12  # 1990 to July 2002
    a_year = lambda rows, m: sum(1 for r in rows if month(r) == m) / years(m)
    share = lambda rows, col, v: 100 * sum(1 for r in rows if r[col] == v) / len(rows)
    cell = lambda y, m: sum(1 for r in sac if r["Flight Date"].startswith(f"{y}-{m:02d}"))
    return {
        "sac strikes": len(sac), "sac damaging": len(dmg),
        "sac jan a year": a_year(sac, 1), "sac jul a year": a_year(sac, 7), "sac jan damaging a year": a_year(dmg, 1),
        "sac approach %": share(sac, "Phase of flight", "Approach"),
        "sac approach damaging %": share(dmg, "Phase of flight", "Approach"),
        "sac take-off run strikes": sum(1 for r in sac if r["Phase of flight"] == "Take-off run"),
        "sac night %": share(sac, "Time of day", "Night"), "sac night damaging %": share(dmg, "Time of day", "Night"),
        "sac 2002 jan": cell(2002, 1), "sac 1998 aug": cell(1998, 8),
        "dfw oct a year": a_year(dfw, 10), "dfw approach %": share(dfw, "Phase of flight", "Approach"),
    }


if "numbers" in __import__("sys").argv:
    print(json.dumps(numbers()))
    raise SystemExit


def month_readings(rows, airport):
    """{reading: {month 1..12: value}}"""
    a = of(rows, airport)
    n = collections.Counter(map(month, a))
    # record starts January 1990, except Denver (opened 1995, first strike March)
    start = (1995, 3) if airport == "DENVER INTL AIRPORT" else (1990, 1)
    years = {m: sum(start <= (y, m) <= LAST for y in range(1990, 2003)) for m in range(1, 13)}
    return {
        "total": {m: n[m] for m in range(1, 13)},
        "per year": {m: n[m] / years[m] for m in range(1, 13)},
        "per day": {m: n[m] / (years[m] * calendar.monthrange(2001, m)[1]) for m in range(1, 13)},
    }


def phases(rows, airport, m=None):
    return collections.Counter(
        r["Phase of flight"] for r in of(rows, airport) if m is None or month(r) == m
    )


def top(values, k=1, fewest=False):
    """The k best keys; fails on a tie at the cut."""
    order = sorted(values, key=values.get, reverse=not fewest)
    assert values[order[k - 1]] != values[order[k]], f"tie at the cut: {values}"
    return order[:k]


def same(label, answers):
    """One answer under every reading, or fail."""
    seen = list(answers.values())
    assert all(x == seen[0] for x in seen), f"{label}: readings differ {answers}"
    return seen[0]


def month_answer(label, airport, k=1, fewest=False):
    answers = {}
    for name, rows in (("all rows", ROWS), ("dedup", DEDUP)):
        for reading, values in month_readings(rows, airport).items():
            answers[f"{name}, {reading}"] = sorted(top(values, k, fewest))
    return [calendar.month_name[m] for m in same(label, answers)]


def phase_answer(label, airport, k=1, m=None):
    return same(label, {n: sorted(top(phases(rows, airport, m), k))
                        for n, rows in (("all rows", ROWS), ("dedup", DEDUP))})


truth = {}

# I1: claim. Check the facts the sentence states.
peak = month_answer("I1 peak", "SACRAMENTO INTL")
lead = phase_answer("I1 phase", "SACRAMENTO INTL")
assert peak == ["January"] and lead == ["Approach"]
truth["I1"] = "At SACRAMENTO INTL strikes peak in winter, above all in January, and most of them happen on approach"

truth["I2"] = month_answer("I2", "MEMPHIS INTL", k=2)
truth["I3"] = month_answer("I3", "ORLANDO INTL")[0]
truth["I4"] = month_answer("I4", "LIHUE ARPT", fewest=True)[0]
truth["I5"] = phase_answer("I5", "LIHUE ARPT", k=2)

newark = {}
for n, rows in (("all rows", ROWS), ("dedup", DEDUP)):
    c = phases(rows, "NEWARK LIBERTY INTL ARPT")
    newark[n] = 100 * c["Approach"] / sum(c.values())
assert max(newark.values()) - min(newark.values()) < 1, newark
truth["I6"] = round(newark["all rows"], 1)

truth["I7"] = phase_answer("I7", "DENVER INTL AIRPORT")[0]
truth["I8"] = phase_answer("I8", "PORT COLUMBUS INTL", m=7)[0]

test = json.loads((HERE / "test.json").read_text())
assert [i["id"] for i in test["items"]] == list(truth)
for item in test["items"]:
    got, want = truth[item["id"]], item["truth"]
    if item["kind"] == "set":
        ok = sorted(got) == sorted(want)
    elif item["kind"] == "text":
        ok = got in want
    elif item["kind"] == "number":
        ok = abs(got - want) < 0.05
    else:
        ok = got == want
    assert ok, f"{item['id']}: computed {got!r}, test.json has {want!r}"
    print(item["id"], got)

# Evidence behind the truths
for a in ("SACRAMENTO INTL", "MEMPHIS INTL", "ORLANDO INTL", "LIHUE ARPT"):
    t = month_readings(ROWS, a)["total"]
    print(a, len(of(ROWS, a)), {calendar.month_abbr[m]: v for m, v in t.items()})
for a in ("SACRAMENTO INTL", "LIHUE ARPT", "NEWARK LIBERTY INTL ARPT", "DENVER INTL AIRPORT"):
    print(a, phases(ROWS, a).most_common())
print("PORT COLUMBUS INTL, July", phases(ROWS, "PORT COLUMBUS INTL", 7).most_common())

# Numbers the docs state for Q2
airports = sorted({r["Airport Name"] for r in ROWS})
sizes = sorted(len(of(ROWS, a)) for a in airports)
cells = collections.Counter((r["Airport Name"], month(r), r["Phase of flight"]) for r in ROWS)
print("\nairports", len(airports), "strikes per airport", sizes[0], sizes[-1], (sizes[24] + sizes[25]) / 2)
print("airport-month-phase cells with a strike", len(cells), "with 3 or fewer", sum(v <= 3 for v in cells.values()))
print("airports led by Approach", sum(phases(ROWS, a).most_common(1)[0][0] == "Approach" for a in airports))
changed = 0
for a in airports:
    r = month_readings(ROWS, a)
    best = lambda d: {m for m in d if d[m] == max(d.values())}
    changed += best(r["total"]) != best(r["per year"])
print("airports whose peak month set differs, total vs per year", changed)
print("exact duplicate rows", len(ROWS) - len(DEDUP))
