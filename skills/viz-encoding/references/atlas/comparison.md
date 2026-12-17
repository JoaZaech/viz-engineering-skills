# Comparison

A table with one or two categorical keys and one or more quantitative values, where the task is to compare or look up values across the key levels (query: compare or identify; targets: extremes, similarity, outliers). The distinction that splits the family is how the quantity is encoded: position or length on one common scale (bar, dot plot, lollipop, dumbbell, bullet), against area, angle, radius or count on scales that are not aligned (proportional symbol, radial bar, radar, Marimekko, pictogram). The first group is read accurately; the second trades accuracy for range, compactness or familiarity.

## Bar chart (column chart when vertical, barplot)

- **Data:** 1 categorical key + 1 quantitative value, one value per level; dozens to hundreds of levels (Munzner). From an item table: group by the key and aggregate (sum, mean, count).
- **Task:** compare and look up values across the levels of one key; find extremes. The reader compares bar ends against a common baseline.
- **Mark and channels:** one line mark per level; length (and the aligned position of the bar end) carries the value; one spatial region per level, separated along one axis and aligned on the other. Order of the regions is free: by label or by value.
- **Shows well:** pairwise ratios and differences, because every bar starts at one baseline: position on a common scale, the most accurate magnitude channel (Cleveland & McGill 1984, replicated by Heer & Bostock 2010). Adjacent bars are compared more accurately than widely separated ones.
- **Breaks when:** the axis does not start at zero (length then no longer encodes the value); each level holds several observations (one bar per mean hides spread, outliers and group sizes); the levels are left in alphabetical or file order with no meaning.
- **D3:** core: `d3.scaleBand` (key), `d3.scaleLinear` (value), `<rect>`. Keep 0 in the linear domain; set the band domain in the order you want drawn (`d3.groupSort`).
- **Instead:** dot plot when the values sit far from zero and differences are small (gives up the zero-based length); box plot, violin or strip plot when a level holds a distribution (gives up the single summary number).

## Grouped bar (clustered bar, multiset bar, paired column)

- **Data:** 2 categorical keys + 1 quantitative value: an outer key (the groups) and an inner key (the bars in each group). From a table: group by both keys and aggregate.
- **Task:** compare values of the inner key within one group, and one inner level across groups.
- **Mark and channels:** one line mark per key combination; length carries the value, colour hue the inner key, spatial region the outer key.
- **Shows well:** comparisons inside a group: the bars are adjacent and share a baseline.
- **Breaks when:** one inner level must be followed across groups (those bars are separated by the others); the inner key has many levels: the FT vocabulary notes paired columns get harder to read beyond two series, and the Data Visualisation Catalogue advises limiting bars per group.
- **D3:** core: two nested `d3.scaleBand`: `x0` over the outer key, `x1` over the inner key with range `[0, x0.bandwidth()]`. Which key is outer decides which comparison is adjacent.
- **Instead:** dumbbell for two inner levels (gives up the bar length from zero); small multiples of bars for more (gives up adjacency of bars from different inner levels); stacked bar when the group totals matter more than the parts.

## Dot plot (Cleveland dot plot)

- **Data:** 1 categorical key + 1 or more quantitative values on the same scale; as many levels as a bar chart.
- **Task:** compare and look up values across levels; with several values per row, compare series within a row.
- **Mark and channels:** one point mark per value; position on a common scale carries the value, the row carries the key, colour hue or shape a second key. A light guide line per row ties the point to its label.
- **Shows well:** the same position judgement as a bar chart without the filled length, so the axis may start away from zero and small differences between large values become visible; several points fit on one row.
- **Breaks when:** readers need the part-to-whole sense that a bar from zero gives; points in a row coincide and overplot; more than a few series share a row and hue can no longer separate them.
- **D3:** core: `d3.scalePoint` (or `scaleBand` + `bandwidth()/2`) for rows, `d3.scaleLinear`, `<circle>`. Draw the row guide lines first so points sit on top.
- **Instead:** bar chart when the zero baseline is meaningful and should be seen; strip plot or beeswarm when each row holds many observations, not a few named series.

## Lollipop chart

- **Data:** 1 categorical key + 1 quantitative value, sorted.
- **Task:** as the bar chart: compare and look up values, find extremes.
- **Mark and channels:** a point mark at the value plus a thin line back to the baseline; position of the point carries the value, the line repeats it as length.
- **Shows well:** many levels with similar, large values, where a wall of thick bars produces a Moiré effect (From Data to Viz); the dot draws the eye to the value.
- **Breaks when:** the levels are unsorted (harder to read than bars in the same state, per From Data to Viz); the value is read from the dot's centre, which is less sharp than a bar's edge; a level holds several observations.
- **D3:** core: `scaleBand`/`scalePoint`, `scaleLinear`, one `<line>` and one `<circle>` per level. The FT vocabulary notes the axis need not start at zero, though zero is preferable.
- **Instead:** bar chart when the order must stay unsorted; dot plot when the baseline is not meaningful (drops the stem).

## Dumbbell (connected dot plot, range plot, gap chart, DNA chart)

- **Data:** 1 categorical key + 2 quantitative values on the same scale (two groups, two time points, min and max). From a long table: pivot the two-level key into two columns; derive the gap.
- **Task:** compare the gap between two values across levels (derive difference, then compare); find the largest and smallest gaps.
- **Mark and channels:** two point marks per row joined by a line mark; position on a common scale carries each value, the line's length carries the difference, colour hue tells the two ends apart.
- **Shows well:** the size and direction of each gap, and where each gap sits on the scale; less cluttered than a grouped bar for two subgroups (From Data to Viz).
- **Breaks when:** the two values are nearly equal (the points overlap and the direction is lost); the gaps are much smaller than the spread of positions across rows; more than two or three points per row turn it into a dot plot.
- **D3:** core: `scalePoint` for rows, `scaleLinear`, one `<line>` and two `<circle>` per row. Sort rows by the gap or by one end; the choice decides which pattern is visible.
- **Instead:** diverging bar of the derived difference when only the gap matters (gives up the absolute values); slope chart when the two values are two time points and rank changes matter; arrow plot when direction must survive overlapping ends.

## Paired bar (back-to-back bar, butterfly chart, population pyramid)

- **Data:** 1 categorical or ordinal key + 2 quantitative values with the same unit, one per group (the pyramid: ordinal age band × two sexes).
- **Task:** summarise the shape of two profiles over an ordered key and compare the two shapes; similarity between the two sides.
- **Mark and channels:** two line marks per level sharing a central baseline and growing in opposite directions; length carries the value, side and hue carry the group.
- **Shows well:** the silhouette of each side along an ordered key (a wide base against a wide top in a population pyramid); comparisons within one side.
- **Breaks when:** the task is to compare left with right at one level: the two bars run in opposite directions, so it is an unaligned length judgement; the two sides use different scales.
- **D3:** core: one `scaleBand` for the key and two `scaleLinear` with the same domain and mirrored ranges meeting at the centre. Label both axes with positive numbers.
- **Instead:** dumbbell or grouped bar when the per-level difference is the task (gives up the two silhouettes); overlaid outlines on one side when the shapes must be compared directly.

## Bullet chart (bullet graph)

- **Data:** per measure: one featured quantitative value, one or two comparative values (target, last year) and two to five ordered qualitative ranges (Few's specification: at most five, ideally three).
- **Task:** identify one measure's state against its target and its qualitative band; with several stacked bullets, compare attainment across measures.
- **Mark and channels:** a line mark (bar) whose length carries the featured value; a short perpendicular line mark whose position carries the target; background area marks whose luminance of one hue carries the ordered ranges.
- **Shows well:** value against target and against the bands on one linear scale, in a small footprint; Few designed it to replace dashboard gauges.
- **Breaks when:** the scale starts above zero while the measure is still drawn as a bar (the specification says to switch to a dot or X); the bands use distinct hues that colour-blind readers cannot order; stacked bullets with different units are compared by bar length.
- **D3:** core, built by hand: `scaleLinear`, layered `<rect>` for ranges (widest first), a thinner `<rect>` for the measure (about one third of the band height in Few's specification) and a `<line>` for the target.
- **Instead:** bar with a target tick when no qualitative ranges exist; a table cell with value and delta when the reader needs the number, not the picture.

## Radial bar (circular barplot; radial column; racetrack chart)

- **Data:** 1 categorical key + 1 quantitative value; the key is ideally cyclic (hours, months) or has very many levels.
- **Task:** summarise a pattern around a cycle or across many levels; not precise comparison.
- **Mark and channels:** two forms. Circular barplot: bars radiate from an inner circle, angle carries the key and radial length the value. Racetrack form: concentric rings, each bar is an arc whose angle carries the value.
- **Shows well:** a periodic pattern whose start and end meet; a long list in a compact square (From Data to Viz: only with many levels, more than about 40, and an obvious pattern).
- **Breaks when:** values must be compared: bars are not parallel and share no straight baseline, and angles are read less precisely than lengths (Munzner, citing Diehl et al. 2010). In the racetrack form an outer bar is longer than an inner bar of the same value. A small inner circle makes bars wedge-shaped and inflates large values.
- **D3:** core: `d3.scaleBand` over `[0, 2π]`, `d3.scaleRadial` for the radius, `d3.arc` per bar. `scaleRadial` squares the range internally so wedge area stays proportional to the value; From Data to Viz advises an inner radius above half the outer radius.
- **Instead:** sorted bar or lollipop (gives up the compact, cyclic layout); a line over the cycle when the pattern, not the levels, is the target.

## Radar chart (spider chart, star plot, web chart)

- **Data:** several quantitative attributes (one axis each) for few items; each attribute normalised to a shared range. From a table: one row per item, scale each column.
- **Task:** summarise an item's profile across attributes and compare a few profiles; outliers and similarity between items.
- **Mark and channels:** one closed line (or area) mark per item; the axes are arranged radially and position along each axis carries one attribute; hue carries the item.
- **Shows well:** a profile that is uniformly larger or smaller than another, and a single attribute that sticks out; cyclic attributes.
- **Breaks when:** values are compared across axes (positions on non-parallel, unaligned scales); the polygon's shape depends on the arbitrary axis order; filled area grows with the square of the values and overstates differences; more than a couple of items occlude each other.
- **D3:** core: `d3.lineRadial().curve(d3.curveLinearClosed)`, `scalePoint`/`scaleBand` over `[0, 2π]` for the axes, one `scaleLinear` per axis for the radius. Angle 0 is at 12 o'clock and runs clockwise.
- **Instead:** parallel coordinates for many items or differing scales (gives up the closed shape); small multiples of bars or lollipops, one panel per item, for accurate reading.

## Marimekko (mosaic plot, variable-width bar, Mekko)

- **Data:** 2 categorical keys + 1 quantitative value (a count or sum for each combination). From a table: group by both keys and sum.
- **Task:** summarise how the parts of one key split within each level of the other, with each level's share of the total; dependency between two categorical attributes.
- **Mark and channels:** one area mark per key combination; column width carries the first key's share of the total, segment height the second key's share within the column, so area carries the cell value; hue carries the second key.
- **Shows well:** the large cells and the overall imbalance; whether the split inside columns changes from column to column.
- **Breaks when:** segments must be compared: only the bottom (and top) row shares a baseline, the rest are unaligned and differ in both width and height; thin columns or many segments leave no room for labels.
- **D3:** core: `d3.treemap().tile(d3.treemapSliceDice)` on `d3.hierarchy(d3.group(data, a, b))`, as in the Observable example; or two cumulative sums by hand. Axis labels for widths are added by hand.
- **Instead:** 100% stacked bar when column totals are not needed (gives up width); heatmap of the two keys when exact shares matter less than the pattern; grouped bar for accurate cell comparison.

## Pictogram (isotype chart, pictorial unit chart)

- **Data:** counts for a few categories; small whole numbers of units, where each icon stands for one unit or a fixed multiple.
- **Task:** present and compare a few counts; consume: enjoy.
- **Mark and channels:** one point mark (an icon) per unit, repeated in a row or grid; the number of icons and the row's length carry the count, the icon shape or hue the category.
- **Shows well:** small counts that readers can count or subitise; Haroz, Kosara & Franconeri (2015) found stacked icons were read as fast as bars and remembered better than plain shapes.
- **Breaks when:** counts are large and icons can no longer be counted; values need partial icons; icons are scaled in size instead of repeated (turns a length reading into an area reading); a decorative background image is added (distracting in the same study).
- **D3:** core, layout by hand: `d3.range(n)` to one `<use>` or `<path>` per unit, placed at `(i % cols, Math.floor(i / cols))`. Keep icon width equal across categories so row length stays comparable.
- **Instead:** bar chart for large or fractional values (gives up the literal units); waffle chart when the count is a share of a whole.

## Proportional symbol (proportional area chart, bubble comparison)

- **Data:** 1 categorical key + 1 quantitative value, values spanning a wide range.
- **Task:** compare magnitudes roughly: which is bigger, and by about how much.
- **Mark and channels:** one point mark per level, usually a circle; area carries the value, position only separates the marks, hue may carry a group.
- **Shows well:** values several orders of magnitude apart that would leave most bars invisible on a linear axis.
- **Breaks when:** differences are small: area is a less accurate magnitude channel than position or length; the radius, not the area, is made proportional to the value, which overstates large values.
- **D3:** core: `d3.scaleSqrt` for the radius, `<circle>`; pack them with `d3.packSiblings` or a `d3.forceSimulation` with `forceCollide`, or lay them out on a line by hand. Print the values: readers cannot recover them from area.
- **Instead:** bar chart on a log scale, or a dot plot (gives up the visible sense of sheer size); table when the exact numbers are the point.

## Small multiples (trellis, lattice, facets, panel chart)

- **Data:** any chart's data plus one categorical key to split on (or two, for rows and columns).
- **Task:** compare the same pattern across the levels of the split key; similarity and outliers among panels.
- **Mark and channels:** a technique, not a mark: the same chart repeated once per level; spatial region carries the split key, and every panel shares scales and axes.
- **Shows well:** many series or groups without occlusion; each panel is read as one shape against its neighbours.
- **Breaks when:** panels use independent scales (shapes compare, magnitudes do not); values must be compared precisely between panels (position on unaligned scales); panels become too small to hold their marks.
- **D3:** core, by hand: `d3.group` by the split key, one `<g transform="translate(...)">` per level placed with two `scaleBand`s, shared scales built once from the full data.
- **Instead:** one chart with superimposed series when there are few and direct comparison matters (risks occlusion); a heatmap when panels would be single rows of values.

## Also in this family

| Chart | Data | Relation to the charts above |
|---|---|---|
| Stacked bar | 2 cat + 1 quant | Grouped bar with the inner bars on top of each other: totals aligned, parts not. See composition |
| Arrow plot | 1 cat + 2 quant (before, after) | Dumbbell with an arrowhead in place of the second dot; direction survives when ends are close |
| Range bar (floating bar, span chart) | 1 cat + min and max | Dumbbell drawn as one bar from low to high; emphasises the extent, not the end points |
| Dot strip plot | 1 cat + many quant values per level | Dot plot with one point per observation, not per level. See distribution |
| Bar with error bars | 1 cat + estimate + interval | Bar or dot plot plus an interval mark. See uncertainty |
| Nightingale rose (coxcomb, polar area) | 1 cyclic cat + 1 quant | Radial bar with equal angles and value on the radius; wedge area exaggerates large values unless the radius is square-rooted |
| Wind rose | direction (binned, cyclic) + quant | Radial stacked bar over compass directions |
| Parallel coordinates | several quant attributes, many items | Radar with the axes laid out in parallel. See multivariate |
| Heatmap | 2 cat + 1 quant | Grouped bar with value on colour instead of length: scales to many levels, loses precision |
| Waffle chart | shares of a whole in unit cells | Pictogram on a fixed grid for part-to-whole. See composition |
| Slope chart | 1 cat + 2 quant (two states) | Dumbbell turned so the two states are the x positions. See ranking |
| Bubble chart | 2 quant + 1 quant on size | Proportional symbol with x and y positions. See relationship |
| Proportional symbol map | positions + 1 quant | Proportional symbol placed by geography. See spatial |

## Sources

- https://www.cs.ubc.ca/~tmm/talks/vad/VAD-tables.pdf — Munzner's idiom slides: bar chart data, mark, channels, task and scalability; radial layout limits
- https://www.cs.ubc.ca/~tmm/courses/436V-20/slides/tables.pdf — Munzner course slides, same idiom boxes
- https://idl.cs.washington.edu/files/2010-MTurk-CHI.pdf — Heer & Bostock 2010: replication of Cleveland & McGill's ranking; area judgements
- https://datavis.cs.columbia.edu/files/papers/talbot%20-%204%20experiments.pdf — Talbot, Setlur & Anand 2014: adjacent versus separated bars, aligned versus stacked
- https://www.data-to-viz.com/graph/barplot.html — bar chart definition, sorting, several values per group
- https://www.data-to-viz.com/graph/lollipop.html — lollipop, Moiré effect, dumbbell for two subgroups
- https://www.data-to-viz.com/graph/circularbarplot.html — circular barplot: inner radius, number of levels
- https://www.data-to-viz.com/caveat/circular_bar_yaxis.html — inner radius distortion
- https://www.data-to-viz.com/caveat/spider.html — radar chart problems and alternatives
- https://www.data-to-viz.com/caveat/order_data.html — ordering categories
- https://www.data-to-viz.com/caveat/error_bar.html — bars hiding distributions
- https://www.data-to-viz.com/caveat/cut_y_axis.html — zero baseline for bars, not for dots and lines
- https://raw.githubusercontent.com/Financial-Times/chart-doctor/main/visual-vocabulary/README.md — FT Visual Vocabulary, Magnitude section
- https://www.perceptualedge.com/articles/misc/Bullet_Graph_Design_Spec.pdf — Few's bullet graph specification
- https://datavizcatalogue.com/methods/bullet_graph.html — bullet graph parts
- https://datavizcatalogue.com/methods/radial_bar_chart.html — racetrack form: outer bars longer
- https://datavizcatalogue.com/methods/marimekko_chart.html — Marimekko structure and flaws
- https://datavizcatalogue.com/methods/radar_chart.html — radar chart flaws
- https://datavizcatalogue.com/methods/multiset_barchart.html — grouped bar limits
- https://datavizcatalogue.com/methods/pictogram.html — pictogram guidance
- https://datavizcatalogue.com/methods/population_pyramid.html — population pyramid structure
- https://en.wikipedia.org/wiki/Radar_chart — radar limitations (area, axis order)
- https://en.wikipedia.org/wiki/Small_multiple — small multiples definition and limits
- https://en.wikipedia.org/wiki/Dot_plot_(statistics) — Cleveland dot plot
- https://www.datawrapper.de/academy/how-to-create-a-range-plot — range plot (dumbbell) purpose
- https://datavizproject.com/data-type/dumbbell-plot/ — dumbbell aliases and uses
- https://eagereyes.org/blog/2015/isotype-visualization — summary of Haroz, Kosara & Franconeri 2015
- https://d3js.org/d3-scale/band — `scaleBand`
- https://d3js.org/d3-scale/linear — `scaleRadial`
- https://d3js.org/d3-shape/curve — `curveLinearClosed`
- https://observablehq.com/@d3/marimekko-chart — Marimekko with `treemapSliceDice` (notebook source read)
- https://observablehq.com/@d3/radial-stacked-bar-chart/2 — radial bars with `arc`, `scaleRadial` (notebook source read)
