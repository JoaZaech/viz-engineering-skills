# Visual encoding: Seattle Weekend Riders — season planning

Terms are defined in the `viz-encoding` skill's marks-channels.md. Tasks come from `docs/task-abstraction.md`, attribute types from `docs/data-abstraction.md`. Sketches: [encoding-sketches.html](encoding-sketches.html) (next to this doc). Shared encodings across Q1 and Q2: [shared-encoding.md](shared-encoding.md). Colours: [colors.md](colors.md).

| | |
|---|---|
| **Date** | 2026-12-17 |
| **Status** | draft: 4 open questions, see docs/questions-for-user.md |
| **Scope** | Static: one still image per task, no tooltips, filtering, zooming, animation or linked views |

## T1: compare + extremes (the top months) and their spread across years + `good_days` per `month`, over `year`

**Dataset type for this task:** multidimensional table (`month` × `year`); derivation: count `good` per (`year`, `month`) → 48 cells.

### Attributes and channels

| Rank | Attribute | Type | Levels / range | Channel | Reason |
|---|---|---|---|---|---|
| 1 | `good_days` | quantitative | 0 – 31 days | position on a common scale (y), from 0 | the target is which months have the most; the most effective magnitude channel |
| 2 | `month` | ordinal (cyclic) | 12 levels | position on x, Jan → Dec (shared contract) | ordered key; calendar order is how Priya plans, and the seasonal hump reads left to right; no wrap needed because Dec and Jan are both near zero |
| 3 | `year` | ordinal | 4 levels | one point per year within the month (spatial region), no hue | the spread is the point, not which year is which; 4 hues would add a legend and a second task |
| – | `temp_max`, `precipitation` | quantitative | — | left out | already folded into `good`; drawing them would answer a different question |

**Mark(s):** one mark = one aggregate (good days in one month of one year); type point. Per month, a line mark for the range across the four years and a tick for the four-year mean.

**Encoding:** point per (month, year); `good_days`→position y (common); `month`→position x (band); `year`→point within band (no channel of its own); range→line length; mean→tick position.

**Atlas match:** combination: **Dot plot** (comparison) + **Dumbbell / range plot** (comparison) on the shared y-axis. Breaks when, checked against the real values: "points in a row coincide and overplot" → holds for 8 of 48 points (e.g. April 2014 and 2015 both 17, December 2012/2013/2015 all 0): handled by a small horizontal offset per year (layout device). "Readers need the part-to-whole sense a bar from zero gives" → partly: "22 of ~30 days" matters to Priya, so the y-axis starts at 0 and runs to 31. Dumbbell's "more than two or three points per row turns it into a dot plot" → yes, 4 points; read as a dot plot with its range drawn.

**Reference marks and layout:** mean tick per month (the typical month); thin range line min–max (how far the worst year falls); horizontal offset per year to separate ties; a light band behind Apr–Sep is **not** added (it would pre-empt the choice the chart is for).

**Effectiveness checklist:** accuracy — the compared value is on aligned position ✔; discriminability — 32 y-levels on one scale, fine ✔; separability — x and y are separable ✔; pop-out — no highlight needed in the static view ✔; grouping — points of one month share a band (proximity) and the range line (connection) ✔.

### Alternatives

Widening: target extremes → ranking, comparison; distribution (spread across years) → distribution, uncertainty; data 2 keys + 1 quantitative → multivariate (heatmap), comparison; time key + quantitative → change-over-time.

| Chart considered | Family | Kept? | Reason (Data, Breaks when, Instead against this task and these counts) |
|---|---|---|---|
| Dot plot + range (A) | comparison | kept | the derived encoding; ties handled by offset |
| Bar chart of the mean, year points on top (B) | comparison + distribution | kept | zero-based length gives "how much of the month"; bars alone break ("one bar per mean hides spread"), the year points cover it |
| Heat table month × year (C) | tables-values / multivariate | kept | 48 cells, small enough to print every number; locates the outlier year (Dec 2014) at a glance |
| Cycle plot (month panels, year line) | change-over-time | kept for prototypes | shows each month's year-to-year order; only 4 cycles |
| Ordered bar (months sorted by mean) | ranking | kept for prototypes | answers "most" directly; breaks the shared month order, so it would need a View override |
| Calendar heatmap (each day coloured by class) | change-over-time | kept for prototypes | the raw days behind the count; breaks "values compared precisely", fine since the classes are categorical |
| Seasonal overlay (one line per year, Jan–Dec) | change-over-time | dropped | 4 crossing lines with 8 ties; the spread reads better as a range |
| Box plot per month | distribution | dropped | 4 values per month: a box of 4 points is a misleading summary |
| Small-multiple line charts | change-over-time | dropped | 12 panels of 4 points each say less than one dot row |

| # | Design | Atlas family | Mark | Channel of the top attribute | Other channels | Shows well | Shows badly |
|---|---|---|---|---|---|---|---|
| A | Range dot plot | comparison | point per (month, year), line per month range, mean tick | position y (common) | month→x band | the typical month and the worst year together, on one aligned scale | which year is which (no identity) |
| B | Mean bars with year points | comparison | bar per month (mean), point per year | length from 0 (mean), position (years) | month→x band | "how much of the month is rideable" at a glance | the bar dominates; spread reads second |
| C | Heat table | tables-values | cell per (month, year), number printed | luminance (orange sequential) + text | month→x, year→y | the exact count and the odd year (Dec 2014) | comparing two similar months (luminance is weak) |

**Real-value sample** (all 48 values: the complete month × year set; the comparison is small and complete, so it is not cut):

| month | 2012 | 2013 | 2014 | 2015 | mean |
|---|---|---|---|---|---|
| Jan | 2 | 0 | 8 | 8 | 4.5 |
| Feb | 4 | 4 | 3 | 11 | 5.5 |
| Mar | 7 | 13 | 11 | 15 | 11.5 |
| Apr | 13 | 14 | 17 | 17 | 15.25 |
| May | 21 | 19 | 23 | 27 | 22.5 |
| Jun | 16 | 20 | 21 | 26 | 20.75 |
| Jul | 24 | 31 | 29 | 29 | 28.25 |
| Aug | 31 | 22 | 24 | 25 | 25.5 |
| Sep | 27 | 16 | 21 | 21 | 21.25 |
| Oct | 15 | 19 | 12 | 17 | 15.75 |
| Nov | 3 | 12 | 6 | 3 | 6 |
| Dec | 0 | 0 | 9 | 0 | 2.25 |

### Decision

**Chosen:** A. The task is to compare months and judge how sure each month is; the range dot plot puts the typical value and every year on one aligned position scale, so "July is best, and even its worst year (24) beats June's typical year (20.75)" is read off directly. B answers the "how many" half but pushes the spread into second place; C finds the odd year but makes the month comparison a colour judgement.

**Weakness:** it does not say which year is which, so "was it one lucky year?" (Q3) needs the year identified — on hover or selection (deferred to `viz-idiom`), or design C.

## T2: summarize + distribution (share of spells over in 1 day, over 2, longer than 7) + `spell_length`, by `month` of `spell_start`

**Dataset type for this task:** table of spells (204 items, from run-length encoding `wet`), aggregated per `month` into four length classes → 48 cells.

### Attributes and channels

| Rank | Attribute | Type | Levels / range | Channel | Reason |
|---|---|---|---|---|---|
| 1 | `spell_length` (binned: 1 / 2–3 / 4–6 / 7+ days) | ordinal (binned from quantitative) | 4 classes (raw 1–19 days) | share → length within a 100% bar; class → luminance of blue (sequential) | the decision is "next day vs next week", so the classes are the decision's thresholds; the shares at both ends sit on the aligned bottom and top |
| 2 | `month` (of `spell_start`) | ordinal (cyclic) | 12 levels | position on x, Jan → Dec (shared contract) | same reading as Q1, so the two views line up |
| 3 | spell count per month | quantitative | 9 – 26 spells | text above the bar (n) | the wholes differ and are small; a 100% bar hides that, so it is printed |
| – | `mm` per spell | quantitative | — | left out | how much rain falls is Q4, not how long it lasts |

**Mark(s):** one mark = one aggregate (the share of a month's spells in one length class); type area (bar segment).

**Encoding:** bar segment per (month, class); share→length (100% stacked); class→luminance (blues); `month`→x band; n→text.

**Atlas match:** match: **100% stacked bar chart** (composition). Breaks when, checked against the real values: "middle segments are compared" → only the two ends matter to the decision (1 day at the bottom, 7+ at the top), and both are aligned ✔; "the size of the wholes matters" → yes: 9 spells in July vs 26 in April, so n is printed above each bar.

**Reference marks and layout:** n above each bar; class labels directly on the last bar instead of a legend; the class order bottom → top runs short → long.

**Effectiveness checklist:** accuracy — the two decision shares are on aligned length ✔, the middle two are not (accepted); discriminability — 4 luminance steps ✔; separability — luminance and length separable ✔; pop-out — the 7+ class is the darkest ✔; grouping — one bar per month ✔.

### Alternatives

Widening: target distribution → distribution; parts of a whole (share of spells) → composition; data 2 keys + 1 quantitative (month × length class, count) → multivariate (heatmap); intervals with start and end → change-over-time (timeline).

| Chart considered | Family | Kept? | Reason |
|---|---|---|---|
| 100% stacked bar (A) | composition | kept | the derived encoding |
| Strip plot, one point per spell (B) | distribution | kept | 204 spells, 9–26 per month: small enough to show every item; ties at 1–2 days need a seeded jitter |
| Heat table month × length class (C) | multivariate / tables-values | kept | counts not shares, so the small months stay honest |
| Cumulative "still raining after n days" curves | distribution | kept for prototypes | answers "after how many days is it over" directly; per season (4 curves) rather than per month (12 tangle) |
| Timeline of spells across the four years | change-over-time | kept for prototypes | shows where the long spells sat in real time (Dec 2012, 19 days) |
| Box plot per month | distribution | dropped | 9–26 spells, skewed, most at 1–2 days: the box collapses to a line |
| Histogram of all spells | distribution | kept for prototypes (as small multiples per season) | overall shape is skewed to 1–3 days; one histogram hides the month |

| # | Design | Atlas family | Mark | Channel of the top attribute | Other channels | Shows well | Shows badly |
|---|---|---|---|---|---|---|---|
| A | 100% stacked bars of spell-length classes | composition | bar segment per (month, class) | length (share), luminance (class) | month→x, n→text | the share that is over by the next day vs the share lasting a week, per month | small months (n = 9) look as certain as big ones |
| B | Strip plot of spells | distribution | point per spell | position y (length) | month→x band, seeded jitter | every spell, the long outliers (19, 18 days) | shares must be estimated by eye |
| C | Heat table of spell counts | multivariate | cell per (month, class) with count | luminance (blues) + text | month→x, class→y | the honest counts | shares across months (rows of different totals) |

**Real-value sample** (all 48 month × class counts; complete set, small):

| month | 1 day | 2–3 days | 4–6 days | 7+ days | n |
|---|---|---|---|---|---|
| Jan | 4 | 9 | 2 | 4 | 19 |
| Feb | 6 | 6 | 3 | 3 | 18 |
| Mar | 4 | 7 | 7 | 1 | 19 |
| Apr | 10 | 10 | 6 | 0 | 26 |
| May | 5 | 4 | 4 | 0 | 13 |
| Jun | 7 | 11 | 1 | 0 | 19 |
| Jul | 7 | 2 | 0 | 0 | 9 |
| Aug | 7 | 4 | 1 | 0 | 12 |
| Sep | 9 | 6 | 2 | 1 | 18 |
| Oct | 3 | 9 | 3 | 3 | 18 |
| Nov | 5 | 4 | 4 | 4 | 17 |
| Dec | 3 | 7 | 5 | 1 | 16 |

### Decision

**Chosen:** A. The decision is binary at two thresholds — move the ride a day or a week — so the encoding puts exactly those two shares on the aligned ends of each bar: in July 78 % of spells are over after one day and none last a week; in November 24 % last a week or more. B shows every spell but leaves the shares to estimation; C is honest about counts but makes the cross-month share comparison hard.

**Weakness:** the shares rest on 9–26 spells per month, so a single spell moves a share by 4–11 points; the printed n warns, and a season grouping or the spells themselves on demand (deferred to `viz-idiom`) would cover it.

## Decisions

No answers from the user yet (autonomous run): every judgement call is an open question below.

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| — | — | — | — | — |

## Open questions

| # | About | Question | Best guess used |
|---|---|---|---|
| O1 | T1 | Range dot plot (A) as the Q1 design? | yes |
| O2 | T2 | 100% stacked bars of spell classes (A) as the Q2 design? | yes |
| O3 | T2 | Are 1 / 2–3 / 4–6 / 7+ days the right length classes for "postpone a day or a week"? | yes |
| O4 | T1 | Should the year spread stay without year identity in the static view? | yes; identity on demand (viz-idiom) |

**Deferred:** interaction (tooltips, filtering, linked views) to `viz-idiom`; the season grouping of months for Q2 to `viz-idiom` (aggregate on demand).

## Changes

| Date | What changed | Why (evidence) |
|---|---|---|
| 2026-12-17 | First version, autonomous run (viz-auto) | — |
