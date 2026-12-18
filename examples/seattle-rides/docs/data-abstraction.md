# Data abstraction: Seattle daily weather, 2012–2015

Terms are defined in the `viz-data-abstract` skill's data-types.md. Use only those values. **Source** is always `D` (inferred from the data by the profiling script) or `M` (stated in the metadata/documentation); `D+M` when both agree.

| | |
|---|---|
| **File(s)** | `data.csv` (1,461 rows × 6 attributes, 48,219 bytes, UTF-8 CSV, header row) |
| **Metadata** | None in the project. The file is the vega-datasets `seattle-weather.csv` (same columns and row count; matching the repository's description is an inference, **assumed**): datapackage entry `seattle_weather` ("Daily weather in metric units. Transformed using `/scripts/weather.py`. The categorical "weather" field is synthesized from multiple fields in the original dataset. This data is intended for instructional purposes."), source NOAA National Climatic Data Center; entry in <https://github.com/vega/vega-datasets> `datapackage.md`, producing script `scripts/weather.py`. Both read in this block. |
| **Status** | draft: 10 assumptions, see docs/questions-for-user.md |

Written in an unattended run: nobody was available, so every judgement call below is an **assumed** O row (O1–O10). Facts come from the profile script (`D`) or the metadata (`M`).

## 1. Dataset

| | |
|---|---|
| **Dataset type(s)** | Possible: table (one row per day); time series (the same table keyed by date, one value per regular daily step); multidimensional table (after aggregation: month × year, optionally × weekday type, cells hold a share or count). Not a network, field or geometry: no links, no station position or grid in the file. **Visualized: flat table of days**, plus two item-level tables derived from it (wet spells, weekends) and aggregation to month × year cells. Why: Q1/Q2 aggregate days into month × year cells; Q3/Q4 read one value per rained-out day (the length of its spell); Q5/Q6 read one row per weekend (Saturday + Sunday). (assumed, O8) |
| **Transformation** | (1) Add calendar attributes (including `season`, mapped from `month`) and the two flags (`is_good_day`, `is_rained_out`) to each day; for each rained-out weekend day look up `is_good_day` one week later (`next_week_good`). (2) Find runs of consecutive rained-out days: 199 spells covering 506 days; give each rained-out day its `spell_length` and `wet_days_left`. (3) Pair each Saturday with the next day (Sunday): 208 weekends. (4) Aggregate: per month (pooled over 4 years) and per month × year, the share of good weekend days, the lost weekends, and the Sunday-good share after a rained-out Saturday, always with the item count behind it. |
| **Availability** | Static: a closed historical period (2012-01-01 to 2015-12-31), no updates; the aim is what a month is usually like, not a forecast (domain O11). |
| **Size** | 1,461 items × 6 attributes raw; 1,461 days × 14 attributes kept (4 raw + 10 day-level derived), plus 199 spells × 3 and 208 weekends × 5; 48 KB on disk (11 KB gzipped) → an estimated 0.1 MB as JSON in the browser (kept raw columns alone are 112 KB as JSON, 10 KB gzipped), well under 1 MB loaded. Far below the 10 MB line; no aggregation needed for size. |

## 2. Items and structure

| File | Item: one row/record is | Count | Key | Uniqueness checked? | Links to |
|---|---|---|---|---|---|
| `data.csv` | one calendar day at the one weather station | 1,461 | `date` (simple) | yes: 0 duplicates | none |
| derived: spells | one run of consecutive rained-out days | 199 | `spell_start` (simple) | yes: unique by construction (runs are disjoint) | days → spell (n:1) |
| derived: weekends | one Saturday and the following Sunday | 208 | `weekend_sat` (simple) | yes: unique by construction | days → weekend (n:1) |
| derived: month × year cells | one calendar month in one year (aggregate) | 48 | `month` + `year` (compound) | yes: 0 duplicates | weekends/days → cell (n:1) |

| | |
|---|---|
| **Unambiguous key?** | Yes for `date`: one row per day follows from the meaning of the file (one station, one value per day), not only from this snapshot (D: 1,461 dates, 1,461 distinct, no gaps from 2012-01-01 to 2015-12-31, sorted). The station itself is not in the file (domain O10). |
| **Not a key** | `month`, `weekday`, `weather`: each repeats (the same month occurs 4×, a weekday 208–209×). The `precipitation`/`temp_*`/`wind` values repeat across days. |
| **Links** | none. Spells and weekends are groupings of days, not links between items. |
| **Positions** | none (no coordinates; one Seattle station, presumably Sea-Tac, domain O10). |
| **Grid** | none |
| **Clusters / sets / lists** | Runs: consecutive rained-out days form spells (derived, 199). Pairs: Saturday + Sunday form weekends (derived, 208). The days are a list ordered by `date` (position is meaning). The `weather` label would group days into 5 sets, but it is dropped (I6). |
| **Hierarchy (tree)** | `date` → `month` → `year` (day in month in year); `date` → `weekday` → `is_weekend`; `month` → `season` (three months in one of four seasons; a grouping of the cyclic `month`, December with the next January and February). Level each question needs: Q1/Q2 month (pooled) and month × year; Q3 the day (its spell); Q4 month; Q5/Q6 the weekend, grouped by month (Q4/Q5/Q6 also by `season`, where monthly n is too small). |

## 3. Attributes (kept)

Raw: `date`, `precipitation`, `temp_max`, `wind`. Derived attributes carry the item they live on in Meaning: day, spell, weekend or month cell. Units of the raw attributes are `M` from `scripts/weather.py` (see I7 for the wind conflict).

| Attribute | Attribute type | Ordering direction | Unit | Meaning | Source | Data type | Data model | Confidence |
|---|---|---|---|---|---|---|---|---|
| `date` | quantitative | sequential | ISO `YYYY-MM-DD` | The day. Time as the key of a regular daily series: intervals between dates are meaningful (days between), so quantitative, not ordinal. | D+M | attribute (key) | date string | clear |
| `precipitation` | quantitative | sequential | mm per day | Daily precipitation total; ≥ 0; 0.0 on 838 days, 0 < p < 1 on 117, ≥ 1 on 506; max 55.9. Right-skewed (median 0.0, mean 3.0). Zero is a true zero. | D+M | attribute | float | clear |
| `temp_max` | quantitative | sequential | °C | Daily high; −1.6 to 35.6. Declared sequential, not diverging: it only dips below 0 °C on a few days and no question reads the 0 °C point (the good-day rule uses 10 °C). | D+M | attribute | float | clear |
| `wind` | quantitative | sequential | m/s (assumed O1) | Daily average wind speed (`AWND`); 0.4 to 9.5, median 3.0. The datapackage says km/h but the producing script and the plausible range say m/s. | D+M | attribute | float | assumed (O1) |
| `year` | ordinal | sequential | calendar year | day: 2012 < 2013 < 2014 < 2015. Four repeats of the same calendar, not a trend variable (domain: month is pooled over the years). | D | attribute | int | clear |
| `month` | ordinal | cyclic | 1–12 | day: calendar month; December is next to January (winter spells run across the year boundary). Ordered, but arithmetic (month 6 − month 3) is not meant. | D | attribute | int | clear |
| `weekday` | ordinal | cyclic | Mon … Sun | day: day of the week; needed to tell Saturday from Sunday (Q5). | D | attribute | string | clear |
| `season` | ordinal | cyclic | Dec–Feb, Mar–May, Jun–Aug, Sep–Nov | day, spell or weekend (via the `month` of the item, the Saturday's month for a weekend, O2): four groups of three months, a coarser level of `month`. Ordered and cyclic like `month`: Sep–Nov is followed by Dec–Feb, and December sits with the *next* January and February (a map from `month` alone, not a winter spanning two calendar years). The order is the calendar's, listed from Dec–Feb so winter is one block. Arithmetic on the group is not meant. The groups hold 361, 368, 368 and 364 days; 50, 53, 53 and 52 weekends (Dec–Feb, Mar–May, Jun–Aug, Sep–Nov). Serves Q4, Q5, Q6 where a month has too few cases. | D | attribute | string | assumed (O10) |
| `is_weekend` | categorical | — | — | day: Saturday or Sunday (417 days: 208 Sat + 209 Sun; the file starts on a Sunday, 2012-01-01). Domain definition of a weekend ride day. | D | attribute | bool | assumed (domain O8) |
| `is_good_day` | categorical | — | — | day: `precipitation` < 1 AND `temp_max` ≥ 10 AND `wind` < 6 (795 days of 1,461; 231 of the 417 weekend days). Threshold values are the domain's assumed definition (domain O5). | D | attribute | bool | assumed (O1, domain O5) |
| `is_rained_out` | categorical | — | — | day: `precipitation` ≥ 1 (506 days; 137 of the weekend days). Not the `weather` label (domain O6). | D | attribute | bool | assumed (domain O6) |
| `spell_start` | quantitative | sequential | date | spell: first day of a run of rained-out days; the key of the spell table (199). Used only to identify and order spells. | D | attribute (key) | date string | clear |
| `spell_length` | quantitative | sequential | days | day (rained-out days) and spell: number of days in the run the day belongs to; 1 to 15, 199 spells (85 of length 1, 51 of 2, 27 of 3, longest 15 days, 2014-02-10 to 2014-02-24). No run is cut off by the file's start or end. | D | attribute | int | assumed (O4) |
| `wet_days_left` | quantitative | sequential | days | day (rained-out days): days from this day to the end of its spell, counting the day itself (1 = the wet spell ends today). The planner's "how much longer". | D | attribute | int | assumed (O4) |
| `weekend_sat` | quantitative | sequential | date | weekend: the Saturday's date, the key of the weekend table (208 weekends; the weekend belongs to the month of its Saturday, O2). | D | attribute (key) | date string | clear |
| `sat_good`, `sun_good` | categorical | — | — | weekend: `is_good_day` of the Saturday / of the following Sunday (two attributes). | D | attribute | bool | assumed (O1) |
| `sat_rained_out` | categorical | — | — | weekend: `is_rained_out` of the Saturday (61 of 208). | D | attribute | bool | assumed (domain O6) |
| `next_week_good` | categorical | — | — | rained-out weekend day (137): `is_good_day` of the same weekday one week later (date + 7). Present on 136 days: 2015-12-27 has no day a week later and has no value (not false). Good on 49 of 136 (36 %): Saturday 24 of 61, Sunday 25 of 75. Read with `wet_days_left` = 1 (rain over by tomorrow) to choose the fallback (Q3). | D | attribute | bool (missing on 1 day) | assumed (O9, O1, domain O5) |
| `weekend_lost` | categorical | — | — | weekend: neither Saturday nor Sunday is a good day (68 of 208). Domain definition. | D | attribute | bool | assumed (domain O5) |
| `good_share` | quantitative | sequential | share 0–1 | month cell or month (pooled): good weekend days ÷ weekend days. | D | attribute | float | assumed (O3) |
| `lost_weekends` | quantitative | sequential | weekends per month-year | month cell: number of lost weekends in one month of one year (0–5). Over the four years it has two readings, both stated: the **total** per month (Jan 14, 68 of 208 overall) and the **per month-year** value = total ÷ 4 (Jan 3.5; 17 a year). The per month-year reading is the one a budget uses. | D | attribute | float | assumed (O2, domain O5) |
| `sun_good_share` | quantitative | sequential | share 0–1 | month or season: among weekends whose Saturday was rained out, the share whose Sunday is a good day (16 of 61 overall). | D | attribute | float | assumed (O6) |
| `n_items` | quantitative | sequential | count | support: how many days / weekends / spells stand behind an aggregate. Travels with every aggregate above. | D | attribute | int | clear |

## 4. Derived attributes

| Attribute | Formula / procedure | Uses (raw) | Base | Aggregate check | Why (question it serves) |
|---|---|---|---|---|---|
| `year`, `month`, `weekday`, `is_weekend` | Calendar parts of `date`; `is_weekend` = weekday is Saturday or Sunday. | `date` | — (not a count or sum) | — (not an aggregate) | Q1–Q6: grouping and the weekend filter |
| `is_good_day` | `precipitation < 1 and temp_max >= 10 and wind < 6` | `precipitation`, `temp_max`, `wind` | — (flag) | — (not an aggregate) | Q1, Q2, Q5, Q6 |
| `is_rained_out` | `precipitation >= 1` | `precipitation` | — (flag) | — (not an aggregate) | Q3–Q6 |
| `spell_length`, `wet_days_left`, `spell_start` | Scan days in date order; a spell is a maximal run of consecutive rained-out days. `spell_length` = run length; `wet_days_left` = run end date − day + 1; `spell_start` = run's first date. | `date`, `precipitation` (via `is_rained_out`) | per spell (length) and per rained-out day (`wet_days_left`): a count of days, never summed over groups of different size | Mean of `spell_length`, two weightings. **Per spell** (199): mean 2.54, median 2, by month 1.17 (Jul) to 3.50 (Dec); **per rained-out day** (506): mean 4.85, median 3, IQR 2–6, max 15, by month 1.29 (Jul) to 6.65 (Dec). Per-day weighting is length-biased (long spells contribute many days), which is what "the spell my cancelled day belongs to" means. n per month: spells 6–25 (Jul 6, Aug 11, May 14); rained-out days 7–72; weekend rained-out days 2–22 (Jul 2). Spread within is as large as between: median 3 vs max 15 overall, Feb median 3 vs mean 6.62 (one 15-day spell). Ranking by month changes with the weighting (Feb is 2nd per day, 5th per spell; Dec first in both), the ranking by season does not (Dec–Feb 6.26 / Sep–Nov 4.57 / Mar–May 4.15 / Jun–Aug 2.15 per day; same order per spell). For rained-out weekend days (137): spell length mean 4.85, median 3; `wet_days_left` mean 2.94, median 2, equal to 1 on 40 % of them. Pass to `viz-encoding`: show the distribution, not only a mean; show n per month. Weighting is O4. | Q3, Q4 |
| `weekend_sat`, `sat_good`, `sun_good`, `sat_rained_out`, `weekend_lost` | For each Saturday that has a next day in the file (208; the file's first day, a Sunday, is left out of the pairs), take the Saturday and the next day; `weekend_lost = not sat_good and not sun_good`. | `date`, `is_good_day`, `is_rained_out` | — (flags per weekend) | — (not an aggregate) | Q5, Q6 |
| `season` | Map from `month`: 12, 1, 2 → Dec–Feb; 3, 4, 5 → Mar–May; 6, 7, 8 → Jun–Aug; 9, 10, 11 → Sep–Nov. | `month` (via `date`) | — (a grouping, not a count or sum) | Each of the 12 months maps to exactly one season and every day gets one (361 + 368 + 368 + 364 = 1,461 days). Weekends by the Saturday's month: 50 + 53 + 53 + 52 = 208. Rained-out weekend days: Dec–Feb 51, Mar–May 35, Sep–Nov 39, Jun–Aug 12 = 137. Rained-out Saturdays: 23, 16, 6, 16 = 61. The aggregates read by season (`spell_length`, `sun_good_share`, `lost_weekends`) are the ones in their own rows. Seasons have 6–53 cases in the groups the tasks read, so show n beside each. | Q4, Q5, Q6 |
| `next_week_good` | For each day with `is_rained_out` and `is_weekend`, take `is_good_day` at `date` + 7 days (same weekday); no value if `date` + 7 is after 2015-12-31. | `date`, `is_good_day`, `is_rained_out`, `is_weekend` | **share of rained-out weekend days** with a day a week later (n = 136 of 137: 2015-12-27 is left out). Not a share of all weekend days or of spells. | Good on 49 of 136 (36 %). By weekday: Saturday 24 of 61 (39 %), Sunday 25 of 75 (33 %); the missing day is a Sunday (76 rained-out Sundays, 61 Saturdays). By season: Dec–Feb 7 of 50, Mar–May 19 of 35, Jun–Aug 10 of 12, Sep–Nov 13 of 39 (sum 49 of 136). Alternative reading, "next week not rained out" instead of "good": 72 of 136, 53 %. Jun–Aug rests on 12 cases. Pass to `viz-encoding`: show counts beside the shares. Definition is O9. | Q3 |
| `good_share` | Per month (pooled over 2012–2015) and per month × year: count of weekend days with `is_good_day` ÷ count of weekend days in the group. | `is_good_day`, `is_weekend`, `month`, `year` | **share of weekend days.** Months are 28–31 days and hold 8–10 weekend days per month-year (32–38 pooled), so a raw count of good days partly measures how many weekend days the month has. The question ("most good riding days") is ambiguous between the total and the rate: share is used, raw count recorded (O3). | n per month: 32–38 weekend days (pooled), 8–10 per month × year. Spread across the 4 years is as large as the gap between neighbouring middle months: Mar 0.30–0.70, Apr 0.25–0.78, Oct 0.38–0.62, Nov 0.11–0.56, Dec 0.00–0.50, Sep 0.56–1.00; Jul 0.88–1.00 and Jan 0.00–0.22 are stable. Pooled shares: Jul 0.94, Aug 0.87, Jun 0.83, Sep 0.83, May 0.80, Apr 0.58, Oct 0.52, Mar 0.47, Feb 0.28, Nov 0.25, Jan 0.15, Dec 0.11. Raw count vs share: top 3 unchanged as a set (Jun, Jul, Aug), Aug is first by count and Jul by share, Feb/Nov tie by count and differ by share. Other grouping (all 7 days instead of weekend days): top 3 becomes Jul, Aug, Sep; Sep moves from 4th to 3rd, Jun from 3rd to 4th, Feb from 9th to 10th. Threshold variants (temp ≥ 8 or ≥ 12, precipitation < 0.5, wind < 5 or < 7): top 3 always Jul, Aug, Jun; bottom 3 always Dec, Jan and Nov (Feb instead of Nov under wind < 5); the middle (Mar, Apr, Oct) shifts by up to 0.16, and Nov falls from 0.25 to 0.08 at temp ≥ 12. Pass to `viz-encoding`: show the per-year values next to the month summary. | Q1, Q2 |
| `lost_weekends` | Count of weekends with `weekend_lost` per month (by the Saturday's month) per year (the month-year cell). Over the four years: **total** = sum of the four cells; **per month-year** = total ÷ 4. | `weekend_lost`, `weekend_sat` | **per month-year** (a count of weekends in one calendar month). Weekends per month-year are 4 or 5 (16–19 pooled), so the base is almost flat; share of weekends gives the same order. The question asks for the number to budget for, so the count per month-year is used. | n: 4 month-years per month, 16–19 weekends. Four-year **totals**: Jan 14, Dec 14, Feb 10, Nov 10, Mar 9, Oct 4, Apr 3, Aug 2, May 1, Sep 1, Jun 0, Jul 0 (68 of 208). **Per month-year** (total ÷ 4): Jan 3.5, Dec 3.5, Feb 2.5, Nov 2.5, Mar 2.25, Oct 1.0, Apr 0.75, Aug 0.5, May 0.25, Sep 0.25, Jun 0, Jul 0 (17 a year). The doc's totals above and the per month-year values below are the same numbers on two bases; the tasks read per month-year. Spread across years (per month-year, min–max): Dec 1–5, Feb 1–4, Mar 1–3, Nov 1–3, Jan 3–4. Other grouping: assigning a weekend to its Sunday's month (8 of 208 weekends straddle a month end) moves Jan 14→13, Dec 14→15, Oct 4→3, Apr 3→4, so the top rank swaps between Jan and Dec (O2). By season: Dec–Feb 38 of 50 weekends, Mar–May 13 of 53, Sep–Nov 15 of 52, Jun–Aug 2 of 53. | Q6 |
| `sun_good_share` | Among weekends with `sat_rained_out`, the share with `sun_good`; per month and per season. | `sat_rained_out`, `sun_good`, `month` | **share of rained-out Saturdays** (the denominator is "Saturday was cancelled"), not of all weekends | n (rained-out Saturdays) per month: Jan 7, Feb 6, Mar 9, Apr 6, May 1, Jun 3, Jul 0, Aug 3, Sep 1, Oct 8, Nov 7, Dec 10 (61 total). Good Sundays among them: 0, 0, 1, 3, 0, 3, –, 1, 0, 4, 2, 2 (16 total, 26 %). Five months have ≤ 3 cases and July none, so monthly shares are unreadable alone. By season: Dec–Feb 2 of 23 (9 %), Mar–May 4 of 16, Jun–Aug 4 of 6, Sep–Nov 6 of 16: the ranking is stable only if grouped, and Jun–Aug is still 6 cases. Alternative reading, "Sunday not rained out" instead of "Sunday good": 36 % instead of 26 % (O6). Pass to `viz-encoding`: show counts, not only percentages. | Q5 |
| `n_items` | Count of items per group | any | raw (support, not a result) | — (it is the check) | all aggregates |

## 5. Dropped attributes

Kept (4 raw) plus dropped (2) equals all 6 raw attributes.

| Attribute | Attribute type | Reason (one) |
|---|---|---|
| `temp_min` | quantitative | not needed for any question: the good-day rule uses `temp_max` only (Q1–Q6). It can come back if the planner wants a frost rule (O7). |
| `weather` | categorical | contradicts the measurements and drifts over time (I6): 44 `rain` days show 0.0 mm and the label mix changes by year; the metadata calls it "synthesized" and the planner goes by the amount (domain O6). Loses the snow marker (O7). |

## 6. Data issues

| # | Check | Finding (counts) | Handling | Why |
|---|---|---|---|---|
| I1 | Duplicates in the key | None: 1,461 dates, 1,461 distinct, 0 duplicate full rows; no missing dates between 2012-01-01 and 2015-12-31 (`D`). | none needed | `date` is the key. |
| I2 | Implausible or impossible values | None: no negative `precipitation` or `wind`; `temp_max` ≥ `temp_min` on every day; max precipitation 55.9 mm, max `temp_max` 35.6 °C, min `temp_min` −7.1 °C, `wind` 0.4–9.5 all plausible for Seattle in the units of I7. Outliers: heavy-rain days up to 55.9 mm; kept. | keep and show | They are real heavy-rain days, which matter for spells. |
| I3 | Missing values: encoding and count | None under any encoding (empty, `NA`, `null`, `-99`, `-999`, `unknown`: 0 in every attribute). `precipitation` is 0.0 on 838 days (a true zero: `sun`, `fog` and `drizzle` days are all 0.0). Station gaps cannot be seen: the file has no flag for an estimated or missing reading. | keep | Nothing to filter or impute; domain doc agrees ("no empty cells"). |
| I4 | Inconsistent units or number formats | Formats are uniform: ISO dates, decimal point, one decimal place. Unit documentation conflicts for `wind` only: see I7. | keep | |
| I5 | Orphan links / unmatched joins | n.a.: one file, no links. Related edge: the file starts on a Sunday (2012-01-01) with no Saturday before it, so it is in the weekend-day counts (417) but not in the 208 weekend pairs; 8 of the 208 weekends straddle a month end; 11 of the 199 spells straddle a month end. | flag (`is_weekend` stays; the day is left out of the pairs); month of the Saturday for weekends (O2); month of the rained-out day for per-day spell counts (O5) | Keeps Q1 on all 417 weekend days and Q5/Q6 on whole weekends. |
| I6 | Labels vs measurements, and drift over time | `weather` vs `precipitation`: `sun`, `fog`, `drizzle` are always 0.0 mm (640, 101, 53 days); `rain` has 44 days at 0.0 mm and 114 between 0 and 1 mm; `snow` has 3 days under 1 mm; precipitation ≥ 1 mm on 506 days, labelled `rain` 483, `snow` 23. Drift: `drizzle` 31 / 15 / 0 / 7 days in 2012 / 13 / 14 / 15; `fog` 5 / 16 / 28 / 52; `snow` 21 / 3 / 2 / 0; `sun` 118 / 173 / 187 / 162. The `rain`-labelled days at 0.0 mm are all in 2012 (35) and 2013 (9), none after; `drizzle` at 0.0 mm are 2012, 2013 and 2015 only. The metadata says the label is synthesized from several NOAA fields (`scripts/weather.py`: later rules overwrite, priority snow > rain > drizzle > fog > sun), so a change in which NOAA fields were reported would shift it; the shift is not a change in the weather (D, M). Measurements drift mildly: mean `temp_max` 15.3 / 16.1 / 17.0 / 17.4 °C by year; mean precipitation 3.35 / 2.27 / 3.38 / 3.12 mm. | filter (the attribute `weather`, not the days); the measurements are kept; the temperature drift is kept and shown by year | The label can't be compared across years and disagrees with the amount; every question is defined on the measurements (domain O5–O7). |
| I7 | Unit documentation vs script | The datapackage entry says `wind` is "Wind speed in kilometers per hour". The script divides NOAA `AWND` (tenths of m/s) by 10, which gives m/s, and the values (median 3.0, max 9.5) would be near-calm every day in km/h but are typical for Sea-Tac in m/s. Other units agree (mm, °C). | keep, m/s used (O1) | In m/s the wind < 6 threshold is 21.6 km/h (a fresh breeze); read as km/h it would mean near-calm. Threshold test in section 4 (`good_share`): wind < 5 or < 7 leaves the top 3 months unchanged. |
| I8 | Small samples | Four years only: 4 samples per calendar month; 8–10 weekend days per month-year; summer rained-out Saturdays 0–3 per month; July has 6 spells. One 15-day spell (Feb 2014) alone moves February's mean. | keep and show (n always shown beside any aggregate) | A smaller n is the finding of Q2 and Q4, not a defect to remove (domain O11). |

## 7. Decisions

Only what the user's brief and the run's hand-over settle; nothing else was answered in this run.

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | `data.csv` | What data exists? | `data.csv` only: NOAA daily weather, Seattle, 2012–2015; no ride log, no forecast (domain D4) | Q1–Q6 must be answered from weather alone; "cancelled" and "good" are derived from it. |
| D2 | `precipitation`, `date` | What counts for Q1 and Q3? | "which months give the most good riding days" and "when rain cancels a ride, how long does it last" (domain D2, D3) | `is_good_day` and `is_rained_out` flags and the `spell_length` derivation. The definitions' values are domain O5–O7 (assumed). |

## 8. Assumptions

All **assumed**: the best guess is what this doc uses, and each is also in `docs/questions-for-user.md`.

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | `wind` | Is `wind` in m/s (script) or km/h (datapackage)? | m/s: the script's conversion and the plausible range both say so; the good-day threshold stays at 6 m/s | data owner / vega-datasets docs, the club planner for the threshold |
| O2 | `weekend_sat`, `lost_weekends` | Which month does a weekend belong to when it straddles a month end (8 of 208)? | The Saturday's month (swapping to the Sunday's moves Jan 14→13 and Dec 14→15) | user |
| O3 | `good_share` | "Most good riding days": the total count of good weekend days or the share of weekend days in the month? | The share (months hold 8–10 weekend days per month-year); raw count kept as a check | user |
| O4 | `spell_length`, `wet_days_left` | How long does it last: the whole spell's length or the days left from the cancelled day, counted per spell or per cancelled day? | Per cancelled (rained-out) day: total spell length as the headline (domain O7) and days left as the second reading; per-spell means are 2.54 days against 4.85 per cancelled day | user |
| O5 | `spell_length` by month | Which month does a spell belong to when it runs over a month end (11 of 199)? | The month of the rained-out day itself (each day counts in its own month) | user |
| O6 | `sun_good_share` | After a rained-out Saturday, is the Sunday fallback "good" (full definition) or just "not rained out"? | Good, the full definition (26 % of 61 cases; 36 % if only "not rained out") | user |
| O7 | `weather`, `temp_min` | Dropping both: does the planner want a snow/ice marker or a cold-snap rule? | No: both stay out; frost and snow are not part of the good-day rule (snow shows up only as ≥ 1 mm precipitation under 10 °C) | user |
| O8 | dataset type | Is "table of days + derived spells and weekends + month × year cells" the right shape, rather than one table of days only? | Yes: the shape Q1–Q6 read from, built without new data | user |
| O9 | `next_week_good` | Is "next weekend good" the same good-day definition as the calendar (dry, 10 °C or more, calm) or only "not rained out"? Also: the same weekday one week later (date + 7), not the next Saturday or Sunday whichever comes first. | The same good-day definition, same weekday + 7: 49 of 136 (36 %), against 72 of 136 (53 %) for "not rained out" (task O10) | user |
| O10 | `season` | Are meteorological seasons (Dec–Feb, Mar–May, Jun–Aug, Sep–Nov) the right grouping of months for Q4–Q6, with December joining the next January and February? | Yes: the groups hold 50–53 weekends each and keep n above 6 where months fall to 0–3 (task O5) | user |

## Upstream-fit

The check from [visualization-blocks.md](../../../skills/viz-domain/references/visualization-blocks.md#the-upstream-fit-check), one line each, run before the doc was written. Both answers are **assumed**: the domain doc they rest on is itself a draft (domain O1–O15).

| Outer block | Still served? | Evidence |
|---|---|---|
| Domain: the question and its real need | yes (assumed) | Each of Q1–Q6 has the attributes it needs: Q1/Q2 `good_share` by month and month × year (from `date`, `precipitation`, `temp_max`, `wind`); Q3/Q4 `spell_length` and `wet_days_left` for 506 rained-out days; Q5/Q6 the 208 weekends with `sat_rained_out`, `sun_good`, `weekend_lost`. The domain doc's figures match the profile (1,461 rows, 506 rained-out days, 417 weekend days, 44 `rain` days at 0.0 mm, 53 `drizzle` days at 0.0 mm). Q2 and Q4 stay partial in strength (four years; n per summer month ≤ 6 spells), as the domain doc says. One assumption in the domain doc needed correcting: the unit of `wind` is stated as km/h by the metadata but m/s by the script (O1); it does not change the question. |
| Persona: readable in their moment of use | yes (assumed) | Dana reads bar/line charts and a calendar, not statistics: every derived attribute is a count, a share or a number of days she names herself ("good days", "rained-out", "weekends lost", "days left"), with the n beside it. Nothing needs a distribution vocabulary: `spell_length` is heavy-tailed (median 3, max 15) and gets plain forms in the design ("163 of 199 spells last 1–3 days; the longest run 15"). Sam only reads the published rule; no extra data. |

No outer block fails; nothing to re-open with `viz-iterate`.

## 9. Summary

Visualized dataset type: flat table of days (1,461), plus derived tables of spells (199) and weekends (208) and month × year aggregation. 24 attributes kept, 20 of them derived; 2 dropped.

| Group | Count | Attributes |
|---|---|---|
| Categorical | 8 | `is_weekend`, `is_good_day`, `is_rained_out`, `sat_good`, `sun_good`, `sat_rained_out`, `next_week_good`, `weekend_lost` |
| Ordinal | 4 | `year`, `month`, `weekday`, `season` |
| Quantitative | 12 | `date`, `precipitation`, `temp_max`, `wind`, `spell_start`, `spell_length`, `wet_days_left`, `weekend_sat`, `good_share`, `lost_weekends`, `sun_good_share`, `n_items` |
| Ordered: sequential | 13 | `year` and all 12 quantitative attributes |
| Ordered: diverging | 0 | none (`temp_max` is read sequentially, see its Meaning) |
| Ordered: cyclic | 3 | `month`, `weekday`, `season` |
| Derived | 20 | `year`, `month`, `weekday`, `season`, `is_weekend`, `is_good_day`, `is_rained_out`, `spell_start`, `spell_length`, `wet_days_left`, `weekend_sat`, `sat_good`, `sun_good`, `sat_rained_out`, `next_week_good`, `weekend_lost`, `good_share`, `lost_weekends`, `sun_good_share`, `n_items` |
| Dropped | 2 | `temp_min`, `weather` |
| Links | 0 | none |
| Positions | 0 | none |
| Grids | 0 | none |
| Hierarchies | 3 | `date` → `month` → `year`; `date` → `weekday` → `is_weekend`; `month` → `season` |

Issues and handling: no duplicates, no missing values, no impossible values, uniform formats (keep); `weather` label contradicts the measurements and drifts by year (dropped); `wind` unit documentation conflict (m/s used, O1); first-day Sunday and month-straddling weekends and spells (flagged, O2, O5); `next_week_good` has no value on 2015-12-27 (136 of 137, left out of its share); small samples (n always shown). Assumptions: O1–O10, all assumed.
