# Composition (part-to-whole)

A designer comes here with one quantitative attribute that sums to a meaningful whole, split by a categorical key, and often by a second key (another category, or time). The tasks are to identify one part's share of the whole, compare parts, and compare how the split differs between wholes or changes over time (a trend in each part and in the total). The distinction that splits the family is where each part sits: on a common baseline (aligned position, read accurately) or stacked on the parts before it (unaligned length, angle or area, read less accurately but showing the sum).

## Pie chart

- **Data:** 1 categorical key + 1 quantitative value, non-negative, summing to a meaningful whole. From a table: group by the category, sum the value. Suits two or a few levels; "terrible for many levels" (Munzner).
- **Task:** Identify one part's share of the whole; compare a part against a half or a quarter. The comparison made is part against whole, not part against part.
- **Mark and channels:** One area mark (wedge) per category; value on angle, arc length and area at once; category on colour hue and on angular order.
- **Shows well:** That the parts form one whole; a share near 25 %, 50 % or 75 %; one dominant part. For estimating a proportion of the whole it is reported as about as accurate as a bar (Simkin & Hastie, via secondary source).
- **Breaks when:** Parts are close in size (17 to 24 % of five slices cannot be ranked, data-to-viz), there are many slices, or several pies are compared: angle and area are read less accurately than aligned position (Cleveland & McGill; Heer & Bostock).
- **D3:** Core: `d3.pie().value()` computes angles, `d3.arc().innerRadius(0).outerRadius(r)` draws, `arc.centroid` places labels. `d3.pie` sorts wedges by descending value by default; call `.sort(null)` to keep an ordinal order.
- **Instead:** A sorted bar chart: part-against-part comparison on aligned position, at the cost of the visible whole. A single 100% stacked bar keeps the whole in a narrow strip.

## Donut chart (doughnut, ring chart)

- **Data:** As pie. The hole can hold the total or one headline share.
- **Task:** As pie: identify a part's share of the whole.
- **Mark and channels:** One area mark (ring segment) per category; value on arc length and area, with the centre angle removed; category on colour hue.
- **Shows well:** As accurately as a pie: Skau & Kosara found angle the least important cue in both charts, with arc length and area carrying the reading.
- **Breaks when:** As pie. A very thin ring reads worse than a thicker one (Skau & Kosara's 97 % inner radius condition, cause not established by the authors).
- **D3:** Core: `d3.pie` + `d3.arc().innerRadius(r0).outerRadius(r1)`; `padAngle` on both separates segments. A half ring is `pie.startAngle(-Math.PI/2).endAngle(Math.PI/2)`.
- **Instead:** As pie. Concentric rings for a second level become a sunburst (hierarchy family); rings for separate wholes put the same value on different arc lengths and are better drawn as 100% stacked bars.

## Waffle chart (square pie, gridplot, unit chart)

- **Data:** 1 categorical key + 1 quantitative value as shares or small counts, few categories. Derive cell counts that sum exactly to the grid (commonly 10 × 10 = 100 cells, one cell = 1 %), using largest-remainder rounding.
- **Task:** Identify one part's share of the whole as a countable number; compare the same share across a few small-multiple grids.
- **Mark and channels:** One point or small square mark per unit, in a fixed grid; category on colour hue; value on the count of cells (and so on area).
- **Shows well:** Whole-number percentages, which can be counted instead of estimated; small shares that vanish in a pie. FT: works best on whole numbers and in multiple layout. A square pie read more precisely than pie, donut and stacked bar in Kosara's reanalysis of a 2009 study (secondary source).
- **Breaks when:** Values are fractional (cells cannot show 0.4 %), there are many categories (each becomes an irregular, non-contiguous region whose area must be judged), or parts must be compared with each other: no part has a baseline.
- **D3:** Core, laid out by hand: `d3.range(n)` cells with `x = i % cols`, `y = Math.floor(i / cols)` on two `d3.scaleBand`s; assign categories to consecutive cells. Fill in reading order so each category stays one block.
- **Instead:** A single 100% stacked bar for fractional shares; a sorted bar chart when parts are compared with each other. Both lose the countable units.

## Stacked bar chart (stacked column)

- **Data:** 2 categorical keys + 1 quantitative value (non-negative), or 1 key + several value columns in one unit. From a table: group by (main key, stacked key), sum. Munzner: 10–12 levels for the stacked key, dozens to hundreds for the main key.
- **Task:** Compare totals across the main key, and see how each total is composed. The accurate comparisons are total against total and bottom segment against bottom segment.
- **Mark and channels:** One line mark (bar segment) per (main key, stacked key); value on length; stacked key on colour hue; main key on spatial region. Totals and the first segment are on aligned position, every other segment on unaligned length.
- **Shows well:** Totals; the segment on the baseline; which part dominates a bar.
- **Breaks when:** The reader must compare an upper segment across bars: it floats on a different baseline in each bar, and unaligned length is read substantially worse than aligned position (Cleveland & McGill; confirmed by Talbot et al. and Heer & Bostock). FT: hard to read with more than a few components.
- **D3:** Core: `d3.stack().keys(...)` returns one series per stacked key with `[y0, y1]` per bar; draw rects from `d[0]` to `d[1]` on a `d3.scaleBand`. From tidy rows, feed it `d3.index(data, d => main, d => part)` with a matching `.value`; a missing combination yields NaN, so fill zeros. Negative values need `d3.stackOffsetDiverging`.
- **Instead:** A grouped bar chart or small multiples (one bar chart per stacked key): every part on its own baseline, the total no longer visible. Putting the most important part on the baseline is the cheapest fix.

## 100% stacked bar chart (normalised stacked bar, proportional stacked bar)

- **Data:** As stacked bar, each bar normalised to its own total (a derived share). A single bar is equivalent to a pie (Munzner).
- **Task:** Compare the composition (mix) of several wholes irrespective of their size; compare one part's share across wholes.
- **Mark and channels:** As stacked bar with value as share on length; both the first and the last segment sit on an aligned edge (0 % and 100 %).
- **Shows well:** The two outer parts across bars; a two-part split (one boundary, read on aligned position); many wholes in little space, where the same number of pies would not fit.
- **Breaks when:** Middle segments are compared (unaligned length), or the size of the wholes matters: every bar has the same height, so a whole of 10 and a whole of 10 000 look alike.
- **D3:** Core: `d3.stack().offset(d3.stackOffsetExpand)` normalises each bar to [0, 1]; format the axis with `d3.format(".0%")`. A bar whose total is 0 normalises to NaN.
- **Instead:** A Marimekko when the size of each whole must stay visible; small multiples of bars or a dot plot of shares for accurate comparison of every part; a diverging stacked bar (deviation family) for ordinal parts with a neutral midpoint.

## Marimekko chart (mosaic plot, Mekko, proportional stacked bar with variable width)

- **Data:** 2 categorical keys + 1 quantitative value (often a count). From a table: group by (key 1, key 2), sum or count. Derived: each column's share of the grand total and each segment's share of its column.
- **Task:** Compare the composition of wholes while seeing how large each whole is; summarise the dependency between two categorical attributes.
- **Mark and channels:** One area mark (rectangle) per (key 1, key 2); column width carries the whole's share of the total, segment height the part's share of its column, so area carries the cell's share of the grand total; key 2 on colour hue.
- **Shows well:** Size and proportion together (FT); the largest cells; departure from independence, visible as segment boundaries that do not line up across columns.
- **Breaks when:** Segments are compared across columns: they share no baseline and differ in both width and height, so the reading is an area judgement between rectangles of different aspect ratio. Hard to read with many segments; narrow columns leave no room for labels. Gives an overview, not accurate values (Data Visualisation Catalogue).
- **D3:** Core, by hand: column `x` and width from the cumulative sum of column totals (`d3.cumsum`) on a `d3.scaleLinear`, then `d3.stack().offset(d3.stackOffsetExpand)` inside each column. Alternative: a two-level `d3.hierarchy` from `d3.group` laid out by `d3.treemap().tile(d3.treemapSliceDice)`.
- **Instead:** A 100% stacked bar with the totals in a separate aligned bar chart beside it: two accurate views in place of one compact area view. A heatmap of the two keys shows the same cells with aligned position but puts the value on colour.

## Waterfall chart (bridge chart, cascade, flying bricks)

- **Data:** An ordered list of signed quantitative contributions, optionally with a start and an end total; the order is part of the data (time, or an accounting sequence). Derived: the running total before and after each step.
- **Task:** Identify how each step moves a start value to an end value; compare the size and sign of the contributions.
- **Mark and channels:** One line mark (floating bar) per step, from the running total before it to the running total after it; contribution on length; sign on colour hue and on direction; start and end totals as bars on the zero baseline.
- **Shows well:** Parts of a whole where some components are negative, which a stacked bar or pie cannot draw (FT); the order of the steps; the largest contributor.
- **Breaks when:** Contributions are small against the totals (the bars become slivers once the axis includes zero), or steps of similar size sit far apart: they are compared as unaligned lengths. An arbitrary order of steps reads as a sequence that is not in the data.
- **D3:** Core, by hand: `d3.cumsum` of the contributions gives each bar's end and the previous value its start; rects from `y(Math.max(a, b))` with height `|y(a) - y(b)|` on a `d3.scaleBand`; thin connector lines between consecutive bars carry the running total across.
- **Instead:** A diverging bar chart of the contributions on a common zero baseline: accurate comparison of the steps, without the running total or the end value.

## Funnel chart

- **Data:** An ordered list of stages (ordinal key) + 1 quantitative value per stage, where each stage is a subset of the one before, so values do not increase. Derived: the conversion rate from stage to stage.
- **Task:** Identify the stage with the largest drop; compare what remains at each stage against the start.
- **Mark and channels:** One area mark per stage, centred and stacked top to bottom; value on width (length); stage on vertical order.
- **Shows well:** That the process narrows, and roughly where.
- **Breaks when:** Values are read precisely: centred bars have no common baseline, so both ends of each bar move. Trapezoid segments that interpolate between stages add area that represents no data. The value of interest, the drop between stages, is not encoded by any mark. Stages that are not nested subsets make the shape meaningless.
- **D3:** Core, by hand: one centred rect per stage, width from `d3.scaleLinear`, `x = (W - width) / 2`, rows on a `d3.scaleBand`. Draw rectangles, and print the stage-to-stage rate as a label.
- **Instead:** An ordered bar chart on a common baseline, labelled with the rates: accurate, without the funnel shape. A Sankey (flow family) when the reader needs to see where the dropped items went.

## Parliament chart (hemicycle, arc chart, seat chart)

- **Data:** 1 categorical key (party) + a count of discrete, equal units (seats), with a meaningful order of the categories (left to right). Suits totals up to several hundred seats (rule of thumb).
- **Task:** Identify whether a group or a coalition of adjacent groups passes a threshold (a majority); compare the largest groups.
- **Mark and channels:** One point mark per seat, placed on concentric half-rings; party on colour hue and on angular region. The count is carried by the number of marks and the angle the group spans.
- **Shows well:** Each seat as one unit; the majority line at the vertical; coalitions of neighbouring groups.
- **Breaks when:** Two groups of similar size are compared (angle and area judgement between sectors, no baseline), small groups shrink to a few dots, or the units are not discrete and equal.
- **D3:** Separate module `d3-parliament-chart` 0.0.8, which adds `d3.parliamentChart()` (half circle only): https://cdn.jsdelivr.net/npm/d3-parliament-chart@0.0.8/build/d3-parliament-chart.min.js. By hand: give each concentric row a seat count proportional to its radius, compute every seat's polar position, sort all seats by angle, then assign parties in order so that each party forms a wedge.
- **Instead:** A single stacked bar with a line at 50 %: the majority is read on aligned position, without the seat units. A sorted bar chart for comparing groups.

## Stacked area chart

- **Data:** 1 ordered key (time, many steps) + 1 categorical key + 1 quantitative value, non-negative, with a meaningful sum. From a table: group by (time bin, category), sum; every category needs a value at every time step.
- **Task:** Summarise the trend of the total and each category's share of it over time; compare the total between two times.
- **Mark and channels:** One area mark (layer) per category; time on horizontal position; value on the vertical thickness of the layer; category on colour hue and on stacking order. The total and the bottom layer are on aligned position.
- **Shows well:** The trend of the total (the top edge), the trend of the bottom layer, and which layers dominate.
- **Breaks when:** The trend of an upper layer is read: its baseline is the uneven top of the layers below, so its shape follows theirs, and a change in one layer makes every layer above it wiggle (Byron & Wattenberg). Two layers of equal thickness on different slopes look unequal. Thudt et al. measured no performance advantage for the plain stacked area over streamgraph or ThemeRiver in any condition.
- **D3:** Core: `d3.stack()` as for stacked bars, then `d3.area().x(d => x(d.data.date)).y0(d => y(d[0])).y1(d => y(d[1]))`. Layer order changes the reading: `d3.stackOrderDescending` puts the largest series on the baseline; put the series that matters most there.
- **Instead:** A line chart for few categories: every series on a common baseline, the total not shown unless added as a line. Small multiples of area charts for many categories: each trend readable, comparison across panels harder (data-to-viz).

## 100% stacked area chart (normalised stacked area)

- **Data:** As stacked area, normalised at each time step to the total (a derived share).
- **Task:** Summarise how the mix changes over time; compare the share of the bottom or top category between times.
- **Mark and channels:** As stacked area with thickness carrying share; the bottom and the top layer each have one aligned edge (0 % and 100 %).
- **Shows well:** Shifts in mix; the two outer layers; a two-category split, which is a single boundary on aligned position.
- **Breaks when:** The total matters (growth and decline of the whole are removed), middle layers are read (uneven baseline, as stacked area), or shares are stable: small changes disappear.
- **D3:** Core: `d3.stack().offset(d3.stackOffsetExpand)` + `d3.area`; y domain [0, 1]. A time step whose total is 0 normalises to NaN and breaks the path.
- **Instead:** A line chart of each category's share on a common baseline: accurate per series, the parts no longer visibly sum to the whole.

## Streamgraph (ThemeRiver, stacked graph with a centred baseline)

- **Data:** As stacked area. Suits many layers that start and end at different times; Munzner: hundreds of time keys and dozens to hundreds of layer keys, more than stacked bars because most layers do not span the whole chart.
- **Task:** Summarise when each category swells and fades and how the total develops; locate peaks. A discover or enjoy task on the overall pattern, not a lookup of values.
- **Mark and channels:** One area mark (layer) per category around a moving baseline; time on horizontal position; value on vertical thickness only; category on colour hue. Derived: the baseline offset and the layer order.
- **Shows well:** Bursts and their timing across many series; the overall volume as the silhouette. In Thudt et al. the streamgraph performed best of the static stacked variants for comparing values.
- **Breaks when:** A value is read off: no layer has a flat baseline and the y-axis has no zero, so every reading is an unaligned thickness on a sloped band. Stable proportions without a clear pattern give an uninformative band (data-to-viz). Many thin layers are indistinguishable by hue.
- **D3:** Core: `d3.stack().offset(d3.stackOffsetWiggle).order(d3.stackOrderInsideOut)` (the pairing the D3 docs recommend; `d3.stackOffsetSilhouette` gives the symmetric ThemeRiver baseline), then `d3.area` with a smooth curve such as `d3.curveBasis`. Set the y domain from the min of `d[0]` and max of `d[1]`, and replace the y-axis with a scale bar.
- **Instead:** A stacked area chart when the total must be read against zero; small multiples of area charts, or a horizon chart (change-over-time family), when each series must be read: both lose the single shape of the whole.

## Also in this family

| Chart | Data | Relation to the charts above |
|---|---|---|
| Stacked column over time | time (few, discrete steps) + 1 categorical + 1 quantitative | A stacked bar with time as the main key; the form for few periods, where a stacked area would imply continuity between them |
| Treemap | hierarchy or 1–2 categorical keys + 1 quantitative | Part-to-whole on area for many parts or nested parts; full entry in the hierarchy family |
| Sunburst / nested donut | hierarchy + 1 quantitative | Concentric donuts, one ring per level; hierarchy family |
| Pictogram / isotype chart | 1 categorical + counts of discrete units | A waffle whose cells are icons; in rows it is a unit bar chart on a common baseline |
| Square pie | 1 share | A waffle read as one filled region of a 10 × 10 square |
| Semicircle donut (half donut, gauge) | 1 categorical + 1 quantitative, or 1 share | A donut over 180°; the parliament chart without seat units. Tables-and-values family for the single-value gauge |
| Coxcomb (Nightingale rose, polar area) | 1 categorical or cyclic key + 1 quantitative | Equal angles with value on radius; value is encoded as length but perceived as area, which grows non-linearly (Munzner). Not part-to-whole |
| Grouped bar chart | 2 categorical + 1 quantitative | The side-by-side sibling of the stacked bar: every part on a common baseline, no total. Comparison family |
| Diverging stacked bar (Likert chart) | 1 categorical + ordinal parts + 1 quantitative | A 100% stacked bar shifted so that a neutral midpoint is aligned; `d3.stackOffsetDiverging`. Deviation family |
| Small multiples of area or bar charts | as stacked area or stacked bar | Unstacks the parts into one panel each; the alternative named in most "Instead" lines above |
| ThemeRiver | as streamgraph | The earlier streamgraph form with a baseline symmetric about the centre line (Havre et al.); `d3.stackOffsetSilhouette` |
| Sankey / alluvial | stages + categorical + quantitative | Shows where a funnel's drop-off goes or how a composition regroups between stages; flow family |
| Voronoi treemap | hierarchy + 1 quantitative | Treemap with polygonal cells; hierarchy family |

## Sources

- https://www.cs.ubc.ca/~tmm/talks/vad/VAD-tables.pdf — Munzner's VAD slides: stacked bar, streamgraph, pie/coxcomb and normalised stacked bar idiom boxes, scalability numbers, pie best practices
- https://www.data-to-viz.com/caveat/pie.html — pie caveats: close values, several pies, alternatives
- https://www.data-to-viz.com/graph/stackedarea.html — stacked area: good for the total, poor for single groups, order matters
- https://www.data-to-viz.com/caveat/stacking.html — stacking caveat: unflat baselines, mental subtraction, line chart and small multiples as workarounds
- https://www.data-to-viz.com/graph/streamgraph.html — streamgraph: needs a clear pattern, poor for single groups
- https://raw.githubusercontent.com/Financial-Times/chart-doctor/main/visual-vocabulary/README.md — FT Visual Vocabulary part-to-whole entries (stacked column, proportional stacked bar, pie, donut, gridplot, arc, waterfall)
- https://datavizcatalogue.com/methods/stacked_bar_graph.html — stacked bar: two types, no common baseline for segments
- https://datavizcatalogue.com/methods/marimekko_chart.html — Marimekko: both axes percentage scales, overview only
- https://datavizproject.com/data-type/funnel-chart/ — funnel: progressively decreasing stages
- https://datavizproject.com/data-type/waterfall-chart/ — waterfall: cumulative effect of signed sequential values, aliases
- https://leebyron.com/streamgraph/ and https://leebyron.com/streamgraph/stackedgraphs_byron_wattenberg.pdf — Byron & Wattenberg 2008: legibility issues of stacked graphs, baselines, inside-out ordering
- https://graphicsinterface.org/wp-content/uploads/gi2016-21.pdf — Thudt et al. 2016: readability of stacked area, ThemeRiver and streamgraph
- https://tableau.com/sites/default/files/2023-01/Skau-EuroVis-2016.pdf — Skau & Kosara 2016: angle the least important cue, donut as accurate as pie
- https://datavis.cs.columbia.edu/files/papers/talbot%20-%204%20experiments.pdf — Talbot, Setlur & Anand 2014: confirms Cleveland & McGill's aligned over stacked bar ranking
- https://idl.cs.washington.edu/files/2010-MTurk-CHI.pdf — Heer & Bostock 2010: replication of position over length over angle and area; rectangular area judgements
- https://d3js.org/d3-shape/stack — `d3.stack`, orders, offsets, output format, tidy input via `d3.index`
- https://d3js.org/d3-shape/pie — `d3.pie` defaults (descending sort), angles, use with `d3.arc`
- https://d3js.org/d3-hierarchy/treemap — `d3.treemapSliceDice` for the Marimekko alternative
- https://github.com/dkaoster/d3-parliament-chart — parliament chart module API
