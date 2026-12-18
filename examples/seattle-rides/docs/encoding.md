# Visual encoding: Seattle weekend rides

Terms are defined in the `viz-encoding` skill's marks-channels.md. Tasks come from `docs/task-abstraction.md`, attribute types from `docs/data-abstraction.md`. Sketches: [encoding-sketches.html](encoding-sketches.html) (next to this doc). Colours: only in [colors.md](colors.md).

| | |
|---|---|
| **Status** | draft: 3 open questions, see docs/questions-for-user.md |
| **Scope** | Static: one still image per task, no tooltips, filtering, zooming, animation or linked views |

Persona chart literacy (domain doc): everyday charts only, no statistics training (assumed, domain O1). Dropped on that gate: box plot, violin, ECDF/cumulative curve, ridgeline, radial/nightingale, cycle plot.

## T1: compare the 12 `month` values by their share of `good` days and identify the extremes, with the four `year` shares as spread

**Dataset type for this task:** multidimensional table (`month` × `year` → share of good days); derivation: group the 1,461 days by `month` (pooled, and by `year`), share = mean of `good`.

**Counts after derivation:** 12 months × 4 years = 48 cells (n = 28–31 days each); 12 pooled values (n = 112–124 days each); 3 attributes shown (month, share, year); 12 category levels, 4 spread points per month.

### Attributes and channels

| Rank | Attribute | Type | Role | Levels / range | Channel | Reason |
|---|---|---|---|---|---|---|
| 1 | share of `good` days | quantitative | value | 0.08–0.94 pooled; 0.00–1.00 per year | position on a common scale, aligned length from zero | the extremes and the gaps are the answer; aligned position is the most accurate channel |
| 2 | `month` | ordinal, cyclic | key | 12 | spatial region: one column per month, in calendar order | one region per level; the planner thinks in calendar order, and a cyclic key keeps its order |
| 3 | `year` (spread) | ordinal | key (nested) | 4 | the same value axis: one dot per year inside the month's region | the spread is a value on the share scale; 4 groups sharing a scale and an x are superimposed, not split |
| – | `season` | categorical | derived | 2 | a line under the month axis in the season hue | a reference mark, not the data (shared with T4 by the contract) |

**Mark(s):** one mark = one aggregate (the pooled share of a month), type line (a column). One point per month-year for the spread.

**Arrangement:** 1 key (month) → a list of 12 columns, separated along x and aligned on the baseline, ordered by the key's own calendar order (the cyclic key; the sorted variant is alternative B) · **orientation:** rectilinear. The key is cyclic but the task compares magnitudes across it ("which month is highest"), not continuity across Dec→Jan, so radial is out ([step 3](../../../skills/viz-encoding/SKILL.md#3-channels)).

**Encoding:** column per month (month → x region; pooled share → length from zero) + a point per year (year → the same y position; offset sideways only to separate the four).

**Atlas match:** near match: Column chart over time (change-over-time), plus the strip of points that Dot plot (comparison) puts on a common scale. Scale (a few dozen periods) holds: 12. Breaks-when checked: the axis starts at zero (yes); one series (yes); the bar hides spread, so the year dots are added.

**Reference marks and layout:** season bracket Apr–Oct (links to T4 by the contract); sideways offset of the four year dots (separates ties, encodes only year order, left to right).

**Effectiveness checklist:** magnitudes on aligned position and length (pass); colour carries one outcome (pass: one series, the `good` hue); 12 levels fit one axis (pass); the spread is on the same scale (pass); the extremes are directly labelled (pass).

**Aggregate integrity ([handling-complexity §4](../../../skills/viz-encoding/references/handling-complexity.md#4-reduce)):** pooled over `year`; in every single year the top three months are in May–Sep and the bottom three are in Nov–Feb (checked), so the pooled order survives its subgroups. Unit: calendar month, 28–31 days. Month ranks 3–5 and the Feb/Nov pair move with the thresholds (data abstraction §4).

### Alternatives

Widening: target compare + extremes → comparison, ranking, change-over-time; data 2 keys + 1 value → heatmap, grouped bar; by encoding: rows with the share on colour luminance.

| Chart considered | Family | Kept? | Reason (Data, Breaks when, Instead against this task and these counts) |
|---|---|---|---|
| Column chart over time | change-over-time | kept (A) | 12 periods fits; zero baseline holds; Breaks-when "several series fragment the trend" does not apply with one series |
| Ordered bar | ranking | kept (B) | exact rank for 12 levels; Breaks-when "the key has its own order (months)" is the cost, named as B's weakness |
| Heatmap (heat table) | multivariate | kept (C) | 12 × 4 cells; Breaks-when "values must be read precisely" is covered by printing the value in the cell |
| Lollipop / dot plot, sorted | ranking / comparison | dropped | the same reading as B at the same order; values are not far from zero, so the dot's only advantage does not apply |
| Line chart, one line per year (seasonal overlay) | change-over-time | dropped here | joins the prototype's contender list: 4 groups on a shared scale; it shows the spread better than the extremes of the pooled share |
| Cycle plot | change-over-time | dropped | persona gate (needs training); the task does not ask about a trend within a month |
| Radial bar, radar, radial line | comparison / change-over-time | dropped | radial only for continuity across the wrap; the task compares magnitudes |
| Box plot, violin, strip plot | distribution | dropped | persona gate; 4 values per month, too few for a distribution |
| Calendar heatmap | change-over-time | dropped | 1,461 day cells hide the monthly aggregate the task compares |

| # | Design | Atlas family | Mark | Channel of the top attribute | Other channels | Shows well | Shows badly |
|---|---|---|---|---|---|---|---|
| A | Columns in calendar order + year dots | change-over-time | column per month, point per year | length from zero | month → x region, year → point | the season's shape, the extremes, the spread | the order among middle months (Apr = Oct 57 %) |
| B | Ranked bars + year dots | ranking | bar per month, point per year | length from zero | month → y region (sorted by share) | exact rank and the gaps between neighbours | the calendar order; where a month sits in the year |
| C | Month × year heat table | multivariate | cell per month-year | colour luminance (share), value printed | month → row, year → column | every year at a glance, the spread | comparing magnitudes (colour ranks lower than length) |

**Real-value sample** (all 12 months, the complete set, shares in %; pooled and per year):

| month | 2012 | 2013 | 2014 | 2015 | pooled |
|---|---|---|---|---|---|
| Jan | 10 | 0 | 23 | 39 | 18 |
| Feb | 17 | 21 | 14 | 46 | 25 |
| Mar | 19 | 48 | 48 | 55 | 43 |
| Apr | 53 | 53 | 60 | 60 | 57 |
| May | 74 | 68 | 77 | 90 | 77 |
| Jun | 63 | 77 | 80 | 97 | 79 |
| Jul | 84 | 100 | 97 | 97 | 94 |
| Aug | 100 | 77 | 84 | 84 | 86 |
| Sep | 100 | 60 | 80 | 80 | 80 |
| Oct | 45 | 71 | 48 | 65 | 57 |
| Nov | 23 | 43 | 23 | 17 | 27 |
| Dec | 0 | 3 | 29 | 0 | 8 |

### Decision

**Chosen:** A. The planner's act is a calendar act (which months go on the calendar), so the months keep their calendar order, the season reads as a hill, and the extremes sit at the top of the hill and the bottom of the winter; the year dots put the four-year spread on the same scale as the share.

**Weakness:** the order among the middle months (Apr and Oct both 57 %, Jun/Sep/May within 3 points) is hard to read in calendar order; the idiom phase covers it with a re-sort on demand (B's reading).

## T4: summarize the distribution of `days_until_dry` over the rained-out days, split by `season`

**Dataset type for this task:** flat table of the 506 rained-out days; derivation: filter `wet`, add `days_until_dry`, bin it as 1, 2, 3, 4, 5+, and take each bin's share of its season's rained-out days.

**Counts after derivation:** 5 bins × 2 seasons = 10 values from 506 items (197 riding, 309 off); 3 attributes shown (`days_until_dry`, `season`, share); the tail beyond 5 days (max 15) is folded into "5+" (19 % of days).

### Attributes and channels

| Rank | Attribute | Type | Role | Levels / range | Channel | Reason |
|---|---|---|---|---|---|---|
| 1 | share of a season's rained-out days | quantitative | value | 0.06–0.52 | position and length on a common baseline | the answer is how large each wait's share is, and the gap between seasons |
| 2 | `days_until_dry` (binned) | ordinal | key | 5 bins | spatial region: one group per bin, in order 1 → 5+ | an ordered key keeps its own order, and the 1-day bin sits first |
| 3 | `season` | categorical | key (nested) | 2 | colour hue from `docs/colors.md`, side by side inside each bin | a category gets an identity channel; two series share a scale, so they sit next to each other |

**Mark(s):** one mark = one aggregate (a bin's share within a season), type line (a column).

**Arrangement:** 2 keys (bin, season) → small group of columns per bin, the innermost split (season) side by side on a shared baseline, since the season gap inside a bin is the comparison the rain-date rule needs most · **orientation:** rectilinear.

**Encoding:** column per bin and season; bin → x region (ordered); share → length; season → hue.

**Atlas match:** near match: Histogram (distribution), drawn as grouped bars (Grouped bar, comparison) because the bins are labelled whole days, not a continuous axis. Scale holds (506 items, 5 bins); Breaks-when "overlaying more than 3–4 groups" does not apply (2 groups, side by side), and "bin width contested" is the open threshold (O3 of the domain doc).

**Reference marks and layout:** none; the share of the first bin is printed above each column.

**Effectiveness checklist:** magnitudes on aligned length (pass); hue for a two-level category (pass); 5 bins × 2 seasons = 10 marks (pass); no 3D, no radial.

**Aggregate integrity:** pooled over `year`; in each of the four years the share of 1-day waits is higher in the riding season (0.46 vs 0.28, 0.49 vs 0.40, 0.50 vs 0.30, 0.68 vs 0.29) and the share of 5+ day waits is higher in the off season (checked), so the direction survives its subgroups. Unit: whole days; bin boundary 1 mm (domain O3: 33 % to 48 % moves the first bin).

### Alternatives

Widening: target distribution + compare → distribution, comparison, composition; data 1 quantitative split by a categorical → distribution; by encoding: the share on length for ordered bins.

| Chart considered | Family | Kept? | Reason |
|---|---|---|---|
| Histogram / grouped bar | distribution / comparison | kept (A) | see atlas match |
| 100% stacked bar | composition | kept (B) | 2 wholes, 5 parts; the first and last segment sit on aligned edges; Breaks-when "middle segments compared" is its weakness |
| Dumbbell | comparison | kept (C) | 5 rows, 2 values on one scale; Breaks-when "values nearly equal" hits the 2-day and 4-day rows (25/21, 6/8) |
| Waffle chart | composition | dropped here | joins the prototype's contender list: 100 countable cells per season; no baseline for the middle bins |
| Pie / donut | composition | dropped | two pies compare angles; slices are unaligned |
| ECDF / cumulative curve | distribution | dropped | persona gate; "dry within 2 days" is the sum of two printed bars |
| Box plot, violin, ridgeline | distribution | dropped | persona gate; the data is whole days 1–15 |
| Strip plot / beeswarm | distribution | dropped | 506 integer values overplot on 15 positions |
| Slope chart | ranking | dropped | the seasons are not two time points and the bins are not ranked items |

| # | Design | Atlas family | Mark | Channel of the top attribute | Other channels | Shows well | Shows badly |
|---|---|---|---|---|---|---|---|
| A | Grouped columns | distribution | column per bin and season | length from zero | bin → x region, season → hue | the shape of each season and the 1-day gap on one baseline | the size of the gap (two bars to subtract by eye) |
| B | 100% stacked bars | composition | segment per bin | length (share of the whole) | season → row, bin → luminance | "tomorrow is dry" as the aligned first segment | the middle bins (2, 3, 4 days) |
| C | Dumbbell per wait | comparison | two points joined per bin | position on a common scale | bin → row, season → hue | the size and the direction of the gap per wait | the shape of one season's whole distribution |

**Real-value sample** (the complete set of 5 bins × 2 seasons, share of the season's rained-out days):

| bin | Apr–Oct (n=197) | Nov–Mar (n=309) |
|---|---|---|
| 1 day | 52 % | 31 % |
| 2 days | 25 % | 21 % |
| 3 days | 10 % | 14 % |
| 4 days | 6 % | 8 % |
| 5+ days | 7 % | 26 % |

### Decision

**Chosen:** A. The rain-date rule is "tomorrow is dry in about half of the riding-season cases and a third of the off-season ones", and the biggest difference is at both ends (1 day and 5+ days); on a shared baseline the persona reads both ends and the shape between at once.

**Weakness:** the size of the gap between the seasons is two bars to subtract by eye; printed values cover it, and design C is the alternative that draws the gap.

## Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| — | — | — | none: the run was unattended | — |

## Open questions

| # | About | Question | Best guess used |
|---|---|---|---|
| O1 | T1 | Calendar order (A) or ranked order (B) as the default view? | calendar order, with the ranked reading on demand |
| O2 | T4 | Fold the tail at 5+ days? | yes: 19 % of days are 5+, up to 15 days, and the persona's rule stops at "wait a weekend" |
| O3 | T1, T4 | Are the thresholds the planner's (1 mm, 10 °C, 6 m/s)? | domain O2, O3 |

**Deferred:** interaction (tooltips, re-sort, month selection, linked views: `docs/idioms.md`)

## Upstream-fit check (encoding and idioms)

- **Domain:** T1's chosen design answers "which months give the most good days" with a labelled value per month; T4's answers "how long until it stops" with the share by wait. Yes.
- **Persona:** columns, dots, bars and printed percentages only; no box plot, violin, ECDF or radial. Yes.
- **Task:** T1 compares and identifies the extremes on aligned length; T4 summarizes the distribution and compares the seasons on a shared baseline. Yes.
- **Data:** n per month 112–124, 506 rained-out days; both aggregates keep their direction in every year (checked). Yes.
