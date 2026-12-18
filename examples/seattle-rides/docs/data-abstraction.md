# Data abstraction: Seattle daily weather, 2012–2015

Terms are defined in the `viz-data-abstract` skill's data-types.md. Use only those values. **Source** is always `D` (inferred from the data by the profiling script) or `M` (stated in the metadata/documentation); `D+M` when both agree.

| | |
|---|---|
| **File(s)** | `examples/seattle-rides/data.csv` |
| **Metadata** | none: no README or codebook beside the file; the source is NOAA daily weather for Seattle (stated in `examples/seattle-rides/README.md`); units are inferred from the values (O1) |
| **Status** | draft: 4 open questions, see docs/questions-for-user.md |

## 1. Dataset

| | |
|---|---|
| **Dataset type(s)** | Possible: flat table (one row per day, a regular daily time series with `date` as key); multidimensional table (`month` × `year` → share of good days, 12 × 4 cells). **Visualized: flat table of days**, aggregated to a month key for Q1–Q3 and filtered to rained-out days for Q4–Q5. |
| **Transformation** | Q1–Q3: group the days by `month` (and `month` × `year` for the spread) and take the share of days that are good, or fail for each reason. Q4–Q5: keep only the rained-out days and add `days_until_dry`, the run length counted forward from each one. |
| **Availability** | static: four closed calendar years; no updates expected |
| **Size** | 1,461 items × 6 attributes raw; 1,461 × 4 raw kept (+ 7 derived); 48 KB on disk → about 90 KB as inlined JSON in the browser, no aggregation needed |

## 2. Items and structure

| File | Item: one row/record is | Count | Key | Uniqueness checked? | Links to |
|---|---|---|---|---|---|
| `data.csv` | one calendar day | 1,461 | `date` (simple) | yes: 0 duplicates; 1,461 = 366 + 3 × 365 days, no gaps | none |

| | |
|---|---|
| **Unambiguous key?** | yes: one row per calendar day, unique by meaning |
| **Not a key** | none of the measurements |
| **Links** | none |
| **Positions** | none (one station; its name is not in the file, O1) |
| **Grid** | none |
| **Clusters / sets / lists** | none |
| **Hierarchy (tree)** | `year` → `month` → `date` (attribute hierarchy for time) |

## 3. Attributes (kept)

| Attribute | Attribute type | Ordering direction | Unit | Meaning | Source | Data type | Data model | Confidence |
|---|---|---|---|---|---|---|---|---|
| `date` | quantitative | sequential | yyyy-mm-dd | the calendar day; the key. Time as a key: one value per regular step | D | attribute (key) | date string | clear |
| `precipitation` | quantitative | sequential | mm (assumed) | rain or melted snow that fell that day; 57 % of days are exactly 0.0 | D | attribute | float | open (O1) |
| `temp_max` | quantitative | sequential | °C (assumed) | the day's highest temperature; range −1.6 to 35.6, so °C; 0 °C is the edge, not the middle | D | attribute | float | open (O1) |
| `wind` | quantitative | sequential | m/s (assumed) | wind speed; mean 3.2, 95th percentile 6.0, max 9.5 | D | attribute | float | open (O1) |
| `month` (derived) | ordinal | cyclic | 1–12 | month of the year, Jan → Dec, Dec wraps to Jan | D | attribute (key) | int | clear |
| `year` (derived) | ordinal | sequential | 2012–2015 | calendar year | D | attribute | int | clear |
| `season` (derived) | categorical | — | riding / off | Apr–Oct vs Nov–Mar | D | attribute | string | open (O2) |
| `wet` (derived) | categorical | — | yes / no | rained out: `precipitation` ≥ 1 mm | D | attribute | bool | open (O2) |
| `good` (derived) | categorical | — | yes / no | good riding day | D | attribute | bool | open (O2) |
| `why_not_good` (derived) | categorical | — | rain / cold / wind | the first failing test, in that order, for a day that is not good | D | attribute | string | open (O2) |
| `days_until_dry` (derived) | quantitative | sequential | days | for a rained-out day, days until the first day under 1 mm; 1 = tomorrow is dry | D | attribute | int | open (O2) |

## 4. Derived attributes

| Attribute | Formula / procedure | Uses (raw) | Base | Aggregate check | Why (question it serves) |
|---|---|---|---|---|---|
| `month`, `year` | calendar month and year of `date` | `date` | — (not a count or sum) | — (not an aggregate) | Q1–Q5: the planner thinks in months |
| `season` | `riding` for months 4–10, else `off` | `date` | — | — | Q5: one rule per season |
| `wet` | `precipitation` ≥ 1 | `precipitation` | — | — | Q4, Q5: the day a ride is rained out |
| `good` | not `wet`, `temp_max` ≥ 10 and `wind` ≤ 6 | `precipitation`, `temp_max`, `wind` | — | — | Q1, Q2: the day the club can ride |
| `why_not_good` | for days that are not `good`: `rain` if `wet`, else `cold` if `temp_max` < 10, else `wind` | as `good` | — | — | Q3: what stops the ride |
| share of good days per month | mean of `good` over the days of a month, pooled over 4 years (and per `month` × `year` for the spread) | `good`, `month`, `year` | share of the days of the month (not a raw count: months have 28–31 days) | n per month 112–124 days (28–31 per month-year, none thin). Spread across the 4 years: 0.07 (Apr) to 0.40 (Sep) in good share; Jan 0.00–0.39, Mar 0.19–0.55, Jun 0.63–0.97. That is as wide as the gap between months ranked 4th and 7th, so the summary alone hides it. Ranking at other thresholds (dry = 0 mm; high ≥ 8 °C or ≥ 12 °C; wind ≤ 5): Jul, Aug top and Dec last hold in all; May, Jun, Sep (3rd–5th) and Feb/Nov swap places. Weekend-only (n 32–38 per month): Aug first, then Jun, Jul. | Q1, Q2 |
| share of reasons per month | mean of each `why_not_good` value over a month's days | `why_not_good`, `month` | share of the days of the month | as above; rain is the largest reason in every month; cold counts only in Nov–Mar, wind never above 2 % of a month | Q3 |
| `days_until_dry` | for each `wet` day, count forward to the first non-wet day: 1 if the next day is dry, else 1 + the next day's value; the data ends on a dry day, so none is cut off | `wet`, `date` | share of rained-out days (506), not a count: seasons have different numbers of wet days (309 off, 197 riding) | n per season 197 / 309; per month 7 (Jul) to 72 (Dec), so single months are thin; Jul has 7 items, show items. Spread: max 15 days, 19 % of days are 5+. The per-year share with tomorrow dry runs 34–45 %. Other bin: wet at ≥ 0.1 mm → 33 %, ≥ 1 mm → 39 %, ≥ 2.5 mm → 48 % of rained-out days have a dry tomorrow, so the wet threshold is a decision for the user (O2). | Q4, Q5 |

## 5. Dropped attributes

| Attribute | Attribute type | Reason (one) |
|---|---|---|
| `temp_min` | quantitative | not needed for any question: rides happen in the daytime, the high decides; it never exceeds `temp_max` (0 rows) |
| `weather` | categorical | drifts across years and contradicts the measurements (I6); good and rained-out days come from `precipitation`, `temp_max` and `wind` |

Kept raw 4 (`date`, `precipitation`, `temp_max`, `wind`) + dropped 2 = 6 raw attributes.

## 6. Data issues

| # | Check | Finding (counts) | Handling | Why |
|---|---|---|---|---|
| I1 | Duplicates in the key | none: 0 duplicate dates, 0 gaps | none needed | — |
| I2 | Implausible or impossible values | none: no negative `precipitation`, no `temp_max` < `temp_min` | none needed | — |
| I3 | Missing values: encoding and count | none empty or coded; 0.0 in `precipitation` is a real dry day (57 % of days) | keep | zero is a measurement, not a gap |
| I4 | Inconsistent units or number formats | none inside the file; the file states no units | keep; units assumed (O1) | °C, mm and m/s fit the ranges |
| I5 | Orphan links / unmatched joins | not applicable: one file | none needed | — |
| I6 | Labels vs measurements, and drift over time | `weather` vs `precipitation`: all 640 `sun`, 101 `fog` and 53 `drizzle` days have 0 mm; 44 `rain` days have 0 mm (35 in 2012, 9 in 2013, none later) and 161 `rain` or `snow` days are under 1 mm. Drift: `drizzle` 31 / 15 / 0 / 7 and `fog` 5 / 16 / 28 / 52 days a year (2012–2015), `snow` 21 / 3 / 2 / 0 | drop `weather`; use the measurements | the label's meaning changes across years, so it can't be compared over time |
| I7 | Runs cut off by the ends of the data | the data starts and ends on a dry day, so no rained-out run is cut off | none needed | `days_until_dry` is complete for all 506 days |
| I8 | Snow days under the rain threshold | 3 of 26 `snow` days are under 1 mm; all have `temp_max` ≤ 11.1 °C | keep: a snow day is cold (≤ 10 °C) except 2 days between 10 and 11.1 °C | the label is dropped (I6); the cold rule covers it |

## 7. Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| — | — | — | — | none: the run was unattended |

## 8. Open questions

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | `precipitation`, `temp_max`, `wind` | Units and station? | mm, °C, m/s; NOAA Seattle (airport) station | NOAA documentation for the source file |
| O2 | `wet`, `good`, `season` | The thresholds (1 mm, 10 °C, 6 m/s, Apr–Oct) | as in the domain doc (O2, O3); the share of dry tomorrows moves from 33 % to 48 % across thresholds | the coordinator |
| O3 | `month` | Pool the 4 years into one share per month, with the per-year spread shown, rather than showing 48 separate month-years? | pool and show the spread (Q2 asks for it) | the coordinator |
| O4 | `days_until_dry` | Count from each rained-out day (length-biased toward long spells), not one value per spell? | from each rained-out day: a cancelled ride is on a random wet day, and 199 spells average 2.5 days but the days inside them average longer | the coordinator |

## 9. Summary

| Group | Count | Attributes |
|---|---|---|
| Categorical | 4 | `season`, `wet`, `good`, `why_not_good` |
| Ordinal | 2 | `month`, `year` |
| Quantitative | 5 | `date`, `precipitation`, `temp_max`, `wind`, `days_until_dry` |
| Ordered: sequential | 6 | `date`, `precipitation`, `temp_max`, `wind`, `year`, `days_until_dry` |
| Ordered: diverging | 0 | — |
| Ordered: cyclic | 1 | `month` |
| Derived | 7 | `month`, `year`, `season`, `wet`, `good`, `why_not_good`, `days_until_dry` |
| Dropped | 2 | `temp_min`, `weather` |
| Links | 0 | — |
| Positions | 0 | — |
| Grids | 0 | — |
| Hierarchies | 1 | `year` → `month` → `date` |

## Upstream-fit check

- **Domain:** the card holds what Q1–Q5 and their real needs ask: good days per month, the spread across years, reasons, and the wait after a rained-out day. Yes.
- **Persona:** the derived attributes use units the coordinator knows (days, months, share of days); nothing needs statistics. Yes.
- **Task, Data:** no abstract task exists yet; the data supports each question (n per month 112–124; 506 rained-out days).
