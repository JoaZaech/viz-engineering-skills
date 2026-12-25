#!/usr/bin/env python3
"""python load.py <data.csv|tsv|json> <data.js>: print one line per column and write every row as `const DATA`."""
import collections, csv, io, json, re, sys
from pathlib import Path

BLANK = {"", "na", "n/a", "nan", "null", "none", "unknown"}
SENTINEL = {"-99", "-999"}  # flagged in the profile, but kept in the data: they can be real values

src, out = Path(sys.argv[1]), Path(sys.argv[2])
text = src.read_text(encoding="utf-8-sig", errors="replace")
if src.suffix.lower() == ".json":
    rows = json.loads(text)
else:
    rows = list(csv.DictReader(io.StringIO(text), delimiter="\t" if src.suffix.lower() == ".tsv" else ","))
print(f"{len(rows)} rows, {len(rows) - len({json.dumps(r, sort_keys=True) for r in rows})} duplicates")
numeric = []
for col in dict.fromkeys(k for r in rows for k in r):
    values = [str("" if r.get(col) is None else r[col]).strip() for r in rows]
    present = [v for v in values if v.lower() not in BLANK]
    # "None" or "Unknown" can be a real category, so the spellings are shown, not just counted
    gaps = collections.Counter(v for v in values if v.lower() in BLANK | SENTINEL)
    counts = collections.Counter(present)
    try:
        numbers = [float(v) for v in present]
        if not numbers or any(len(v) > 1 and v[0] == "0" and v[1].isdigit() for v in present):
            raise ValueError  # leading zeros: a code, not a number
        numeric.append(col)
        what = f"number {min(numbers):g}..{max(numbers):g}"
    except ValueError:
        if present and all(re.match(r"\d{4}-\d\d-\d\d", v) for v in present):
            what = f"date {min(present)}..{max(present)}"
        else:  # few values: show them all, a rare code or a second spelling matters
            shown = counts.most_common(None if len(counts) <= 15 else 4)
            what = ("text, all " if len(counts) <= 15 else "text, top ") + ", ".join(f"{v[:30]!r} {n}" for v, n in shown)
    print(f"- {col}: {what}; {len(counts)} distinct; possible gaps {dict(gaps) or 0}")


def number(value):
    v = str("" if value is None else value).strip()
    if v.lower() in BLANK:
        return None
    f = float(v)
    return int(f) if f.is_integer() else f


for row in rows:
    for col in numeric:
        row[col] = number(row.get(col))
out.write_text("const DATA = " + json.dumps(rows, separators=(",", ":")) + ";\n", encoding="utf-8")
print(f"wrote {out} ({out.stat().st_size / 1e6:.1f} MB)")
