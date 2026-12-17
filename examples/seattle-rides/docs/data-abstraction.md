# Data abstraction: Seattle daily weather 2012–2015

Terms are defined in the `viz-data-abstract` skill's data-types.md. Use only those values. **Source** is always `D` (inferred from the data by the profiling script) or `M` (stated in the metadata/documentation); `D+M` when both agree.

| | |
|---|---|
| **File(s)** | `data.csv` |
| **Metadata** | No codebook in the project. Source documentation: vega-datasets `datapackage.md`, section `seattle_weather` (https://raw.githubusercontent.com/vega/vega-datasets/main/datapackage.md): NOAA National Climatic Data Center; precipitation in mm, temperatures in °C, wind in km/h; `weather` "synthesized from original NOAA data fields" by the package's `scripts/weather.py`; "intended for instructional purposes". |
| **Date** | 2026-12-17 |
| **Status** | draft: 5 open questions, see docs/questions-for-user.md |

## 1. Dataset

| | |
|---|---|
| **Dataset type(s)** | Possible: table (one item per day); multidimensional table (month × year, keyed by two ordinal/cyclic attributes, after aggregation); list of intervals (wet spells: runs of consecutive wet days). **Visualized: table**, read two ways after derivation: aggregated to a month × year table for Q1/Q3, and grouped into wet-spell items for Q2. Both questions are about counts of days in calendar time, not about networks or space. |
| **Transformation** | Q1: flag each day `good`, count good days per (`year`, `month`) → 48 items. Q2: run-length encode `wet` over the ordered days; each run of wet days becomes one spell item with its start date, length in days and total mm → 204 items. |
| **Availability** | static: a fixed 2012–2015 extract; the same NOAA series continues and could be refreshed yearly (deferred to `viz-integrate`). |
| **Size** | 1,461 items × 6 attributes raw; 1,461 items × 5 kept + 4 derived on the day level, 48 month×year items, 204 spell items; 48 KB on disk → about 48 KB loaded as CSV (or ~10 KB as the two aggregated tables in JSON). |

## 2. Items and structure

| File | Item: one row/record is | Count | Key | Uniqueness checked? | Links to |
|---|---|---|---|---|---|
| `data.csv` | one calendar day in Seattle | 1,461 | `date` (simple) | yes: 0 duplicates, 0 gaps (every day 2012-01-01 … 2015-12-31) | none |
| derived: month × year | one calendar month in one year | 48 | (`year`, `month`) (compound) | yes: 0 duplicates | 1:n to days |
| derived: wet spell | one run of consecutive wet days | 204 | `spell_start` (simple) | yes: 0 duplicates | 1:n to days |

| | |
|---|---|
| **Unambiguous key?** | yes: one day is one date. |
| **Not a key** | `weather`: 5 values; every measured attribute repeats across days. |
| **Links** | none |
| **Positions** | none (one station, Seattle) |
| **Grid** | none |
| **Clusters / sets / lists** | wet spells: an ordered list of intervals derived from `wet` |
| **Hierarchy (tree)** | time: `year` → `month` → `date` |

## 3. Attributes (kept)

| Attribute | Attribute type | Ordering direction | Unit | Meaning | Source | Data type | Data model | Confidence |
|---|---|---|---|---|---|---|---|---|
| `date` | ordinal | sequential | ISO date | the day; key; order matters for wet spells | D | attribute (key) | date string | clear |
| `precipitation` | quantitative | sequential | mm per day | measured rain (snow as water); 838 days at 0 mm, max 55.9 mm | D+M | attribute | float | clear |
| `temp_max` | quantitative | sequential | °C | daytime high, −1.6 to 35.6 | D+M | attribute | float | clear |
| `temp_min` | quantitative | sequential | °C | overnight low, −7.1 to 18.3; serves Q5 (morning cold) | D+M | attribute | float | clear |
| `wind` | quantitative | sequential | unclear: km/h per metadata, values (mean 3.2, max 9.5) fit m/s | daily mean wind speed; serves Q6 only | D+M | attribute | float | open (O2) |
| `year` (derived) | ordinal | sequential | year | 2012–2015, from `date` | D | attribute | int | clear |
| `month` (derived) | ordinal | cyclic | month 1–12 | calendar month, from `date`; December wraps to January | D | attribute | int | clear |
| `wet` (derived) | categorical | — | yes/no | `precipitation > 0`; 623 wet days | D | attribute | bool | open (O3) |
| `good` (derived) | categorical | — | yes/no | dry and `temp_max ≥ 10 °C`; 716 good days | D | attribute | bool | open (O4) |
| `good_days` (derived) | quantitative | sequential | days per month | count of `good` per (`year`, `month`), 0–31 | D | attribute | int | open (O4) |
| `spell_length` (derived) | quantitative | sequential | days | length of a wet spell, 1–19 days | D | attribute | int | open (O3) |
| `spell_start` (derived) | ordinal | sequential | ISO date | first day of a wet spell; its `month` assigns the spell to a month (15 of 204 spells cross a month boundary, none cross a year) | D | attribute (key) | date string | clear |

## 4. Derived attributes

| Attribute | Formula / procedure | Uses (raw) | Why (question it serves) |
|---|---|---|---|
| `year`, `month` | parts of `date` | `date` | Q1, Q2, Q3: compare months, spread across years |
| `wet` | `precipitation > 0` | `precipitation` | Q2 (spells), and the dry half of `good` |
| `good` | `not wet and temp_max >= 10` | `precipitation`, `temp_max` | Q1, Q3 |
| `good_days` | count of `good` per (`year`, `month`) | `good`, `year`, `month` | Q1 (compare months), Q3 (spread across years) |
| `spell_length`, `spell_start` | run-length encode `wet` over the days in date order; each run of `wet = true` is a spell; length = days in the run; start = its first date; month of a spell = month of `spell_start` | `wet`, `date` | Q2 |

## 5. Dropped attributes

| Attribute | Attribute type | Reason (one) |
|---|---|---|
| `weather` | categorical | not trustworthy for any question: generated by a script, 44 days labelled `rain` with 0 mm (all 2012-01-07 … 2013-03-29) and the label mix drifts by year (`drizzle` 31 → 15 → 0 → 7); `precipitation` measures the same thing directly (O1) |

## 6. Data issues

| # | Check | Finding (counts) | Handling | Why |
|---|---|---|---|---|
| I1 | Duplicates in the key | none: 1,461 unique dates, no gaps | keep and show | — |
| I2 | Implausible or impossible values | none: no negative rain, `temp_max` ≥ `temp_min` on every day; 20 days with rain > 4 sd (≥ 30 mm) are real storm days | keep and show | heavy days are exactly what cancels rides |
| I3 | Missing values: encoding and count | no empty, NA or sentinel values in any attribute; 0 mm on 838 days is a real measurement (dry), not missing | keep and show | — |
| I4 | Inconsistent units or number formats | one format throughout (decimal point, ISO dates); `wind` unit contradicts the metadata (km/h stated, values fit m/s) | flag | wind is outside the primary questions; O2 |
| I5 | Orphan links / unmatched joins | n.a. (one file) | keep and show | — |
| I6 | Labels vs measurements, and drift over time | `weather = rain` on 44 days with 0 mm (35 in 2012, 9 in 2013, none later); `drizzle` 31/15/0/7 per year; `fog` 5/16/28/52 per year; `weather = sun` never has rain | filter (drop `weather`, use `precipitation`) | the label method changed during the series; the measurement did not |
| I7 | Spells at the edges of the series and across months | the first and last days are dry, so no spell is cut off; 15 spells cross a month boundary | keep and show: a spell belongs to the month it starts in | the planner asks about a rain-out that starts on a ride day |
| I8 | Trace rain | 117 of 623 wet days have less than 1 mm | keep and show, counted as wet | depends on O3: if only ≥ 1 mm cancels a ride, 117 days move from wet to dry |

## 7. Decisions

No answers from the user yet (autonomous run): every judgement call is an open question below.

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| — | — | — | — | — |

## 8. Open questions

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | `weather` | Drop the `weather` label and go by measured rain? | Drop it; it drifts by year and contradicts `precipitation` on 44 days | user |
| O2 | `wind` | Is `wind` in m/s or km/h? | m/s (values fit; km/h would make the windiest day 9.5 km/h); not used by a primary task | data owner (NOAA / vega-datasets) |
| O3 | `wet`, `spell_length` | Is a day wet at any measurable rain (> 0 mm) or only at ≥ 1 mm? | > 0 mm (domain O3) | user |
| O4 | `good`, `good_days` | Is a good day dry and ≥ 10 °C? | yes (domain O2) | user |
| O5 | `spell_start` | Does a spell that crosses a month boundary belong to the month it starts in? | yes | user |

## 9. Summary

| Group | Count | Attributes |
|---|---|---|
| Categorical | 2 | `wet`, `good` |
| Ordinal | 4 | `date`, `year`, `month`, `spell_start` |
| Quantitative | 6 | `precipitation`, `temp_max`, `temp_min`, `wind`, `good_days`, `spell_length` |
| Ordered: sequential | 9 | `date`, `year`, `spell_start`, `precipitation`, `temp_max`, `temp_min`, `wind`, `good_days`, `spell_length` |
| Ordered: diverging | 0 | — |
| Ordered: cyclic | 1 | `month` |
| Derived | 7 | `year`, `month`, `wet`, `good`, `good_days`, `spell_length`, `spell_start` |
| Dropped | 1 | `weather` |
| Links | 0 | — |
| Positions | 0 | — |
| Grids | 0 | — |
| Hierarchies | 1 | `year` → `month` → `date` |

## 10. Changes

| Date | What changed | Why (evidence) |
|---|---|---|
| 2026-12-17 | First version, autonomous run (viz-auto) | — |
