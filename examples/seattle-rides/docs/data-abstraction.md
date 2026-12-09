# Data abstraction: Seattle daily weather 2012–2015

Terms are defined in the `viz-data-abstract` skill's data-types.md. **Source** is `D` (inferred from the data by the profiling script) or `M` (stated in the metadata); `D+M` when both agree.

| | |
|---|---|
| **File(s)** | `data.csv` |
| **Metadata** | NOAA daily summaries as redistributed in [vega-datasets](https://github.com/vega/vega-datasets) (`seattle-weather.csv`); no local codebook |
| **Date** | 2026-12-09 |
| **Status** | confirmed by user |

## 1. Dataset

| | |
|---|---|
| **Dataset type(s)** | Possible: **table** (one row per day, a time series); list (the ordered day sequence); derived set (wet spells). **Visualized: table**: the questions compare and summarize per-day and per-month values, which is a table/time-series read, not a network or field. |
| **Transformation** | Derive an `outcome` per day from `precipitation` and `temp_max`; group consecutive wet days into **wet spells** (one derived item per run). |
| **Availability** | static: a fixed four-year archive, not updated. In production the same shape would refresh daily (see `viz-integrate`). |
| **Size** | 1,461 items × 6 attributes raw; 1,461 days + 204 derived spells, 4 kept attributes used; 44 KB on disk → ~44 KB inlined as CSV in the page (no reduction needed). |

## 2. Items and structure

| File | Item: one row/record is | Count | Key | Uniqueness checked? | Links to |
|---|---|---|---|---|---|
| `data.csv` | one calendar day in Seattle | 1,461 | `date` (simple) | yes: 0 duplicates, 0 missing days across the 1,461-day span | — |
| *derived* spells | one run of consecutive wet days | 204 | `start` (simple) | yes, by construction | `data.csv.date` (a spell is a slice of days) |

| | |
|---|---|
| **Unambiguous key?** | yes: `date` is unique by meaning (one row per calendar day). |
| **Not a key** | none. |
| **Links** | none (single file). |
| **Positions** | none (no coordinates; a single station). |
| **Grid** | none. |
| **Clusters / sets / lists** | wet spells are a derived set of day-runs; the days form one time-ordered list. |
| **Hierarchy (tree)** | none (day → month → year is used as grouping, not stored). |

## 3. Attributes (kept)

| Attribute | Attribute type | Ordering direction | Unit | Meaning | Source | Data type | Data model | Confidence |
|---|---|---|---|---|---|---|---|---|
| `date` | ordinal (temporal) | cyclic | ISO date | the calendar day; cyclic by month and day-of-year for the seasonal questions | D+M | attribute (key) | date string | clear |
| `precipitation` | quantitative | sequential | mm | total rain for the day; 0 on 838 days; defines wet vs dry | D+M | attribute | float | clear |
| `temp_max` | quantitative | diverging | °C | daily high; read as diverging around the 15–30 °C riding range (too cold / good / too hot) | D | attribute | float | confirmed (D3) |

## 4. Derived attributes

| Attribute | Formula / procedure | Uses (raw) | Why (question it serves) |
|---|---|---|---|
| `outcome` | `Wet` if `precipitation` > 0, else `Too cold` if `temp_max` < 15, `Too hot` if `temp_max` > 30, else `Good`. Wet wins over temperature. | `precipitation`, `temp_max` | Q1, Q5: classify every day for the good-day count and the reasons a month fails |
| `good_days` per month | count of days with `outcome = Good`, divided by 4 years for the average | `outcome`, `date` | Q1: rank months; Q3: per-year spread |
| spell `length` | number of days in a run of `precipitation` > 0, ending on the first dry day | `precipitation`, `date` | Q2, Q4: how long rain lasts, continuation rate |
| spell `rain_per_day` | spell total `precipitation` ÷ `length` | `precipitation` | Q2: do longer spells also rain harder |

## 5. Dropped attributes

| Attribute | Attribute type | Reason (one) |
|---|---|---|
| `temp_min` | quantitative | not needed: the riding rule uses the daily high only |
| `wind` | quantitative | not needed: no question asks about wind, and members didn't raise it |
| `weather` | categorical | redundant and less exact than `precipitation`, and it contradicts it (see I6) |

## 6. Data issues

| # | Check | Finding (counts) | Handling | Why |
|---|---|---|---|---|
| I1 | Duplicates in the key | none: 0 duplicate dates, 0 missing days in the 1,461-day span | keep | key is sound |
| I2 | Implausible or impossible values | none: `precipitation` 0–55.9 mm, `temp_max` −1.6–35.6 °C, all plausible for Seattle | keep | no filtering needed |
| I3 | Missing values: encoding and count | none: no empty, `NA` or sentinel values in any kept attribute | keep | complete record |
| I4 | Inconsistent units or number formats | none: metric throughout, decimal point, ISO dates | keep | — |
| I5 | Orphan links / unmatched joins | n.a.: single file | — | — |
| I6 | Labels vs measurements, and drift over time | `weather` contradicts `precipitation`: all 53 `drizzle` days and 44 of 641 `rain` days record 0 mm; label counts are stable across years (no drift) | drop `weather` | `precipitation` is the exact measurement; the label would miscount wet days |

## 7. Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D3 | `outcome` | What makes a day "good"? | 0 mm rain and a high of 15–30 °C (from the domain doc). | Fixes the classifier; `temp_max` read as diverging. |
| D4 | `weather` | Trust the label or the rain amount? | The rain amount; drop the label. | `precipitation` alone decides wet/dry (I6). |

## 8. Open questions

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | `precipitation` | Does a trace (< 1 mm) count as a wet day for riding? | Yes: any rain is wet (matches domain O1). | the members |

## 9. Summary

| Group | Count | Attributes |
|---|---|---|
| Categorical | 1 | `outcome` (derived) |
| Ordinal | 1 | `date` |
| Quantitative | 2 | `precipitation`, `temp_max` |
| Ordered: sequential | 2 | `precipitation`, spell `rain_per_day` |
| Ordered: diverging | 1 | `temp_max` |
| Ordered: cyclic | 1 | `date` (by month) |
| Derived | 4 | `outcome`, `good_days`/month, spell `length`, spell `rain_per_day` |
| Dropped | 3 | `temp_min`, `wind`, `weather` |
| Links | 0 | — |
| Positions | 0 | — |
| Grids | 0 | — |
| Hierarchies | 0 | — |

## 10. Changes

| Date | What changed | Why (evidence) |
|---|---|---|
| 2026-12-09 | First version. | — |
