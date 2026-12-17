# Tables and single values

Two situations lead here. The task is lookup or identify on exact values (the reader knows which item and attribute they want and needs the number), or the data is a single value with a little context (a target, a previous value, a short history) and the task is to identify its state. The distinction that splits the family is whether the number itself is the mark (table, KPI card), a graphic is added to the number (heat table, in-cell bars, sparkline), or a graphic stands in for the number (gauge, progress bar).

## Table (data grid)

- **Data:** a flat or multidimensional table: items in rows, attributes of any type in columns. No derivation is required; sorting, grouping and rounding are the usual ones.
- **Task:** lookup and identify: find one item's value for one attribute, to full precision; compare a few specific numbers.
- **Mark and channels:** no geometric mark: the value is written as text; row and column position carry the two keys, row order can carry one attribute.
- **Shows well:** exact values, mixed units and mixed attribute types side by side; an item found by name. Tufte assigns detailed lookup to the table and pattern-reading to the graphic.
- **Breaks when:** the task is to summarise: trends, distributions and correlations must be assembled digit by digit; the table exceeds a screen and rows lose their headers; numbers are left-aligned or carry differing decimal places, so magnitude cannot be read from digit length.
- **D3:** core: an HTML `<table>` with `d3.select(...).selectAll("tr").data(rows).join("tr")` and a nested join for `<td>`; `d3.format` for numbers. Right-align numbers and set `font-variant-numeric: tabular-nums` so digits line up (Schwabish: right-align numbers, left-align text).
- **Instead:** heat table or in-cell bars when patterns matter as well (costs some precision of reading); a chart when no one needs the individual numbers.

## Heat table (highlight table, annotated heatmap)

- **Data:** 2 keys (rows, columns) + 1 quantitative value per cell, values comparable across the coloured region; a table from a group-by on two keys.
- **Task:** summarise the pattern across the grid (clusters, outliers, extremes) and look up exact cells.
- **Mark and channels:** one area mark (the cell) per key combination; colour luminance or saturation carries the value (a diverging scale for a diverging attribute), and the number is printed in the cell.
- **Shows well:** where the high and low cells are, at a glance; the printed number supplies the precision that colour lacks.
- **Breaks when:** columns hold different units but share one colour scale, so one column dominates; rows and columns are in an order that scatters similar values; one outlier takes the whole colour range; text contrast fails on dark cells.
- **D3:** core: `d3.scaleSequential(d3.interpolateBlues)`, `d3.scaleDiverging(d3.interpolateRdBu)` or `d3.scaleQuantize` on the cell background; switch the text to white where `d3.lab(fill).l` is low. Build one scale per column when units differ.
- **Instead:** plain heatmap when there are too many cells for text (Munzner: up to a million items; exact values are lost); table with in-cell bars when values within one column must be compared accurately.

## Table with in-cell bars (bar table, Table Lens, LineUp)

- **Data:** a table of items with several quantitative attributes, each with its own scale.
- **Task:** look up items and, within a column, compare values and find extremes; sort by any attribute to rank.
- **Mark and channels:** per cell a line mark whose length carries the value on that column's scale, beside or behind the printed number; row order carries the sort attribute.
- **Shows well:** the distribution and extremes of each column as aligned bars, without losing the row's identity or the exact number.
- **Breaks when:** bars are compared across columns, which have different scales; a column's scale does not start at zero; rows are so many that the column profile needs scrolling.
- **D3:** core, by hand: one `scaleLinear` per column, each cell a `<div>` with a percentage width or a small `<svg>` `<rect>`. LineUp's own library is separate from D3: `https://cdn.jsdelivr.net/npm/lineupjs@4.13.0/build/LineUpJS.js`.
- **Instead:** ordered bar chart when one attribute matters; parallel coordinates or a scatter plot matrix when relations between the attributes are the task.

## KPI card (big number, stat tile, big number with delta)

- **Data:** one quantitative value, usually an aggregate, optionally with a comparison value (previous period, target) and a short time series.
- **Task:** identify the current state of one measure; with the delta, whether it is up or down against the reference.
- **Mark and channels:** the value as large text; a derived delta as smaller text whose sign is double-encoded by an arrow shape and a hue; an optional sparkline for recent history.
- **Shows well:** one number read exactly and immediately; its direction of change.
- **Breaks when:** no reference is given, so the number cannot be judged; many cards are laid out and the reader must compare them (unaligned text, mixed units); green/red alone carries the sign; a percentage change is shown from a tiny base.
- **D3:** core: HTML text formatted with `d3.format` (for example `".3s"`, `"+.1%"`); no layout function. State what the delta is measured against in the card.
- **Instead:** bullet chart when the value must be placed against a target and bands; a small table when several measures are to be compared.

## Sparkline

- **Data:** one short quantitative time series per item, often one per table row or card.
- **Task:** identify the shape of recent change (trend, peak, volatility) for one item, beside its current value.
- **Mark and channels:** one line mark with no axes or labels, word-sized (Tufte: "data-intense, design-simple, word-sized graphics"); vertical position carries the value, horizontal position time; a point may mark the last, minimum or maximum value.
- **Shows well:** the trend's shape in the space of a word, in the row or sentence it belongs to; many sparklines stacked work as small multiples.
- **Breaks when:** values must be read (no axis); sparklines with independent y-scales are compared in magnitude; the series is long or noisy for the few pixels available.
- **D3:** core: `d3.line` with `scaleLinear` in an inline `<svg>` about one text line high. Decide per table whether all rows share a y-domain (comparable magnitudes) or each has its own (comparable shapes), and say which.
- **Instead:** a full line chart when values and dates must be read; a delta figure when only the net change matters.

## Gauge (speedometer, angular gauge, dial)

- **Data:** one quantitative value on a bounded range, optionally with ordered qualitative ranges and a target.
- **Task:** identify where one value sits within its limits and which band it falls in.
- **Mark and channels:** a radial scale with a needle or filled arc; the tilt of the needle (or the angle of the arc) carries the value, hue or luminance of scale segments the bands.
- **Shows well:** a single value against fixed limits, recognised from the physical instrument; rapid changes of a live value.
- **Breaks when:** space is short: Few's bullet graph specification describes gauges as showing one measure in a large footprint and being read less efficiently than a linear scale; several gauges are compared (angles on separate dials); the range has no natural bounds.
- **D3:** core: `d3.arc` for the track and value arcs, a `scaleLinear` from the value domain to `[startAngle, endAngle]`; the needle is a rotated `<line>`. Angles are in radians, 0 at 12 o'clock, clockwise.
- **Instead:** bullet chart: the same value, target and bands on a linear scale in a fraction of the space (gives up the dial metaphor).

## Progress bar and progress ring (completion bar, radial progress)

- **Data:** one quantitative share of a known whole (0 to 100%), or a value and its goal.
- **Task:** identify how complete something is; with several, compare completion across items.
- **Mark and channels:** a filled line mark inside a track of full length; the filled length (bar) or arc angle (ring) carries the share, usually with the percentage printed.
- **Shows well:** part against whole in one glance: the track shows the 100% that a lone bar lacks; stacked progress bars share a baseline and compare as aligned lengths.
- **Breaks when:** the value can exceed the whole (over-achievement has nowhere to go); rings are compared with each other, which is an angle or arc judgement on separate marks; the whole is not fixed.
- **D3:** core: bar: two `<rect>` and a `scaleLinear().domain([0, 1]).clamp(true)`; ring: `d3.arc().cornerRadius(...)` with `endAngle = share × 2π` over a full-circle track.
- **Instead:** bullet chart when the value may pass the goal or bands are needed; a plain percentage when the share needs no picture.

## Also in this family

| Chart | Data | Relation to the charts above |
|---|---|---|
| Bullet chart | value, target, qualitative ranges | Linear replacement for the gauge. Full entry in comparison |
| Heatmap | 2 keys + 1 quant | Heat table without the numbers; scales to far more cells. See the heatmap entries in other families |
| Sparkline table | items × (value, sparkline, delta) | Table whose cells hold sparklines; small multiples in table form |
| Win/loss sparkline | sequence of binary or signed outcomes | Sparkline reduced to up and down ticks; sign only |
| Sparkbar (in-line column chart) | short series per item | Sparkline with bars; suits counts and few periods |
| Status indicator (traffic light, RAG) | one ordinal state | KPI card reduced to a colour-coded symbol; needs a second channel (shape, text) beside hue |
| Delta indicator (arrow and change) | one signed quant | The delta of a KPI card on its own |
| Ranked table (league table) | list + attributes | Table sorted by a score. See ranking |
| Pivot table (crosstab) | 2 or more keys + aggregated value | Table of a multidimensional table; the base grid of the heat table |
| Donut with centre value | one share | Progress ring with the number in the middle. See composition |
| Thermometer chart | one value vs goal | Vertical progress bar with a scale |

## Sources

- https://www.cambridge.org/core/journals/journal-of-benefit-cost-analysis/article/ten-guidelines-for-better-tables/74C6FD9FEB12038A52A95B9FBCA05A12 — Schwabish 2020, abstract: tables for finding specific numbers, patterns and outliers
- https://www.r-bloggers.com/2020/09/10-guidelines-to-better-table-design/ — the ten guideline headings from Schwabish's article
- https://www.edwardtufte.com/notebook/slopegraphs-for-comparing-gradients-slopegraph-theory-and-practice/ — Tufte: table for detailed lookup, graphic for comparison
- https://datavizcatalogue.com/methods/heatmap.html — colour gives a generalised view; printing values in cells
- https://www.data-to-viz.com/graph/heatmap.html — heatmap normalisation, ordering, palette
- https://www.cs.ubc.ca/~tmm/talks/vad/VAD-tables.pdf — Munzner: heatmap idiom and scalability
- https://jku-vds-lab.at/tools/lineup/ — LineUp: bars in a ranked table
- https://en.wikipedia.org/wiki/Sparkline — sparkline definition and Tufte's description
- https://www.perceptualedge.com/articles/misc/Bullet_Graph_Design_Spec.pdf — Few: bullet graph as replacement for gauges, footprint and reading efficiency
- https://www.perceptualedge.com/blog/?p=102 — Few on dashboard gauges
- https://datavizproject.com/data-type/angular-gauge/ — angular gauge definition
- https://en.wikipedia.org/wiki/Bullet_graph — bullet graph components
- https://d3js.org/d3-scale/linear — `clamp`, linear scales
