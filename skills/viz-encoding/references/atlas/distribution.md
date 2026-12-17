# Distribution

A designer comes here with one quantitative attribute, alone or split by a categorical or ordinal attribute, and a task whose target is the distribution, its extremes or its outliers (summarize the shape, compare the shapes of groups, identify unusual items). Two quantitative attributes with too many items for a scatterplot also land here. The charts split by how much they aggregate: **raw** (one mark per item: strip, beeswarm), **binned** (counts per interval: histogram, hexbin), **smoothed** (a density estimate: density, violin, ridgeline, contour) and **summarized** (a few quantiles: box, letter-value). Aggregation buys scale and costs detail, and every binned or smoothed chart has one free parameter (bin width or bandwidth) that changes the shape the reader sees.

## Histogram

- **Data:** 1 quantitative attribute; any item count from a few dozen upwards (rule of thumb). From a table: derive an ordered bin attribute from the value, count items per bin.
- **Task:** Summarize the distribution of one attribute: where values concentrate, modes, skew, gaps, extremes.
- **Mark and channels:** One area mark (bar) per bin; horizontal position and width = bin interval, length on a common baseline = count. Bars touch because the axis is continuous.
- **Shows well:** Counts per bin, read as aligned length; modes, gaps and "comb" patterns from rounded values (data-to-viz).
- **Breaks when:** The bin width is wrong: wide bins hide modes and spikes, narrow bins turn noise into shape, and one width never proves a shape. Overlaying more than 3–4 groups (data-to-viz) occludes; unequal bin widths make length stop meaning count.
- **D3:** Core: `d3.bin().value().domain().thresholds()`, each bin an array with `x0`, `x1`. The default `d3.thresholdSturges` oversmooths large samples (Hyndman); pass `x.ticks(n)`, `d3.thresholdFreedmanDiaconis` or `d3.thresholdScott`, and set `.domain(x.domain())` so bins align with the axis.
- **Instead:** ECDF when the bin choice is contested (no parameter, but modes become slope changes). Box plots or violins for more than 3–4 groups (lose the counts).

## Density plot (KDE, kernel density estimate)

- **Data:** 1 quantitative attribute, continuous; enough items that a smooth estimate is honest (a few dozen at least, rule of thumb). Derived: density at a grid of x values from a kernel and a bandwidth.
- **Task:** Summarize the shape of a distribution; compare the shapes of 2–4 groups overlaid on one axis.
- **Mark and channels:** One area or line mark per group; horizontal position = value, vertical position = estimated density; colour hue = group.
- **Shows well:** Shape, modes and skew without bin-edge artefacts; overlaid outlines of a few groups compare on a common scale.
- **Breaks when:** The bandwidth is wrong (same failure as bin width, and less visible to the reader). The curve leaks past hard bounds (negative durations, values above 100%), hides the item count, and smooths a small sample into a shape it does not have. More than about 3–4 overlaid groups clutter (data-to-viz).
- **D3:** Core has no 1D KDE. By hand: for each of ~100 `x.ticks()` values compute `d3.mean(data, v => K((x - v) / h)) / h` with a Gaussian or Epanechnikov kernel `K`, then draw with `d3.area()` or `d3.line()`. Clamp the grid to the data's real bounds.
- **Instead:** Histogram when counts or bounds matter (shows binning artefacts openly). Ridgeline or violins for many groups.

## Cumulative distribution (ECDF, cumulative curve)

- **Data:** 1 quantitative attribute, any item count; optionally a categorical attribute with a few levels. Derived: sort the values; the i-th of n gets cumulative share i/n.
- **Task:** Identify a quantile or the share of items below a threshold; compare whole distributions of a few groups without choosing a bin width.
- **Mark and channels:** One line mark (step) per group; horizontal position = value, vertical position = cumulative share (0–1); colour hue = group.
- **Shows well:** Any quantile and any "share below x" read directly as position on a common scale. No binning or smoothing parameter; every item contributes a step. A consistently lower curve means larger values throughout.
- **Breaks when:** The task is the shape: modes appear only as changes of slope, which readers judge poorly (tilt ranks below position). Curves crowd together near 0 and 1, so tail differences vanish; untrained readers find it unfamiliar.
- **D3:** Core: `d3.sort(values)`, map to `[v, (i + 1) / n]`, draw with `d3.line().curve(d3.curveStepAfter)`. Prepend a point at share 0 so the first step is drawn.
- **Instead:** Histogram or density for shape (adds a parameter). A complementary CDF (1 − share) on a log axis when the upper tail is the question.

## Box plot (box-and-whisker)

- **Data:** 1 quantitative attribute across 1 categorical or ordinal attribute; many groups fit. Derived per group: median, quartiles, whisker ends, items beyond the whiskers. Below n ≈ 200 per group the tails cannot be estimated in more detail than the box plot gives (Hofmann et al.).
- **Task:** Compare the centre and spread of many groups; identify outliers per group.
- **Mark and channels:** Per group a composite glyph: area mark spanning the quartiles, a line at the median, line marks (whiskers) to the most extreme items within 1.5 × IQR of the box, point marks beyond. Position on a common scale carries all five values; the box's other dimension carries nothing.
- **Shows well:** Medians and quartiles of many groups compared as aligned positions in little space; skew from an off-centre median.
- **Breaks when:** The distribution is multimodal (two clusters draw the same box as one) or the groups differ in size (n is not shown) (data-to-viz). On large data the whisker rule flags about 0.7% of a Gaussian sample, so "outliers" grow linearly with n and become a smear (Hofmann et al.).
- **D3:** Core: `d3.group` by category, `d3.quantile` (R-7 method) for quartiles, `scaleBand` for the group axis. Whiskers end at the furthest datum inside the fence, not at the fence itself.
- **Instead:** Overlay a jittered strip for small n, or use a violin for large n (both show modality; the violin adds a bandwidth). Letter-value plot above about 10,000 items per group.

## Violin plot

- **Data:** 1 quantitative attribute across 1 categorical or ordinal attribute; groups large enough for a density estimate. Derived: one KDE per group.
- **Task:** Compare the shapes of several groups' distributions, including modality, alongside their rank order.
- **Mark and channels:** One area mark per group; position along the value axis = value, width (mirrored about the group's centre line) = density. A median point or thin box is often drawn inside.
- **Shows well:** Bimodality and skew that a box hides (data-to-viz); many groups side by side, most readable when sorted by median.
- **Breaks when:** Samples are small (the KDE invents a shape) or group sizes differ and are not labelled. Width is an unaligned, mirrored length, so densities cannot be compared precisely between groups; the estimate smooths past data bounds.
- **D3:** Core, by hand: KDE per group (see Density plot), then `d3.area().x0(d => -w(d.density)).x1(d => w(d.density)).y(d => y(d.value))` inside a `<g>` translated to the group's band. Decide whether `w` shares one domain across groups (areas comparable) or is normalised per group (shapes comparable).
- **Instead:** Box plot with jitter for small samples (data-to-viz). Raincloud when raw items must stay visible. Ridgeline when there are many ordered groups.

## Strip plot (jitter plot, dot strip plot)

- **Data:** 1 quantitative attribute across 1 categorical attribute; tens to a few hundred items per group (rule of thumb).
- **Task:** Summarize the distribution while keeping every item visible; identify or locate individual items, gaps and outliers; see group sizes.
- **Mark and channels:** One point mark per item; position on the value axis = value; position within the group's band = random offset (jitter) that encodes nothing; colour hue free for another attribute.
- **Shows well:** Sample size, gaps, clusters and single outliers; nothing is aggregated, so nothing is hidden by a parameter.
- **Breaks when:** Points overplot: without jitter, equal values stack on one spot (FT); with jitter, dense regions still merge and local density is misread. The random offset can be mistaken for data and changes on every render.
- **D3:** Core: `scaleBand` for groups plus an offset from `d3.randomUniform.source(d3.randomLcg(seed))(-w, w)` so the layout is reproducible. Use fill opacity below 1 so overlaps darken.
- **Instead:** Beeswarm when points must not overlap (needs more width). Violin or box at large n (loses the items).

## Beeswarm plot (swarm plot)

- **Data:** 1 quantitative attribute, optionally across 1 categorical attribute; up to a few hundred items per swarm at normal dot sizes (rule of thumb).
- **Task:** As the strip plot, with local density readable: summarize distribution and identify individual items in one view.
- **Mark and channels:** One point mark (circle) per item; position on the value axis = value; the cross-axis offset is computed so circles touch but do not overlap, so the swarm's width at a value shows the item count there.
- **Shows well:** Every item is separately visible and hoverable; the outline reads as a histogram; colour or size can carry a second attribute per item.
- **Breaks when:** There are too many items for the width: the swarm overflows its band, or dots shrink below a usable size. Force-based layouts move points off their true value to resolve collisions. The offset is not data, but readers may read it as such.
- **D3:** Core. Approximate: `d3.forceSimulation` with `forceX(d => x(d.value)).strength(1)`, `forceY(centre)`, `forceCollide(r + pad)`, stopped and advanced with `simulation.tick(n)`; value positions drift. Exact: by hand, sort by x and give each circle the smallest offset that does not intersect circles already placed. The `d3-beeswarm` npm module targets d3 v3/v4 only.
- **Instead:** Wilkinson dot plot or histogram when counts matter more than items. Jittered strip or violin when n is too large.

## Ridgeline plot (joyplot)

- **Data:** 1 quantitative attribute across 1 ordinal or categorical attribute with many levels (below about 6 groups other distribution charts serve better, data-to-viz); often the levels are time periods. Derived: a KDE or histogram per level.
- **Task:** Compare distribution shapes across many groups; summarize the trend of a distribution along an ordered attribute.
- **Mark and channels:** One area mark per group; horizontal position = value, height above the group's own baseline = density; baselines are stacked vertically in group order and the areas partly overlap.
- **Shows well:** A shift or change of shape across many ordered groups in compact space, when there is a clear pattern to see (data-to-viz).
- **Breaks when:** There is no clear pattern or the order is arbitrary: overlapping ridges occlude the rows behind them and the plot becomes clutter (data-to-viz). Densities sit on unaligned baselines, so heights do not compare across rows; bandwidth applies as for any KDE.
- **D3:** Core, by hand: KDE per group, `scalePoint` or `scaleBand` for baselines, one `d3.area()` per group with a height scale whose range exceeds the row step (the overlap factor). Draw rows top to bottom so nearer ridges cover farther ones; give each area an opaque or near-opaque fill.
- **Instead:** Small-multiple histograms (no occlusion, more space). Box plots or violins on a common axis when quantile comparison matters more than shape.

## Raincloud plot

- **Data:** 1 quantitative attribute across 1 categorical attribute with a few levels; tens to a few hundred items per group (rule of thumb), since the raw points are drawn.
- **Task:** Compare groups at three levels in one view: shape of the distribution, summary quantiles, and individual items with their count.
- **Mark and channels:** Three layers on one value axis per group: a half-violin (area, width = density), a box plot or median with interval, and a jittered strip of point marks.
- **Shows well:** Answers each of the box plot's omissions (modality, sample size) without removing its quantiles (data-to-viz).
- **Breaks when:** There are many groups (each takes roughly three charts' width) or many items (the strip overplots and only repeats the density). The same information is encoded three times, which costs space and ink for no new attribute.
- **D3:** Core, composed by hand: the Violin, Box plot and Strip plot builds in one translated `<g>` per group, with the area drawn on one side only (`x0` fixed at the centre line).
- **Instead:** Violin with an inner box at large n. Beeswarm alone at small n.

## Letter-value plot (boxen plot)

- **Data:** 1 quantitative attribute across 1 categorical attribute, large groups (n ≈ 10,000–100,000, Hofmann et al.). Derived: letter values, i.e. the median, fourths, eighths, sixteenths and so on.
- **Task:** Compare tail behaviour of large groups; identify the true outliers among many extreme but expected values.
- **Mark and channels:** Nested area marks per group, one box per letter-value pair, narrowing (and often lightening) as they move outwards; position on a common scale = quantile; point marks for items beyond the last box.
- **Shows well:** Quantiles beyond the quartiles, drawn only as deep as the sample estimates them reliably; with the rule k = ⌊log₂ n⌋ − 3 boxes, 5–8 items per tail remain as labelled outliers (Hofmann et al.).
- **Breaks when:** Groups are small (few boxes; a box plot says the same). Box width encodes depth, not density, so it can be mistaken for a violin's width. Still blind to modes inside a box.
- **D3:** Core, by hand: for depth i = 1…k take `d3.quantile(sorted, 1 / 2 ** i)` and its mirror `1 - 1 / 2 ** i`, draw rects widest-first; no layout module exists.
- **Instead:** Box plot below a few hundred items per group. Violin when modality matters more than tail quantiles.

## Population pyramid (back-to-back histogram)

- **Data:** 1 ordinal attribute of bins (age bands) × 1 categorical attribute with exactly 2 levels × 1 quantitative count or share. From a table of items: bin the quantitative attribute, group by (bin, group), count.
- **Task:** Summarize the shape of a population's distribution; compare two groups bin by bin; compare whole shapes between pyramids.
- **Mark and channels:** One area mark (bar) per bin and group; vertical position = bin; length from a shared central axis = count, one group extending left and the other right; colour hue = group.
- **Shows well:** The overall silhouette, which carries known readings (wide base: high fertility and mortality; narrow base: ageing population) (Data Visualisation Catalogue). Each side alone is an aligned bar chart.
- **Breaks when:** The task is the difference between the two groups within a bin: the two bars point in opposite directions, so the comparison is between unaligned lengths. Only two groups fit.
- **D3:** Core: two `scaleLinear` with mirrored ranges that share one domain maximum, and a `scaleBand` for the bins; `d3.bin` or `d3.rollup` for the counts. Label both halves' axes with positive numbers.
- **Instead:** Overlaid outlines (frequency polygons) or grouped bars on one baseline for exact group-to-group comparison (loses the silhouette).

## Hexbin and 2D histogram (binned scatterplot)

- **Data:** 2 quantitative attributes; item counts too high for a scatterplot (the page says "useful only if sample size is huge", data-to-viz). Derived: a 2D bin key per item, count per bin.
- **Task:** Summarize the joint distribution of two attributes: where items concentrate, clusters, correlation under overplotting.
- **Mark and channels:** One area mark per bin (hexagon or square); position in both directions = bin; colour luminance (sequential) = count. A variant sizes the hexagon by count.
- **Shows well:** Dense regions and multiple clusters that overplotting hides in the scatterplot.
- **Breaks when:** The bin size is wrong (as for the histogram, in two dimensions). Count rides on luminance, a low-ranked magnitude channel, so only coarse levels are read; single outliers vanish into the palest bins; skewed counts need a log or quantile colour scale.
- **D3:** Hexbin needs `d3-hexbin`, not in the bundle: `https://cdn.jsdelivr.net/npm/d3-hexbin@0.2.2/build/d3-hexbin.min.js` (HTTP 200), `d3.hexbin().x().y().radius().extent()`, bins carry `x`, `y` and `length`. It bins in pixel space, so pass scaled coordinates. Square bins: core, `d3.rollup` on `Math.floor(x / w), Math.floor(y / h)`.
- **Instead:** Scatterplot with small, translucent points while overplotting is moderate (keeps items). Density contours for a smooth read of the same structure.

## 2D density and contour plot

- **Data:** 2 quantitative attributes, many items. Derived: a 2D kernel density estimate on a grid, then contour polygons at chosen density thresholds.
- **Task:** Summarize the joint distribution; locate modes and the outline of clusters; compare the joint distributions of two or three groups as overlaid contour lines.
- **Mark and channels:** One area mark per threshold, nested (containment); position = the two attributes; colour luminance = density level, or unfilled line marks so groups can overlap.
- **Shows well:** Location, number and extent of modes; smooth structure that reads faster than a field of bins.
- **Breaks when:** Bandwidth is wrong (oversmoothing merges clusters, undersmoothing draws islands around single points). Contours suggest a continuous surface over regions with no data, and density values have no intuitive unit. With few items a scatterplot is more honest (data-to-viz).
- **D3:** Core: `d3.contourDensity().x().y().size([w, h]).bandwidth().thresholds()` returns GeoJSON MultiPolygons with `.value`; draw with `d3.geoPath()` and no projection. Inputs, bandwidth (default ≈ 20.5) and `size` (default 960 × 500) are in pixels; `value` is points per square pixel.
- **Instead:** Hexbin when counts must be readable per region (no smoothing assumption). Scatterplot plus marginal histograms when items are few.

## Also in this family

| Chart | Data | Relation to the charts above |
|---|---|---|
| Rug plot | 1 quant | A strip plot with tick marks and no jitter, drawn on the margin of a density plot or scatterplot to show where the items are. |
| Barcode plot | 1 quant across 1 cat | A strip plot with thin vertical line marks; overlaps darken, and single highlighted items stand out (FT). |
| Wilkinson dot plot | 1 quant, small to moderate n | A histogram of stacked point marks, one per item; bins are placed by the data ("dotdensity") or fixed ("histodot"), and dot diameter acts as the bandwidth. Basis of the quantile dot plot (see uncertainty.md). |
| Stem-and-leaf plot | 1 quant, small n | A text histogram: the leading digits label the bin and each item's next digit is its mark, so the raw values stay readable. |
| Frequency polygon | 1 quant, binned | A histogram drawn as a line through the bin counts; several groups overlay without occlusion. |
| Mirror histogram | 1 quant × 2 groups | Two histograms sharing an axis, one flipped below it; a population pyramid rotated. |
| Sina plot | 1 quant across 1 cat | A strip plot whose jitter width follows the local density, so the cloud has the outline of a violin. |
| Bean plot | 1 quant across 1 cat | A violin with one line mark per item inside it; a precursor of the raincloud. |
| Q–Q plot | 2 samples, or 1 sample + a reference distribution | Quantiles of one against quantiles of the other as point marks; departures from the diagonal show where two distributions differ. |
| Lorenz curve | 1 quant (a share-able amount) | A cumulative curve of the share of the total held by the bottom x% of items; shows inequality (FT "cumulative curve"). |
| Joint / marginal plot | 2 quant | A scatterplot, hexbin or contour plot with a histogram or density of each attribute on its margins; restores the univariate distributions that overplotting hides. |
| Surface plot | 2 quant, many items | The 2D density drawn as height in 3D; occlusion and perspective distort it, and a contour plot shows the same grid flat. |

## Sources

- https://www.data-to-viz.com/caveat/boxplot.html — what box plots hide; jitter, violin and raincloud as remedies
- https://www.data-to-viz.com/caveat/bin_size.html — effect of histogram bin width
- https://www.data-to-viz.com/graph/histogram.html — histogram uses, the 3–4 group limit, mirror histogram
- https://www.data-to-viz.com/graph/density.html — bandwidth caveat, limit on overlaid groups
- https://www.data-to-viz.com/graph/violin.html — violin uses, sample-size and ordering advice
- https://www.data-to-viz.com/graph/ridgeline.html — group counts, overlap and ordering for ridgelines
- https://www.data-to-viz.com/graph/density2d.html — hexbin, 2D histogram, contour and surface variants and caveats
- https://www.data-to-viz.com/caveat/overplotting.html — remedies for overplotting, marginal distributions
- https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md — FT Visual Vocabulary distribution category (dot strip, barcode, cumulative curve, pyramid)
- https://datavizcatalogue.com/methods/histogram.html — what a histogram shows
- https://datavizcatalogue.com/methods/box_plot.html — box plot anatomy and readings
- https://datavizcatalogue.com/methods/violin_plot.html — violin anatomy
- https://datavizcatalogue.com/methods/population_pyramid.html — pyramid structure and shape readings
- https://vita.had.co.nz/papers/letter-value-plot.pdf — Hofmann, Kafadar & Wickham: box plot outlier rate, letter values, stopping rule
- https://robjhyndman.com/papers/sturges.pdf — Hyndman: Sturges' rule oversmooths
- https://en.wikipedia.org/wiki/Empirical_distribution_function — ECDF definition
- https://en.wikipedia.org/wiki/Dot_plot_(statistics) — distribution dot plot versus Cleveland dot plot; dot size as bandwidth
- https://ggplot2.tidyverse.org/reference/geom_dotplot.html — Wilkinson's dotdensity and histodot binning
- https://d3js.org/d3-array/bin — `d3.bin`, threshold rules, bin bounds
- https://d3js.org/d3-array/summarize — `d3.quantile` (R-7), `d3.median`, `d3.cumsum`
- https://d3js.org/d3-contour/density — `d3.contourDensity` API, defaults and units
- https://d3js.org/d3-force/collide — `d3.forceCollide` for beeswarm layouts
- https://d3js.org/d3-shape/area — `d3.area` accessors for violins and ridgelines
- https://github.com/d3/d3-hexbin — `d3-hexbin` API
- https://cdn.jsdelivr.net/npm/d3-beeswarm@0.0.5/README.md — `d3-beeswarm` supports d3 v3/v4 only
