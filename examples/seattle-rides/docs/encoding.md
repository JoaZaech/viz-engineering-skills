# Visual encoding: Weekend rides in Seattle

Terms are defined in the `viz-encoding` skill's marks-channels.md. Tasks come from `docs/task-abstraction.md`, attribute types from `docs/data-abstraction.md`. Sketches: `encoding-sketches.html` (next to this doc; rendered and looked at, no clipped or overlapping labels left). Cross-view agreements: `docs/shared-encoding.md`. Colours: only in `docs/colors.md`.

| | |
|---|---|
| **Status** | draft: 9 open questions, see docs/questions-for-user.md |
| **Scope** | Static: one still image per task, no tooltips, filtering, zooming, animation or linked views. Encoding phase only (steps 1–7); the idiom phase has not run. |

Written in an unattended run: nobody was available, so every choice is an **assumed** O row except where a doc already settles it (D1). Persona gate: Dana reads bar and line charts, tables and a calendar, not box plots, ECDFs, violins, radial charts or interval charts (domain O14, assumed). Primary tasks are T1, T3 and T5 of the task doc; T2, T4, T6 are not encoded here (listed under Open questions).

## T1: compare and rank all 12 months on `good_share`, then locate the break points between the months worth a full schedule, the in-between and the thin ones, and read each month's level (discover/verify; browse; compare, then identify; targets extremes and trend)

**Dataset type for this task:** multidimensional table (month × year cells, pooled to month); derivation: keep the 417 weekend days, flag `is_good_day` (under 1 mm, 10 °C or more, wind under 6), group by `month` (pooled over 2012–2015) and by `month` × `year`, `good_share` = good days ÷ weekend days, keep `n_items`.

**Counts after derivation:** 12 pooled bars + 48 month × year dots = 60 marks; 12 month levels, 4 year levels, 4 seasons; 4 attributes drawn (`good_share`, `month`, `year`, `n_items`) plus `season` as a bracket. Pooled `good_share` 0.11 (Dec) to 0.94 (Jul), 32–38 weekend days per month, 8–10 per month × year; per-year values 0.00 to 1.00.

### Attributes and channels

| Rank | Attribute | Type | Role | Levels / range | Channel | Reason |
|---|---|---|---|---|---|---|
| 1 | `good_share` | quantitative | value | 0.11–0.94 pooled; 0–1.00 per year | length from a zero baseline (bar), value axis vertical, 0–100 % | The task ranks months and reads each level so rides can be allocated in proportion: aligned length on a common baseline is the most accurate magnitude channel, and a zero baseline keeps "twice as tall = twice the share". |
| 2 | `month` | ordinal, cyclic | key | 12 levels | position on a band scale, Dec → Nov, left → right (shared contract) | A key separates the space into one region per level; the order is the key's own cycle, rotated to start in December so the winter block is not cut. |
| 3 | `year` | ordinal | key (spread) | 4 levels | position inside the month's band, left → right 2012 → 2015 (a dot per year) | The card asks for the per-year values beside the month summary; position keeps them on the same scale as the bar. The year is not named by colour (4 more hues would break the hue budget). |
| 4 | `n_items` | quantitative | support | 32–38 per month | printed text `n 35` under the month label | The base the share rests on; text, because every month is far above the thin-evidence line and size or hue would add a false magnitude. |
| 5 | `season` | ordinal, cyclic | grouping of `month` | 4 levels | bracket and label under its three months | Lets the break between winter, spring/autumn and summer be read; the shared contract. |
| – | `is_good_day` thresholds, `weekday`, `temp_max`, `wind`, `precipitation` | | | | left out | They are folded into `good_share`; showing them would answer a different question. |
| – | `lost_weekends` | quantitative | value | 0–5 | left out | T6, not primary; the same month axis serves it later. |

**Mark(s):** one mark = one aggregate (a month's pooled share), type area (a bar, a line mark in the atlas's terms); one dot = one aggregate too (the share of one month in one year), type point. **Aggregate-integrity check:** pooled over `year` (four repeats of the same calendar) and over `weekday` (Saturday and Sunday), unit = weekend days of a calendar month (bin = the month of the date; no weekends straddle here because the unit is the day). The pooled direction survives its subgroups: each single year's 12 shares correlate with the pooled ones at ρ = 0.92 (2012), 0.82 (2013), 0.84 (2014), 0.88 (2015), January is in each year's bottom four (December in three of the four), and July is in each year's top three. The four months whose yearly range crosses a break line are Apr, May, Jun, Sep (70 %) and Dec, Feb, Mar, Apr, Oct, Nov (40 %): the dots show this and the bar alone would hide it.

**Arrangement:** 1 key (`month`) → a list: one column per month, separated along x, aligned on the zero baseline, ordered by the key's own rotated cycle; the second key (`year`) sits in four slots inside each column · **orientation:** rectilinear. The key is cyclic but the task compares magnitudes across it, so the radial form is not used; the wrap is handled by starting the axis in December, so the cycle's seam falls between Nov and Dec at the plot's edge, not inside the winter block.

**Encoding:** bar (aggregate); `good_share`→length from zero; `month`→x position, Dec → Nov; `year`→dot position in the band (point mark); `n_items`→text; `season`→bracket.

**Atlas match:** match with an added layer: **Column chart over time** (change-over-time family: an ordinal key of discrete periods + one total per period, length on an aligned zero baseline), plus a strip of one dot per year on the same axis and scale (the combination rule: two layers that share an axis and a scale). Scale and Breaks when, against the counts: "a few dozen periods before columns become hairlines" → 12 columns; "y-axis not at zero" → baseline is 0; "usually best with one series at a time" → one series, the dots are its spread; the D3 gotcha ("a band scale built from the data's own periods closes the gap of a missing period") → all 12 months are present, the domain is the fixed list. The entry's note that the key's own order matters is why the default is the rotated calendar order, not a sort.

**Reference marks and layout:** two dashed break lines at 70 % and 40 %, drawn in the two widest gaps between neighbouring months when the 12 values are sorted (0.80 → 0.58 and 0.47 → 0.28), purpose: separate the full-schedule, in-between and thin groups the task asks for (assumed, O1); a percent label row above the bars (so labels never meet the dots); the `n` row; season brackets; year dots offset by 3.5 px steps (a layout device, no data).

**Effectiveness checklist:**
1. Rank: the most important attribute (share) is on length on a common baseline, the top of the ranking for magnitudes; the second (month) on position.
2. Accuracy: values compared precisely sit on aligned length from one baseline; the labels print every value anyway.
3. Discriminability: 12 columns, 4 dots each, one hue; no channel is stretched past its bins.
4. Separability: length and hue on the bar are one series and one hue; the dots use position only. No integral pair.
5. Popout: nothing is highlighted by default; the extremes are found by the percent label row and the bar heights (the idiom phase adds selection).
6. Grouping: the season brackets and the three neighbouring months agree; the dots sit inside their bar (proximity), so they group with it.
7. Rules of thumb: planar 2D; zero baseline; one quantitative scale per axis; data-ink: light grid, direct labels, no legend needed (a one-line key above the plot).

### Alternatives

Widening: target extremes and trend → ranking, comparison, change-over-time; data 1 key + 1 quantitative → comparison, ranking; 2 keys (month × year) + 1 quantitative → multivariate (heatmap), tables-values (heat table); by encoding: rows whose main value sits on position (dot) or luminance (cell) instead of length.

| Chart considered | Family | Kept? | Reason (Data, Breaks when, Instead against this task and these counts) |
|---|---|---|---|
| Column chart over time | change-over-time | kept (A) | see the match above |
| Ordered dot plot | ranking | kept (B) | 12 levels, sorted; position on a common scale; Breaks when "levels unsorted" does not hold; its rank reading is stronger, its calendar shape is lost |
| Heat table | tables-values | kept (C) | 12 × 4 cells + pooled column; Breaks when "one outlier takes the whole range": none (shares 0–1); luminance is the 7th-ranked channel, so levels are read from the printed numbers |
| Ordered bar (sorted column) | ranking | dropped as an alternative | Same mark and channel as A with the regions sorted; its Breaks-when says sorting destroys the order readers expect for months. Kept as the re-sort idiom for the idiom phase |
| Lollipop | ranking / comparison | dropped | A dot plot with a stem; no new reading |
| Line chart | change-over-time | dropped | Connects December to January only across the axis edge, reads tilt not level, and 12 discrete months are not a continuous series |
| Cycle plot | change-over-time | dropped | Persona gate: seasonal-subseries panels assume training; the dots already show the yearly spread |
| Radial bar, nightingale rose, radial line | comparison / change-over-time | dropped | Orientation rule: the task compares magnitudes across a cyclic key, and the wrap does not matter, so rectilinear |
| Box plot, violin, bar with error bars | distribution / uncertainty | dropped | Persona gate (statistics vocabulary); 4 values per month, far below the sample sizes the entries ask for |
| Small-multiple lines (a panel per year) | change-over-time | dropped | That is T2 (trust in the ranking), not primary; the dots carry the spread in the T1 view |
| Calendar heatmap | change-over-time | dropped | Daily grain (417 weekend days), luminance for levels, no ranking reading |

| # | Design | Atlas family | Mark | Channel of the top attribute | Other channels | Shows well | Shows badly |
|---|---|---|---|---|---|---|---|
| A | Column chart in calendar order (Dec → Nov) with year dots | change-over-time | aggregate bar + point per year | length from zero | month→x, year→dot slot, n→text, season→bracket | the season's hill, each level, the yearly spread | rank of near-tied months (Jun 83.3 %, Sep 82.9 %, Aug 86.5 %) is not read directly |
| B | Ordered dot plot sorted by share, with a lowest-to-highest-year bar | ranking | point + range line | position on a common scale | row order = rank, n→text | rank and the gaps between neighbours (0.80 → 0.58 is the widest) | the calendar shape: the months of one season are scattered through the list (Mar and Oct sit side by side, as do Jun and Sep) |
| C | Heat table, month × year + pooled column | tables-values | area (cell) | colour luminance | month→row, year→column, value printed | every year's value, exactly | levels and ranks are read from numbers, not from the marks |

**Real-value sample** (the whole set: 12 pooled shares and the 48 cells behind them; weekend days only; months in the shared order):

| Month | n weekend days | Pooled `good_share` | 2012 | 2013 | 2014 | 2015 |
|---|---|---|---|---|---|---|
| Dec | 35 | 0.11 | 0.00 | 0.00 | 0.50 | 0.00 |
| Jan | 34 | 0.15 | 0.22 | 0.00 | 0.12 | 0.22 |
| Feb | 32 | 0.28 | 0.25 | 0.25 | 0.00 | 0.62 |
| Mar | 38 | 0.47 | 0.33 | 0.70 | 0.30 | 0.56 |
| Apr | 33 | 0.58 | 0.78 | 0.25 | 0.50 | 0.75 |
| May | 35 | 0.80 | 0.88 | 0.62 | 0.67 | 1.00 |
| Jun | 36 | 0.83 | 0.67 | 0.80 | 0.89 | 1.00 |
| Jul | 33 | 0.94 | 0.89 | 1.00 | 1.00 | 0.88 |
| Aug | 37 | 0.86 | 1.00 | 0.89 | 0.80 | 0.80 |
| Sep | 35 | 0.83 | 1.00 | 0.56 | 1.00 | 0.75 |
| Oct | 33 | 0.52 | 0.38 | 0.62 | 0.50 | 0.56 |
| Nov | 36 | 0.25 | 0.12 | 0.56 | 0.20 | 0.11 |

### Decision

**Chosen:** A (assumed, O3). The planner fills a season calendar and decides how many rides each month gets, so she needs the level of every month in proportion (length from zero) and the seasonal shape in the order she plans in; the break lines and the dots add where the groups split and which months are not safe. B ranks better and C shows each year, but neither shows level and shape together the way a zero-based column does.

**Weakness:** the rank among near-tied months is not read from the picture (which is fourth, Jun or Sep?) and the break lines are drawn in the gaps by assumption. The ranked order (B's row order) is the re-sort idiom the idiom phase should add, and the dots do not say which year is which (a selection or hover idiom).

## T3: summarize the distribution of `wet_days_left` over the rained-out weekend days (T3b), then compare the share "over by tomorrow" with the share "next week, same weekday, good" (T3c) (discover; lookup; summarize, then compare; targets distribution and a conditional share)

**Dataset type for this task:** table of items (one row per cancelled weekend day, 137), derived from the table of days; derivation: flag `is_rained_out` (1 mm or more), find runs of consecutive rained-out days over all seven weekdays, give each rained-out day `wet_days_left` (days to the end of its run, counting itself), keep the weekend days, look up `is_good_day` at date + 7 for `next_week_good` (no value on 2015-12-27), count the days per value of `wet_days_left`.

**Counts after derivation:** 137 items; `wet_days_left` takes 12 distinct values in 1–13 (none at 11) and is binned to 7 columns (1, 2, 3, 4, 5, 6, 7+; bin width 1 day, 7+ is 7 to 13); 7 + 2 = 9 bars; 4 attributes drawn (`wet_days_left`, the count, `next_week_good` as a share, n). The 137 days come from 92 separate wet spells (a Saturday and its Sunday often share one).

### Attributes and channels

| Rank | Attribute | Type | Role | Levels / range | Channel | Reason |
|---|---|---|---|---|---|---|
| 1 | `wet_days_left` | quantitative (integer, ordered) | key after binning | 1–13, 7 bins | position along an ordered key axis, left → right ascending | The target is its distribution; an ordered attribute keeps its order, and the columns sit on one aligned baseline so the shape (steep, long tail) is read. |
| 2 | count of cancelled days (`n_items` per bin) | quantitative | value | 0–55 | length from a zero baseline | The value of each bin; aligned length. |
| 3 | `next_week_good` | categorical | value (as a share of the days) | 49 of 136 good | a second bar, length on a 0–100 % scale | T3c compares two shares; both are shares of cancelled days, so both go on the shared 0–100 % scale and sit side by side. |
| 3 | `wet_days_left` = 1 share | quantitative | value | 55 of 137 | the first bar of the same panel | as above |
| 4 | `n_items` | quantitative | support | 137, 136 | printed text `55 of 137` under the bar | the two shares have different bases (137 and 136) |
| – | `spell_length` | quantitative | value | 1–15 | left out | The task doc reads `wet_days_left` first and `spell_length` second (task O4); the second reading is the same encoding with another key, an idiom-phase switch. |
| – | `weekday`, `season`, `month` | | | | left out | Q4 splits by season; the pooled view stays one distribution. |

**Mark(s):** one mark = one aggregate (the count of cancelled days with that many days left), type area (a bar); the second panel: one aggregate (a share of the cancelled days), also a bar. **Aggregate-integrity check:** pooled over year, season and weekday; unit = one cancelled weekend day, bin width 1 day, last bin open (7 to 13). The direction survives: "over by tomorrow" is 31 %, 44 %, 53 %, 33 % of the days in 2012–2015 and 36 % of Saturdays, 43 % of Sundays; by season 33 %, 34 %, 44 %, 75 % (Dec–Feb, Mar–May, Sep–Nov, Jun–Aug with 12 days), so the pooled 40 % hides that summer is shorter (that is Q4 and T4, not this view). "Next week good" is 33 %, 41 %, 31 %, 41 % by year. Weighting is per cancelled day, as the task doc defines it (4.85 days of spell against 2.54 per spell). The 137 days are not independent (92 spells); every count is a count of days.

**Arrangement:** 1 key (`wet_days_left`, binned) → a list: one column per bin, separated along x, aligned on the baseline, ordered by the key itself; the second panel has the 2-level key (which share) → two bars · **orientation:** rectilinear.

**Encoding:** bar (aggregate); `wet_days_left`→x position (ordered, 1 → 7+); count→length from zero; panel 2: share→length on 0–100 %; hue by status (Rained out, Good) per colors.md; n→text.

**Atlas match:** two matches. T3b: **Histogram** (distribution family: one quantitative attribute, a few dozen items upward → 137 items; one bar per bin, length = count), drawn as separated columns because the values are whole days. T3c: **Bar chart** (comparison family: 1 categorical key + 1 quantitative value, 2 levels). Scale and Breaks when, against the counts: histogram "bin width wrong" → the natural unit is 1 day, the only merged bin is 7+ (13 days over 7 values, which the label says); "unequal bin widths make length stop meaning count" → the length is a count of days in every column, and the open last bin is labelled; "overlaying 3–4 groups" → one group. Bar chart "axis not zero" → zero; "each level holds several observations" → each bar is a share with its `k of n` printed.

**Reference marks and layout:** a row under the columns printing the cumulative share ("rain is over within this many days": 40 %, 64 %, 74 %, 77 %, 85 %, 91 %, 100 %), purpose: the "90 % within six days" reading of the task without an ECDF (the exact value is 124 of 137 = 90.5 %, printed as 91 %); count labels on the columns; two panels with their own labelled axes (count from 0, share from 0–100 %), never a dual axis in one panel.

**Effectiveness checklist:**
1. Rank: days left (the attribute the target is about) on position, count on length; shares on length.
2. Accuracy: aligned length on one baseline per panel, values printed.
3. Discriminability: 7 columns and 2 bars; one hue per panel.
4. Separability: position and hue only.
5. Popout: nothing highlighted by default; the first column is the tallest and the leading label.
6. Grouping: the shares sit in their own panel, so they are not read as bins of days.
7. Rules of thumb: planar 2D; zero baselines; one scale per axis; direct labels.

### Alternatives

Widening: target distribution + a conditional share → distribution, comparison, composition; data 1 quantitative over many items → distribution; 1 key + count → comparison; 2 keys (bin × outcome) + count → composition, tables-values; by encoding: rows with the value on a different channel (stack position, in-cell length, dot count).

| Chart considered | Family | Kept? | Reason |
|---|---|---|---|
| Histogram (+ bar chart for the shares) | distribution, comparison | kept (A) | see the match |
| Stacked bar chart (a column per bin split into next-week good or not) | composition | kept (B) | Data: 2 keys (bin, outcome) + count; its Breaks-when "upper segments compared across bars on unaligned lengths" is why the good segment is on the baseline and the rest on top |
| Table with in-cell bars | tables-values | kept (C) | A flat table of 7 rows × 4 columns; Breaks-when "bars in different columns compared although each has its own scale": each column has its own labelled scale and is not compared across |
| Density plot | distribution | dropped | smoothing a count of whole days between 1 and 13 invents values; 137 items is small; the bandwidth is a free parameter |
| Cumulative distribution (ECDF) | distribution | dropped | Persona gate: untrained readers find it unfamiliar; the one thing it gives (a share within k days) is printed as a number row |
| Box plot, violin, raincloud | distribution | dropped | Persona gate; skew (median 2, max 13) and one bin holding 40 % of the days are exactly what a box hides |
| Strip plot, beeswarm | distribution | dropped | 55 identical values on one spot: a pure stack, no better than a column |
| 100 % stacked bar | composition | dropped | shows the good share per bin and hides the counts the distribution needs |
| Waffle or pictogram (one square per day) | composition, comparison | dropped | Breaks when counts are large: 55 squares in one row; 137 in all |
| Pie or donut for 40 % and 36 % | composition | dropped | two angles compare worse than two aligned bars |
| KPI cards (two big numbers) | tables-values | dropped | states the numbers and does not let the eye compare them |

| # | Design | Atlas family | Mark | Channel of the top attribute | Other channels | Shows well | Shows badly |
|---|---|---|---|---|---|---|---|
| A | Column histogram + a two-bar share chart | distribution + comparison | aggregate bar | position on an ordered axis, count as length | share→length, status→hue, n→text | the whole spread and tail; the two shares on one scale | whether the two events are related; the 7+ bin spans 7 values |
| B | Stacked histogram: next week good, not good, no day a week later | composition | aggregate bar, stacked | position on an ordered axis, count as length | outcome→hue, count→length | whether rain ending soon makes next week better (42 % good when 1 day left, 32 % otherwise) | the two shares to compare (40 % and 36 %) are not on one scale: the 36 % is a sum of baseline segments |
| C | Table with in-cell bars | tables-values | text + bar in a cell | row order, count as in-cell length | % columns, cumulative column, `k of n` | exact figures to quote in the rule | the shape of the distribution (digits and short bars) |

**Real-value sample** (the whole set: 137 cancelled weekend days in 7 bins):

| Days left | Cancelled days | Share of 137 | Rain over within | Next week good (of those with a value) |
|---|---|---|---|---|
| 1 | 55 | 40 % | 40 % | 23 of 55 |
| 2 | 33 | 24 % | 64 % | 12 of 32 (one day has no value) |
| 3 | 13 | 9 % | 74 % | 5 of 13 |
| 4 | 5 | 4 % | 77 % | 2 of 5 |
| 5 | 11 | 8 % | 85 % | 5 of 11 |
| 6 | 7 | 5 % | 91 % | 1 of 7 |
| 7+ (7 to 13) | 13 | 9 % | 100 % | 1 of 13 |
| All | 137 | | | 49 of 136 (36 %) |

### Decision

**Chosen:** A (assumed, O5). The rule asks "how long" first, which is a distribution with a long tail: aligned columns show that 40 % of the cancelled days end the next day, three quarters within three days, and a few run to 13. The second question, whether to offer next weekend, is a comparison of two shares, and two bars on one 0–100 % scale answer it (40 % over by tomorrow, 36 % next week good): the rain ending is no promise that next week is good.

**Weakness:** it does not show whether the two are related (among the 55 days with one day left, 42 % have a good next week; among the other 81, 32 %), and the two shares have different bases (137 and 136). B covers the relation; C is the table to quote from; the idiom phase should decide whether B is a toggle or a second view.

## T5: identify the share of good Sundays after a rained-out Saturday, then compare it across the four seasons, with the case count (discover/verify; lookup; identify, then compare; target a conditional share per group)

**Dataset type for this task:** table of items (one row per weekend whose Saturday was rained out, 61), derived from the table of days; derivation: pair each Saturday with the next day, keep the 61 with `sat_rained_out`, `season` of the Saturday's month, `sun_good` of the Sunday, group by `season`: good Sundays and cases.

**Counts after derivation:** 61 items; 4 season levels; 4 bars + 1 reference line; 3 attributes drawn (`sun_good_share`, `season`, `n_items`). Cases per season 23, 16, 6, 16; good Sundays 2, 4, 4, 6; overall 16 of 61 (26 %).

### Attributes and channels

| Rank | Attribute | Type | Role | Levels / range | Channel | Reason |
|---|---|---|---|---|---|---|
| 1 | `sun_good_share` | quantitative | value | 0.09–0.67 by season; 0.26 overall | length from a zero baseline, 0–100 % | The task identifies and compares shares across groups: aligned length on a common baseline, on the shared share scale. |
| 2 | `season` | ordinal, cyclic | key | 4 levels | position on a band scale, Dec–Feb → Sep–Nov (shared contract) | One region per season, in the season's own cycle, aligned. |
| 3 | `n_items` | quantitative | support | 6–23 | printed text `2 of 23`; fewer than 10 → hatched fill and dashed outline plus the note "only 6 cases" | The domain doc says the claim rests on counts; the Jun–Aug share rests on 6 cases. Text plus a categorical flag, not a magnitude channel. |
| – | `month` | ordinal | key | 12 levels, 0–10 cases each (July 0) | left out | The task moved from months to seasons because five months have 3 or fewer cases. |
| – | `sun_good` | categorical | item | 16 true of 61 | folded into the share and the `k of n` | The item level is not drawn in A (it is in B). |

**Mark(s):** one mark = one aggregate (a season's share of good Sundays), type area (a bar); plus one reference line for the overall share. **Aggregate-integrity check:** pooled over year and month within a season; the base is the rained-out Saturdays, not all weekends; unit = a weekend by its Saturday's season. The direction survives its subgroups loosely: Dec–Feb is the lowest or tied lowest in every year (0 of 7, 0 of 3, 2 of 8, 0 of 5), but with 3 to 8 cases a year, and 2014 supplies 8 of the 16 good Sundays (overall share by year 13 %, 33 %, 38 %, 15 %), so the three higher seasons are a weaker finding than the winter one. The strict "good" reading gives 26 %; "Sunday not rained out" would give 36 % (data O6).

**Arrangement:** 1 key (`season`) → a list: one column per season, aligned on the baseline, in the shared order · **orientation:** rectilinear (the key is cyclic, but the task compares magnitudes and the four seasons are drawn once, not around a circle).

**Encoding:** bar (aggregate); `sun_good_share`→length from zero; `season`→x position; `n_items`→text (+ a flag); the overall share→a dashed reference line.

**Atlas match:** match with a reference layer: **Bar chart** (comparison family; 1 categorical key + 1 quantitative value, 4 levels), plus a reference line on the same scale (bars with a target tick). Scale and Breaks when, against the counts: "axis not at zero" → zero baseline; "levels in alphabetical or file order" → the seasons' own order; "each level holds several observations (one bar hides group sizes)" → **this holds** (n is 6 to 23), and is answered by printing `k of n` under every bar and flagging the thin one; the Instead line names the dot plot (C), kept as an alternative, and the unit chart (B) is the design that shows n most directly.

**Reference marks and layout:** the dashed overall-share line at 26 % labelled "all seasons 26 % (16 of 61)", purpose: the one number the first query asks for and the bar to compare each season against; a hatch and a dashed outline on any bar with fewer than 10 cases.

**Effectiveness checklist:**
1. Rank: share on aligned length; season on position.
2. Accuracy: four bars on one baseline, values printed.
3. Discriminability: 4 bars, one hue, one flag.
4. Separability: length and pattern are on one mark but carry different attributes (share, thin or not); pattern does not change length, so they do not interfere.
5. Popout: the hatched bar stands out as the odd one, which is the intent (thin evidence).
6. Grouping: each `k of n` sits under its bar.
7. Rules of thumb: planar 2D; zero baseline; one scale; the reference line is not a second axis.

### Alternatives

Widening: target a conditional share → comparison, composition, uncertainty; data 1 key + 1 quantitative → comparison, ranking; counts of a binary outcome → composition (unit chart); by encoding: rows with the value on position (dot), a count of marks (unit), or length (bar).

| Chart considered | Family | Kept? | Reason |
|---|---|---|---|
| Bar chart + reference line | comparison | kept (A) | see the match |
| Waffle chart / unit chart (one square per Saturday) | composition | kept (B) | 61 squares is far below the point where the cells cannot be counted; its Breaks-when "shares compared across wholes of different size" applies and is why it is not chosen |
| Dot plot with dot area = n | comparison | kept (C) | 4 rows; position on a common scale; Breaks when "points coincide": no; "n on size" is the least accurate channel but only a support attribute |
| 100 % stacked bar | composition | dropped | the same reading as A with the remainder drawn; n invisible |
| Marimekko (width = n) | composition | dropped | Persona gate: variable-width columns are unfamiliar; segments compared as areas |
| Pie or donut per season | composition | dropped | four angles compared; the share is hard to read |
| Error bars, forest plot, quantile dot plot | uncertainty | dropped | Persona gate: interval vocabulary; the counts and the unit chart answer "how sure" in her words |
| Ordered bar, lollipop | ranking / comparison | dropped | the season key has its own order, which sorting would destroy; a lollipop adds nothing to C |
| Table | tables-values | dropped | 4 numbers; no pattern to find that the bars' text does not already give |

| # | Design | Atlas family | Mark | Channel of the top attribute | Other channels | Shows well | Shows badly |
|---|---|---|---|---|---|---|---|
| A | Bar chart of the share, with `k of n`, a thin-evidence flag and the overall line | comparison | aggregate bar | length from zero | season→x, n→text + flag | comparing the four shares against the overall | n is only text: a 67 % bar looks as solid as a 9 % bar |
| B | Unit chart, one square per rained-out Saturday, good Sundays filled from the bottom | composition (waffle chart) | one square per item | count of filled squares in an aligned stack | season→column, n→stack height | how few cases stand behind a share | comparing shares across stacks of different height |
| C | Dot plot with dot area = number of cases | comparison | aggregate point | position on a common scale | season→row, n→dot area and text | shares as aligned positions with n visible | area is the least accurate channel and big dots look "high" |

A and B are close in effectiveness: B shows n and the winter claim ("2 filled squares of 23") most directly, A compares the shares more accurately. That is a finding, recorded as O7.

**Real-value sample** (the whole set: 61 rained-out Saturdays in 4 seasons):

| Season | Rained-out Saturdays (n) | Good Sundays | Share | "Sunday not rained out" (alternative reading) |
|---|---|---|---|---|
| Dec–Feb | 23 | 2 | 9 % | 6 of 23 |
| Mar–May | 16 | 4 | 25 % | 5 of 16 |
| Jun–Aug | 6 | 4 | 67 % | 4 of 6 |
| Sep–Nov | 16 | 6 | 38 % | 7 of 16 |
| All | 61 | 16 | 26 % | 22 of 61 |

### Decision

**Chosen:** A (assumed, O7). The promise "we ride Sunday instead" is a share per season, and four aligned bars on the same 0–100 % scale as the month view compare them against the overall 26 % at a glance; printing `k of n` and flagging the six-case bar keeps the count in view. It answers the one thing the planner needs: the promise is clearly poor in Dec–Feb (2 of 23) and unsafe to judge in Jun–Aug (6 cases).

**Weakness:** the count is text, not shape, so a reader can still take the 67 % bar at face value; the unit chart (B) is the view that shows how few cases there are and should be the second view or the detail layer the idiom phase adds.

## Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | T1, T3 | Which tasks must be encoded whatever else is chosen? | The user's own questions Q1 and Q3 (domain D2, D3; task D1) | T1 and T3 are encoded, with their primary status taken from the task doc; T5 is the third primary task there (assumed, task O1). |

## Open questions

All **assumed**: the best guess is what this doc uses, and each is also in `docs/questions-for-user.md` (the cross-view agreements are `docs/shared-encoding.md` O1–O3).

| # | About | Question | Best guess used |
|---|---|---|---|
| O1 | T1 | Are 70 % and 40 % the lines where you would split "full schedule", "maybe" and "thin"? | Yes: drawn in the two widest gaps between the sorted months (0.80 → 0.58 and 0.47 → 0.28); the planner moves them |
| O2 | T1 | Do the four yearly dots beside each bar (without naming the year) give you enough of the "same every year?" check, or should the year be named? | Enough for now: position within the month, left to right 2012 → 2015; naming the year is a selection idiom |
| O3 | T1 | Do you want months in calendar order starting in December, with the ranking as a switch, or ranked from the start? | Calendar order from December: it is how the calendar is filled; the ranked order (design B) is an idiom to add |
| O4 | T3 | Are the bins 1, 2, 3, 4, 5, 6 and "7 or more days" the right grouping, with "rain over within k days" printed under? | Yes: single days where the count is large, one open bin where the counts are 1–4 each |
| O5 | T3 | Is the pair of "histogram + two shares" what you want, or the stacked version showing next week's outcome inside each column? | The pair (A): the rule has two separate questions; the stacked version (B) is the second view |
| O6 | T5 | Is "fewer than 10 cases" the line where a share counts as thin evidence? | Yes: it flags only Jun–Aug (6); the next smallest group is 16 |
| O7 | T5 | Bars of the share with the case count in text (A), or a square per Saturday (B), as the main view? | A, with B as the detail; the two are close |
| O8 | colours | Is Good = green, Rained out = blue, Not good = grey the colour meaning you would use? | Yes (`docs/colors.md`) |
| O9 | colours | Should seasons get their own colours if a later view tints by season? | Reserved (indigo, pink, gold, brown), unused in the chosen designs |

**Not encoded here (not primary in the task doc):** T2 (trust in the month ranking; its spread is carried by T1's year dots), T4 (wet spells by season), T6 (lost weekends per month, reusable on the T1 month axis), TC (presenting the rule to members). The idiom phase (steps 8–13) has not run: re-sorting the months, selecting a season, the T3 split and the T5 detail are deferred to it.

## Upstream-fit

The check from [visualization-blocks.md](../../../skills/viz-domain/references/visualization-blocks.md#the-upstream-fit-check), one line each, run before the doc was written. All answers are **assumed**: the domain, data and task docs they rest on are drafts.

| Outer block | Still served? | Evidence |
|---|---|---|
| Domain: the question and its real need | yes (assumed) | T1 answers Q1 and its real need (a calendar with a number of rides per month and a drop line): all 12 levels are drawn with the break lines in the gaps, not only the top three. T3 answers Q3's need (the fallback in the rule): the days still to come, and the two shares "over by tomorrow" 40 % and "next week good" 36 %, so "ride next weekend" does not look safer than it is. T5 answers Q5 per season (the task's change from months), with the counts. None drifted to a neighbouring question. |
| Persona: readable in their moment of use | yes (assumed) | Dana reads columns, a table and dots on a scale; no box plot, ECDF, violin, radial or interval chart is chosen (each was dropped by the persona gate). The labels use her words (good weekend days, rain over by tomorrow, next week good, `2 of 23`). One departure from the calendar she knows: the month axis starts in December (shared-encoding O1). Sam only needs the published numbers, which are printed on the marks. |
| Task: the primary task, right action on the right target | yes (assumed) | T1 compare and rank, extremes and trend: every month on one aligned baseline, in cycle order, with the labelled levels. T3 summarize a distribution, then compare two shares: columns of counts, two aligned bars. T5 identify then compare a conditional share: one overall line, four bars with `k of n`. |
| Data: attribute types, real counts, aggregate integrity | yes (assumed) | Every count printed in the sketches was read from `data.csv` and matches the card and the task doc: 12 pooled shares with 32–38 weekend days; 137 rained-out weekend days (55 with one day left, 124 within 6 days, shown as 91 %: 124/137 = 90.5 %, the task doc rounds it to 90 %); `next_week_good` 49 of 136; 61 rained-out Saturdays, 16 good Sundays, by season 2/23, 4/16, 4/6, 6/16. Aggregate checks run for each mark (pooled direction by year for T1 and T3, by year and season for T5; non-independence of the 137 days; 2014's 8 of 16 good Sundays). `season` and `next_week_good` are on the data card. |

No outer block fails; no outer block has to change. Two notes for the owners of those blocks, not failures: the task doc's "90 %" within six days is 90.5 % and displays as 91 %; and the T5 summer finding rests on 6 cases, as the task doc already says.

**Deferred:** interaction (re-sort, selection by season, hover on the year dots, the T3 split toggle, the T5 square detail, the `spell_length` reading), the cold-read check by a fresh reader (only a self-read was possible here), and the encodings of T2, T4, T6 and TC.
