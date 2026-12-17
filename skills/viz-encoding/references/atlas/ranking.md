# Ranking

A list: items whose position in an order is the thing of interest, usually derived by sorting one quantitative attribute, sometimes given directly as a rank. The targets are extremes and the order itself (who leads, who moved). The distinction that splits the family is whether the chart keeps the value behind the rank (ordered bar, ordered dot, slope on a value scale, Pareto) or shows the rank alone (bump chart, rank table), and whether it shows one ranking or how a ranking changes.

## Ordered bar (sorted bar; ordered column when vertical)

- **Data:** 1 categorical key + 1 quantitative value; derived: sort the levels by the value. Dozens to hundreds of levels (Munzner, bar chart).
- **Task:** identify extremes and compare neighbours in the order; locate one item's place. The reader reads rank from position in the list and the gaps from bar length.
- **Mark and channels:** one line mark per level; length carries the value, the order of the spatial regions carries the rank (the same attribute, encoded twice).
- **Shows well:** rank and value together: a steep or flat profile shows whether the leaders are far ahead or the field is level; ties and near-ties are visible.
- **Breaks when:** the key has its own order that readers expect (months, age bands), which sorting destroys; the list is long and the items of interest sit in the flat middle; the axis is cut above zero.
- **D3:** core: `d3.groupSort` or `d3.sort` to order the `scaleBand` domain, `scaleLinear`, `<rect>`. Horizontal bars keep long labels readable.
- **Instead:** ordered dot plot when values are far from zero; a top-n list with an "other" row when the tail is long (drops the tail's detail).

## Ordered dot plot and lollipop (sorted Cleveland dot plot)

- **Data:** 1 categorical key + 1 quantitative value, sorted; several values per row if they share the scale.
- **Task:** as the ordered bar: extremes, an item's place, gaps between neighbours.
- **Mark and channels:** one point mark per level (a lollipop adds a line to the baseline); position on a common scale carries the value, row order the rank.
- **Shows well:** small gaps between large values, because the axis need not start at zero; the FT vocabulary notes lollipops draw more attention to the value than bars do.
- **Breaks when:** the levels are unsorted (a lollipop is then harder to read than a bar, per From Data to Viz); a second series is sorted by the first and its own order is unreadable.
- **D3:** core: `scalePoint` for rows, `scaleLinear`, `<circle>` and for the lollipop a `<line>`.
- **Instead:** ordered bar when the zero baseline carries meaning; dot strip plot when the rank of one item within a distribution matters more than naming every item.

## Slope chart (slopegraph)

- **Data:** 1 categorical key + 2 quantitative values (two time points or two conditions); derived: the change. Dozens of items, hundreds of value levels (Munzner).
- **Task:** compare change in value and in rank between two states; find the items that move against the rest.
- **Mark and channels:** two point marks per item joined by a line mark; vertical position at each of two x positions carries the two values, tilt carries the change; labels at both ends give the two orders.
- **Shows well:** per Tufte: the order at each side, each item's change, and the slopes that differ from the common pattern; line crossings mark rank swaps.
- **Breaks when:** values cluster and end labels collide; many items cross and individual lines cannot be followed; the two columns are on different scales, so tilt means nothing; changes are multiplicative on a linear scale (Tufte suggests logarithms).
- **D3:** core: `d3.scalePoint` for the two columns, `d3.scaleLinear`, `d3.line` (the Observable example uses these). Label dodging is done by hand: sort labels by y and push overlapping ones apart.
- **Instead:** dumbbell when the gap matters more than the rank swap (no crossings); bump chart for more than two time points; ordered bar of the derived change when only the change is ranked.

## Bump chart (bumps chart, rank chart)

- **Data:** 1 categorical key + an ordered key (time) + rank at each time step. From a table of values: rank the items within each time step. About ten items or fewer (rule of thumb from tool vendors' guidance).
- **Task:** discover how positions in a ranking change over time: who overtakes whom, and when.
- **Mark and channels:** one line mark per item; vertical position carries the rank (an ordinal attribute, evenly spaced), horizontal position the time step, hue the item.
- **Shows well:** overtakes, as line crossings; steady climbers and fallers; evenly spaced ranks mean lines never coincide and every item can be labelled.
- **Breaks when:** the size of the differences matters: equal rank steps hide whether first and second are close or far apart; many items produce crossings that cannot be traced; items enter or leave the ranked set and leave broken lines.
- **D3:** core: `d3.rank` within each `d3.group` by time, `d3.line().curve(d3.curveBumpX)`, `scalePoint` for time, a linear or point scale for rank with rank 1 at the top. Use `line.defined` for items missing at a step.
- **Instead:** line chart of the values when magnitudes matter (lines then bunch and overlap); slope chart for two time points; rank table with one column per step for many items.

## Pareto chart

- **Data:** 1 categorical key + 1 quantitative value (count or cost); derived: sort descending, cumulative sum, cumulative share of the total.
- **Task:** identify the few categories that account for most of the total; read how many categories reach a given share.
- **Mark and channels:** one line mark (bar) per category whose length carries the value, in descending order; a line mark with points whose vertical position carries the cumulative share.
- **Shows well:** the concentration of the total in the leading categories; the cumulative line's value at any bar (the curve is always concave because the bars are sorted).
- **Breaks when:** the two y-axes are scaled independently, so the bar heights and the line have no visual relation; the total is evenly spread and no "vital few" exist; the key is ordinal and re-sorting it destroys its meaning.
- **D3:** core: sort, `d3.cumsum`, `scaleBand`, `<rect>`, `d3.line`, `d3.axisLeft` and `d3.axisRight`. Set the left domain to `[0, total]` so one scale serves both axes and 100% aligns with the total.
- **Instead:** ordered bar with the cumulative share printed as a label (drops the second axis); a cumulative-share line alone (Lorenz-style) when only concentration matters.

## Ranked table with bars (LineUp, league table)

- **Data:** a list of items with several quantitative attributes; derived: a score, often a weighted sum of normalised attributes, and the rank by that score.
- **Task:** locate an item in a ranking, and see which attributes produce its rank; compare alternative rankings of the same items.
- **Mark and channels:** one row per item, order carries the rank; in each attribute column a line mark (bar) whose length carries the value; LineUp stacks the weighted bars into the score and joins two rankings with slope lines.
- **Shows well:** rank together with exact values and the contribution of each attribute; an item is found by its name, which a chart of unlabelled marks does not allow.
- **Breaks when:** the list is longer than the screen and the overall profile cannot be seen without scrolling; bars in different columns are compared although each column has its own scale; the weights behind a combined score are not shown.
- **D3:** core, by hand: an HTML `<table>` built with `selection.join`, a `<div>` or small `<svg>` bar per cell from one `scaleLinear` per column. The LineUp authors' library is separate from D3: `https://cdn.jsdelivr.net/npm/lineupjs@4.13.0/build/LineUpJS.js` (plus `LineUpJS.css`).
- **Instead:** ordered bar when one attribute decides the rank; bump or slope chart when change of rank is the task and the values are not.

## Bar chart race (animated ranked bar)

- **Data:** 1 categorical key + time key + 1 quantitative value; derived: rank within each time step, and interpolated frames between steps.
- **Task:** present how a top-n ranking changes over time; consume: enjoy.
- **Mark and channels:** an ordered bar chart of the top n at one moment; length carries the value, vertical position the rank; motion carries change over time.
- **Shows well:** the moment an item overtakes another, and the growth of the leading values, to an audience that watches from start to end.
- **Breaks when:** two time steps must be compared: only one is on screen and the rest is held in memory; many bars swap at once; items enter from outside the top n with no visible history.
- **D3:** core: `d3.rollup` and `d3.rank`-style sorting per date, `d3.pairs` plus `d3.interpolateNumber` for keyframes, `transition().ease(d3.easeLinear)`. The Observable example ranks more items than it draws so entering bars transition from a real previous value.
- **Instead:** bump chart (all time steps visible at once, values lost); line chart with direct labels (values kept, rank read from the right-hand ends).

## Also in this family

| Chart | Data | Relation to the charts above |
|---|---|---|
| Ordered proportional symbol | 1 cat + 1 quant, sorted, wide range | Ordered bar with value on area; the FT vocabulary places it where magnitudes differ greatly and fine differences matter less |
| Dot strip plot | 1 quant per item, several categories | One strip of dots per category; shows where an item ranks within each distribution. See distribution |
| Top-n list with "other" | 1 cat + 1 quant | Ordered bar truncated to the leaders, the tail aggregated |
| Sized bump chart (ribbon chart) | rank over time + value | Bump chart whose line width carries the value, restoring some magnitude |
| Rank scatter | two rankings of the same items | Scatter of rank A against rank B; agreement lies on the diagonal. Slope chart for many items |
| Line chart with end labels | values over time | Keeps magnitudes; rank is read from the vertical order at any x. See change over time |
| Lorenz curve | cumulative share of items vs cumulative share of total | The Pareto chart's cumulative line on its own, with both axes as shares |
| Rank–size plot (Zipf plot) | rank vs value, usually both on log scales | Ordered dot plot with rank as a quantitative axis; shows the shape of the fall-off, not the items |

## Sources

- https://raw.githubusercontent.com/Financial-Times/chart-doctor/main/visual-vocabulary/README.md — FT Visual Vocabulary, Ranking section
- https://www.cs.ubc.ca/~tmm/talks/vad/VAD-tables.pdf — Munzner: bar chart and slopegraph idiom boxes with scalability
- https://www.edwardtufte.com/notebook/slopegraphs-for-comparing-gradients-slopegraph-theory-and-practice/ — Tufte on what a slopegraph shows; log scales; bumps charts
- https://datavizproject.com/data-type/bump-chart-2/ — bump chart purpose
- https://www.domo.com/learn/charts/bump-charts — bump chart limits: magnitude hidden, category count (via search summary)
- https://docs.holistics.io/docs/charts/custom-charts/library/bump-chart — bump chart category count (via search summary)
- https://en.wikipedia.org/wiki/Pareto_chart — Pareto chart construction and axes
- https://jku-vds-lab.at/tools/lineup/ — LineUp: bars, attribute combination, slope graphs between rankings
- https://jku-vds-lab.at/publications/2013_infovis_lineup/ — Gratzl et al. 2013 abstract
- https://www.data-to-viz.com/graph/lollipop.html — sorted lollipops; unsorted case
- https://www.data-to-viz.com/caveat/order_data.html — when not to sort
- https://d3js.org/d3-shape/curve — `curveBumpX`
- https://observablehq.com/@d3/slope-chart — slope chart construction (notebook source read)
- https://observablehq.com/@d3/bar-chart-race-explained — bar chart race keyframes and ranking (notebook source read)
