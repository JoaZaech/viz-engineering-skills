# Deviation

A quantitative attribute with a diverging ordering direction: values measured against a reference point (zero, a target, an average, a baseline period, a neutral answer), where sign and distance both matter. The attribute is often derived: value minus reference. The targets are extremes and outliers on each side, and for series over time the periods above and below. The distinction that splits the family is whether each item has one signed value (diverging bar, tornado, surplus/deficit line, waterfall) or a composition that is split around the reference (diverging stacked bar), and whether the reference is a single number or a distribution (spine chart).

## Diverging bar (deviation bar, bidirectional bar)

- **Data:** 1 categorical key + 1 signed quantitative value. From a table: derive `value − reference` (or a percentage change) per level.
- **Task:** compare the direction and size of deviations across levels; identify the extremes on each side.
- **Mark and channels:** one line mark per level growing left or right (down or up) from a shared reference line; length carries the size, side carries the sign, hue usually repeats the sign.
- **Shows well:** which levels are above or below the reference, and by how much: all bars share one baseline, so both sides are read as aligned lengths.
- **Breaks when:** the absolute values matter as well (they are gone once the difference is derived); one extreme value stretches the scale and flattens the rest; levels are unsorted and positive and negative bars alternate.
- **D3:** core: `scaleLinear` with a domain spanning both signs, `scaleBand`; each `<rect>` runs from `x(Math.min(0, d))` with width `Math.abs(x(d) − x(0))`. Place labels on the side opposite the bar so they never overlap it.
- **Instead:** dumbbell when the two absolute values must stay visible (the gap is then a distance between points); diverging dot plot when several series share each row.

## Diverging stacked bar (Likert chart, centred stacked bar)

- **Data:** 1 categorical key (the questions or groups) + 1 ordinal key with a midpoint (the answer scale) + 1 quantitative share. From a response table: count per (question, answer), normalise per question.
- **Task:** compare the balance of negative against positive answers across questions; summarise sentiment.
- **Mark and channels:** per question a row of line marks; segment length carries each answer's share, a diverging hue-and-luminance scale carries the answer level, and the row is shifted so the split between negative and positive sits on a common centre line.
- **Shows well:** total negative and total positive, each from a common baseline, and the innermost category on each side; Heiberger & Robbins (2014) recommend it as the primary display for Likert scales.
- **Breaks when:** neutral answers are split across the centre: no segment of them has a baseline, and half are read as leaning each way (Datawrapper); outer segments are compared, which are unaligned; rows shift by different amounts, so it is no longer visible that every row sums to 100%.
- **D3:** core: `d3.stack().offset(d3.stackOffsetDiverging)` with the negative categories' shares negated. Segments stack outward from zero in key order, so list the mildest category first on each side; a neutral column is placed by hand.
- **Instead:** 100% stacked bar when the outer categories or the fixed total matter (gives up the centred balance); small multiples of bars, one panel per answer level, when each level must be compared exactly (Few).

## Surplus/deficit filled line (difference chart, above/below area)

- **Data:** time key + 1 quantitative value and a baseline, or two quantitative series on the same scale; derived: the sign of their difference.
- **Task:** discover when a series is above or below its reference, and for how long; trends and features over time.
- **Mark and channels:** a line mark for the series (and one for the reference); an area mark between them whose vertical extent carries the gap and whose hue carries the sign.
- **Shows well:** the periods of surplus and deficit, their timing and their turning points; with two series, the level of both stays readable.
- **Breaks when:** the size of the gap is compared at different times while both lines move: the gap is a length between two sloping curves with no fixed baseline, and steep stretches make it look narrower than it is; crossings are frequent and the fill flickers.
- **D3:** core: `d3.area` and `d3.line`; for two series, draw the area between them twice, each copy clipped by a `<clipPath>` built from the area above or below one series, as in the Observable difference chart. Against a constant baseline, one area with `y0(y(baseline))` clipped at the baseline suffices.
- **Instead:** a line or bar chart of the derived difference on its own zero baseline (gives up the two original levels); horizon chart for many series in little height.

## Spine chart (public-health spine chart, area profile)

- **Data:** many indicators (categorical key) for one focal item, each with the focal value, a reference value and the distribution across peers (minimum, quartiles, maximum); each indicator in its own unit.
- **Task:** identify on which indicators the focal item deviates from the reference, relative to the spread of its peers; outliers across indicators.
- **Mark and channels:** one row per indicator, normalised so the reference falls on a shared centre line (the spine); an area mark spans the peers' interquartile range, the row's ends are the minimum and maximum, a point mark's position carries the focal value and its hue whether it differs significantly from the reference.
- **Shows well:** many indicators in different units on one page, each read as "better, worse or similar" against the same centre.
- **Breaks when:** readers compare distances between rows as if on one scale: every row is rescaled; "better" lies on different sides for different indicators unless rows are flipped; exact values are needed, which the normalised position does not give (they are printed alongside).
- **D3:** core, by hand: one piecewise `d3.scaleLinear().domain([min, reference, max]).range([0, w/2, w])` per row puts each reference on the spine; `<rect>` for the quartile band, `<circle>` for the focal value.
- **Instead:** a table with a diverging colour scale on standardised differences (drops the peer distribution); small multiples of dot strip plots when the full distribution per indicator matters.

## Waterfall (bridge, cascade, flying bricks)

- **Data:** an ordered key (steps, by time or category) + 1 signed quantitative change per step, with a start total and an end total; derived: the running sum.
- **Task:** present how a start value becomes an end value through a sequence of gains and losses; identify the largest contributions.
- **Mark and channels:** anchored bars for the totals and one floating line mark per step, running from the previous running total to the new one; length carries the change, hue its sign, vertical position the running total.
- **Shows well:** the path from start to end and the sign of each step; the running total after any step, read from the bar ends.
- **Breaks when:** steps are compared with each other: the bars float at different heights, so it is an unaligned length judgement; the changes are small against the totals and the floating bars become slivers; the running total crosses zero; the step order is arbitrary, so the intermediate totals mean nothing.
- **D3:** core, by hand: `d3.cumsum` gives each bar's end and the previous value its start; `scaleBand`, `scaleLinear`, `<rect>` from `y(max(start, end))` with height `|y(start) − y(end)|`, plus thin connector lines between consecutive bars.
- **Instead:** diverging bar of the changes on a common baseline when comparing contributions is the task (gives up the running total); stacked bar when all parts are positive.

## Tornado chart (tornado diagram, sensitivity chart)

- **Data:** 1 categorical key (input variables) + a low and a high outcome value per variable, around one shared base outcome; derived: the range width, used for sorting.
- **Task:** identify which variables move the outcome most (sensitivity); compare the extent and asymmetry of each variable's effect.
- **Mark and channels:** one line mark per variable spanning from the low to the high outcome across a vertical line at the base value; length carries the swing, the two sides (often two hues) carry the low and high case; rows sorted widest first.
- **Shows well:** the ranking of variables by influence, and whether the downside is larger than the upside for each.
- **Breaks when:** variables interact: each bar varies one input with the others held at base, so combined effects are absent; the low and high cases are not comparable across variables (different ranges or probabilities).
- **D3:** core: sort by `|high − low|`, `scaleBand`, `scaleLinear`; two `<rect>` per row, from `x(base)` to `x(low)` and to `x(high)`. The low input does not always give the low outcome, so colour by input case, not by side.
- **Instead:** ordered bar of the swing width when direction does not matter; dumbbell when the base value differs per row.

## Indexed line chart (index chart, rebased lines)

- **Data:** time key + 1 quantitative value for several series; derived: each value divided by the same series' value at a base date (Munzner: plot the index instead of the original value).
- **Task:** compare relative change since a common starting point across series of different magnitude; trends.
- **Mark and channels:** one line mark per series; vertical position carries the index, with a reference line at the base level (100 or 0%); hue carries the series.
- **Shows well:** which series grew or shrank more since the base date, regardless of their absolute sizes; all lines meet at the base point.
- **Breaks when:** the base date is unusual for some series, which shifts its whole line; absolute levels are needed; large multiplicative changes on a linear axis understate declines against gains.
- **D3:** core: `d3.group` by series, divide by the value at the base date (`d3.bisector` to find it), `d3.line`, `scaleLinear` or `scaleLog`. Scalability as a standard line chart (Munzner).
- **Instead:** small multiples of the raw series (keeps the levels, loses the direct comparison); slope chart when only the start and end matter.

## Also in this family

| Chart | Data | Relation to the charts above |
|---|---|---|
| Diverging dot plot / diverging lollipop | 1 cat + 1 signed quant, or several series | Diverging bar reduced to points; several series fit on one row |
| Bar with reference line | 1 cat + 1 quant + one target or average | Bar chart with the reference drawn as a line; the deviation is the distance from bar end to line, not derived |
| Bullet chart | value, target, qualitative ranges | Deviation from a target for one measure. See comparison |
| Paired bar (FT "spine chart", back-to-back bar) | 1 cat + 2 quant | The FT Visual Vocabulary's "spine chart": one value split into two contrasting components (such as male and female) on either side of a centre line; not a signed value. See comparison |
| Diverging heatmap | 2 keys + 1 signed quant | Diverging bar's value moved to a diverging colour scale (`d3.scaleDiverging`); scales to a matrix, loses precision |
| Win/loss sparkline | sequence of signed outcomes | Diverging bars reduced to sign only, word-sized. See tables and single values |
| Horizon chart | time series vs baseline, many series | Surplus/deficit area cut into bands, the negative bands mirrored upwards. See change over time |
| Residual plot | fitted value vs observed − fitted | Deviation from a model in place of a constant. See relationship |
| Control chart | time series + centre line + control limits | Deviation from a process mean with limits. See domain-specific |
| Population pyramid | ordinal key + 2 quant, mirrored | Shares the centre-line layout; compares two profiles, not signed values. See distribution |

## Sources

- https://raw.githubusercontent.com/Financial-Times/chart-doctor/main/visual-vocabulary/README.md — FT Visual Vocabulary, Deviation section (including its definition of the spine chart)
- https://www.jstatsoft.org/article/view/v057i05 — Heiberger & Robbins 2014, abstract: recommendation of diverging stacked bars for Likert scales
- https://www.datawrapper.de/blog/divergingbars — diverging versus 100% stacked bars: baselines, neutral category, space
- https://www.perceptualedge.com/blog/?p=2239 — Few on diverging stacked bars, neutral placement, one column of bars per answer level
- https://www.lsr-online.org/uploads/interpretation-of-spine-chart.pdf — public-health spine chart: centre line, interquartile bar, minimum and maximum, significance-coloured circle
- https://en.wikipedia.org/wiki/Waterfall_chart — waterfall structure, totals, axis crossing
- https://en.wikipedia.org/wiki/Tornado_diagram — tornado diagram data, ordering, one-at-a-time sensitivity
- https://www.cs.ubc.ca/~tmm/talks/vad/VAD-tables.pdf — Munzner: indexed line chart idiom
- https://d3js.org/d3-shape/stack — `stackOffsetDiverging`
- https://observablehq.com/@d3/diverging-stacked-bar-chart/2 — diverging stack from negated values (notebook source read)
- https://observablehq.com/@d3/difference-chart/2 — difference chart with `area` and `clipPath` (notebook source read)
