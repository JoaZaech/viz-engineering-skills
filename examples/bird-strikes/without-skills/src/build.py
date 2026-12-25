#!/usr/bin/env python3
"""Rebuild ../index.html from ../birdstrikes.csv and template.html. Standard library only."""
import csv, json, pathlib

here = pathlib.Path(__file__).resolve().parent
rows = list(csv.DictReader(open(here.parent / "birdstrikes.csv", newline="", encoding="utf-8-sig")))

def encode(column):
    values = sorted({r[column] for r in rows})
    index = {v: i for i, v in enumerate(values)}
    return values, [index[r[column]] for r in rows]

data = {"n": len(rows), "dict": {}, "col": {}}
for key, column in [("airport", "Airport Name"), ("species", "Wildlife Species"),
                    ("damage", "Effect Amount of damage"), ("phase", "Phase of flight"),
                    ("time", "Time of day"), ("size", "Wildlife Size"),
                    ("aircraft", "Aircraft Make Model"), ("operator", "Aircraft Airline Operator")]:
    data["dict"][key], data["col"][key] = encode(column)
data["col"]["date"] = [int(r["Flight Date"].replace("-", "")) for r in rows]   # YYYYMMDD
data["col"]["cost"] = [int(r["Cost Total $"]) for r in rows]

blob = json.dumps(data, separators=(",", ":")).replace("<", "\\u003c")
html = (here / "template.html").read_text(encoding="utf-8").replace("/*__DATA__*/null", blob)
(here.parent / "index.html").write_text(html, encoding="utf-8")
print(f"index.html: {len(rows)} records, {len(html)/1024:.0f} KB")
