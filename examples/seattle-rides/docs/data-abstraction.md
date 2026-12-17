# Data abstraction: Seattle daily weather (2012–2015)

Terms are defined in the `viz-data-abstract` skill's data-types.md. Use only those values. **Source** is always `D` (inferred from the data by the profiling script) or `M` (stated in the metadata/documentation); `D+M` when both agree.

| | |
|---|---|
| **File(s)** | `data.csv` |
| **Metadata** | NOAA daily weather for Seattle (SeaTac), 2012–2015; the "seattle-weather" dataset distributed with Vega datasets. Units: precipitation mm, temperature °C, wind m/s. |
| **Date** | 2026-12-17 |
| **Status** | confirmed by user (autonomous rerun; same conclusions as the prior run) |

## 1. Dataset

| | |
|---|---|
| **Dataset type(s)** | Possible: table (one row per day); list (the days in date order); field (a regular daily time grid). **Visualized: table**: the questions all aggregate days into months, spells and years — table operations, not a continuous field. |
| **Transformation** | Derive per-day `outcome`, then aggregate: good/wet days per month (and per month-year), wet spells and their length, continuation rate. No join; one file. |
| **Availability** | static: a fixed four-year archive, planned once a year. |
| **Size** | 1,461 items × 6 attributes raw; 1,461 items × 3 attributes kept (plus derived); 68 KB on disk → inlined as a compact `[date, precipitation, temp_max]` array, well under 1 MB in the browser. |

## 2. Items and structure

| File | Item: one row/record is | Count | Key | Uniqueness checked? | Links to |
|---|---|---|---|---|---|
| `data.csv` | one day of weather in Seattle | 1,461 | `date` (simple) | yes: 0 duplicates | none (single file) |

| | |
|---|---|
| **Unambiguous key?** | yes: `date` is unique by meaning (one record per calendar day) and 0 duplicates across all rows. |
| **Not a key** | none. |
| **Links** | none. |
| **Positions** | none (one fixed station; no coordinates in the file). |
| **Grid** | none (treated as a table, not a time field). |
| **Clusters / sets / lists** | wet spells are derived runs of consecutive wet days; not present in the raw file. |
| **Hierarchy (tree)** | implicit date → year → month → day, used only for aggregation. |

## 3. Attributes (kept)

| Attribute | Attribute type | Ordering direction | Unit | Meaning | Source | Data type | Data model | Confidence |
|---|---|---|---|---|---|---|---|---|
| `date` | ordinal | sequential | ISO date | the day; the key. Decomposed into `month` and `year` for aggregation. | D+M | attribute (key) | date string | clear |
| `month` | ordinal | cyclic | 1–12 | calendar month; the main axis for Q1/Q3/Q5. Cyclic: Dec is next to Jan. | D | attribute | int (derived) | clear |
| `year` | ordinal | sequential | 2012–2015 | the year; separates the four samples for the reliability question (Q3). | D | attribute | int (derived) | clear |
| `precipitation` | quantitative | — | mm | rain on the day; the trusted signal for wet vs dry (>0 mm = wet). | D+M | attribute | float | clear |
| `temp_max` | quantitative | — | °C | daytime high; decides mild vs too cold/too hot for a "good day". Range −1.6…35.6. | D+M | attribute | float | clear |

## 4. Derived attributes

| Attribute | Formula / procedure | Uses (raw) | Why (question it serves) |
|---|---|---|---|
| `outcome` | per day: Wet if `precipitation` > 0, else Too cold if `temp_max` < 15, else Too hot if `temp_max` > 30, else Good | `precipitation`, `temp_max` | Q1/Q5 (good vs wet days); the single per-day label every chart colours by |
| `good_days` / month | count of Good days in a month ÷ 4 years | `outcome`, `month` | Q1 (which months are good) |
| `good_days` / month / year | count of Good days per month per year | `outcome`, `month`, `year` | Q3 (is the month steady year to year) |
| `wet_days` / month | count of Wet days in a month ÷ 4 years | `outcome`, `month` | Q5 (which months need a fallback) |
| wet `spell` + `length` | runs of consecutive days with `precipitation` > 0; length = run length in days | `precipitation`, `date` | Q2 (how long does rain last) |
| continuation rate | spells reaching day k+1 ÷ spells reaching day k | wet spell `length` | Q4 (is tomorrow still wet) |

## 5. Dropped attributes

| Attribute | Attribute type | Reason (one) |
|---|---|---|
| `temp_min` | quantitative | not needed: the "good day" rule uses the daytime high only. |
| `wind` | quantitative | not needed: no question involves wind (confirmed D4 in domain, wind ignored). |
| `weather` | categorical | not trusted and contradicts the measurement (see I6); wet/dry comes from `precipitation`. |

## 6. Data issues

| # | Check | Finding (counts) | Handling | Why |
|---|---|---|---|---|
| I1 | Duplicates in the key | none (1,461 distinct dates) | keep | `date` is a clean key. |
| I2 | Implausible or impossible values | none (no negative precip; `temp_max` ≥ `temp_min` on every row) | keep | data is clean. |
| I3 | Missing values | none (0 nulls in any attribute) | keep | complete daily record. |
| I4 | Inconsistent units or number formats | none (one unit per attribute, ISO dates, decimal points) | keep | — |
| I5 | Orphan links / unmatched joins | n.a. (single file) | — | — |
| I6 | Labels vs measurements, and drift | 44 days labelled `weather`="rain" have 0 mm; drizzle (53) and fog (101) are all dry; `weather` and `precipitation` disagree. Wet days per year drift down 177→152→150→144 (no method break, a mild dry trend). | drop `weather`; flag the drift | the label can't be trusted, so wet/dry is read from `precipitation`; the drift is gentle, so the four-year average is kept with a note. |

## 7. Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | `outcome` | Where are the cut-offs for a "good day"? | dry (0 mm) and `temp_max` 15–30 °C. | 532 dry days are Good, 254 Too cold, 52 Too hot (838 dry total); 623 Wet. |
| D2 | `weather` | Use the label or the measurement? | the measurement; drop the label (I6). | wet/dry is `precipitation` > 0 everywhere. |
| D3 | years | Average over 2012–2015 despite the gentle dry drift? | yes, treat as one typical stretch. | per-month averages ÷ 4; Q3 keeps the years apart to show the spread. |

## 8. Open questions

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | continuation rate | Trust it past day 3? | use to ~day 5, flag thin samples (n drops below ~20 after day 6). | the data (more years) |

## 9. Summary

| Group | Count | Attributes |
|---|---|---|
| Categorical | 0 | — |
| Ordinal | 3 | `date`, `month`, `year` |
| Quantitative | 2 | `precipitation`, `temp_max` |
| Ordered: sequential | 2 | `date`, `year` |
| Ordered: diverging | 0 | — |
| Ordered: cyclic | 1 | `month` |
| Derived | 6 | `outcome`, `good_days`/month, `good_days`/month/year, `wet_days`/month, wet spell `length`, continuation rate |
| Dropped | 3 | `temp_min`, `wind`, `weather` |
| Links | 0 | — |
| Positions | 0 | — |
| Grids | 0 | — |
| Hierarchies | 1 | `date` → `year` → `month` → day (aggregation only) |

## 10. Changes

| Date | What changed | Why (evidence) |
|---|---|---|
| 2026-12-17 | Regenerated from zero; reprofiled `data.csv` fresh (every figure reproduced identically). Same attributes and issues as the prior run. | user asked to rerun the whole workflow with the new skills |
