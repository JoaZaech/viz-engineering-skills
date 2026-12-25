"""Recompute every truth of test.json from the raw data, and check them against it.

Run: python3 truth.py   (exit code 1 on any mismatch or broken assumption)
"""
import csv
import json
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
with open(HERE.parents[1] / "data" / "birdstrikes.csv", encoding="utf-8-sig", newline="") as f:
    rows = list(csv.DictReader(f))


def damaged(r):
    return r["Effect Amount of damage"] != "None"


def numbers():
    """Values the two apps print, recomputed from the raw rows. Added during the benchmark run."""
    def count(a=None, f=lambda r: True):
        return sum(1 for r in rows if (a is None or r["Airport Name"] == a) and f(r))
    named_ = lambda r: not r["Wildlife Species"].startswith("Unknown")
    sp = lambda s: (lambda r: r["Wildlife Species"] == s)
    both = lambda f, g: (lambda r: f(r) and g(r))
    goose, sac, dfw = "Canada goose", "SACRAMENTO INTL", "DALLAS/FORT WORTH INTL ARPT"
    med = sp("Unknown bird - medium")
    return {
        "damaging": count(None, damaged), "named damaging": count(None, both(damaged, named_)),
        "unidentified damaging": count(None, both(damaged, lambda r: not named_(r))),
        "goose damaging": count(None, both(damaged, sp(goose))),
        "goose share": 100 * count(None, both(damaged, sp(goose))) / count(None, sp(goose)),
        "goose cost $M": sum(float(r["Cost Total $"] or 0) for r in rows if r["Wildlife Species"] == goose) / 1e6,
        "sac strikes": count(sac), "sac damaging": count(sac, damaged),
        "sac unidentified damaging": count(sac, both(damaged, lambda r: not named_(r))),
        "sac named damaging": count(sac, both(damaged, named_)),
        "sac mallard damaging": count(sac, both(damaged, sp("Mallard"))),
        "sac medium share": 100 * count(sac, both(damaged, med)) / count(sac, med),
        "dfw pigeon damaging": count(dfw, both(damaged, sp("Rock pigeon"))),
        "dfw unidentified damaging": count(dfw, both(damaged, lambda r: not named_(r))),
    }


if "numbers" in sys.argv:
    print(json.dumps(numbers()))
    sys.exit()

strikes = Counter(r["Wildlife Species"] for r in rows)
damaging = Counter(r["Wildlife Species"] for r in rows if damaged(r))
named = [s for s in strikes if not s.startswith("Unknown")]
ranked = sorted(named, key=lambda s: (-damaging[s], s))
share = {s: damaging[s] / strikes[s] for s in strikes}

truth = {
    "I2": sorted(ranked[:2]),
    "I3": sorted(s for s in named if share[s] > 0.40),
    "I4": sorted(s for s in named if strikes[s] >= 50 and share[s] < 0.05),
    "I5": sum(n for s, n in damaging.items() if s.startswith("Unknown")),
    "I6": damaging["Unknown bird - large"],
    "I7": damaging["Red-tailed hawk"],
    "I8": strikes["White-tailed deer"],
}

problems = []


def check(ok, what):
    if not ok:
        problems.append(what)


# The answers must not hinge on a choice the request does not make.
check(damaging[ranked[1]] > damaging[ranked[2]], "I2: tie for second place")
gulls = sum(n for s, n in damaging.items() if "gull" in s.lower())
check(damaging[ranked[1]] > gulls, "I2: grouping gulls would change the top two")
for cut in (0.37, 0.40, 0.44):
    check(sorted(s for s in named if share[s] > cut) == truth["I3"], f"I3: set changes at cut {cut}")
for cut in (0.035, 0.05, 0.06):
    check(sorted(s for s in named if strikes[s] >= 50 and share[s] < cut) == truth["I4"],
          f"I4: set changes at cut {cut}")

# Figures behind the claim item I1.
goose = "Canada goose"
check(ranked[0] == goose, "I1: Canada goose is not first by damaging strikes")
check(damaging[goose] > 2 * damaging[ranked[1]], "I1: goose is not far ahead")
more_often = sorted(s for s in named if strikes[s] > strikes[goose])

# Figures the docs state, checked against the data.
n_damaging = sum(damaging.values())
docs = {
    "damaging strikes": (n_damaging, 1061),
    "unidentified damaging": (truth["I5"], 727),
    "named damaging": (n_damaging - truth["I5"], 334),
    "unidentified medium": (damaging["Unknown bird - medium"], 428),
    "unidentified large": (truth["I6"], 178),
    "unidentified small": (damaging["Unknown bird - small"], 117),
    "Canada goose damaging": (damaging[goose], 106),
    "Canada goose strikes": (strikes[goose], 190),
    "Rock pigeon damaging": (damaging["Rock pigeon"], 43),
    "Red-tailed hawk damaging": (truth["I7"], 28),
    "White-tailed deer strikes": (truth["I8"], 34),
    "animals with damage": (sum(1 for s in strikes if damaging[s]), 28),
}
for what, (got, said) in docs.items():
    check(got == said, f"docs say {said} for {what}, data gives {got}")

items = {i["id"]: i for i in json.loads((HERE / "test.json").read_text())["items"]}
for key, value in truth.items():
    stated = items[key]["truth"]
    same = sorted(stated) == value if isinstance(value, list) else stated == value
    check(same, f"{key}: test.json says {stated}, data gives {value}")

for key, value in truth.items():
    print(key, value)
print("I1 figures:", {s: (damaging[s], strikes[s]) for s in ranked[:5]})
print("I1 struck more often than Canada goose:", more_often)
print("\n".join(problems) if problems else "all truths match test.json")
sys.exit(1 if problems else 0)
