# Relationship and correlation

A flat table with two or more quantitative attributes per item, and a task whose target is **correlation**, **dependency**, **outliers** or clusters across those attributes (discover or present; summarize, then identify the items that do not fit). The split in this family is **one mark per item versus one mark per aggregate**: item charts (scatter, bubble, connected scatter, SPLOM) keep every item identifiable and fail by occlusion, aggregate charts (hexbin, density contours, correlation matrix) survive any item count and give up the single item.

All D3 lines assume the core bundle `https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js` unless a module is named.

## Scatter plot (scatterplot, XY plot)

- **Data:** flat table, 2 quantitative attributes per item, no key needed; optional categorical attribute for hue. Munzner gives its scale as hundreds of items.
- **Task:** discover or present → summarize **correlation**, **trends** and clusters; identify **outliers**. The reader compares the shape and tilt of the point cloud, then single points against it.
- **Mark and channels:** point mark per item; horizontal and vertical position carry the two quantitative attributes; hue carries a category; shape is a weaker second identity channel.
- **Shows well:** direction, form (linear, curved, U-shaped) and strength of a relationship, gaps, clusters and outliers. In crowdsourced correlation-judgement experiments the scatter plot was the only tested chart combining high precision with low between-person variance for both positive and negative correlation (Harrison et al. 2014; Kay & Heer 2016).
- **Breaks when:** points occlude each other (large item counts, or discrete values that stack on the same position), so density is unreadable and the visible pattern is the outline of the cloud. A pooled cloud can hide or reverse the trend inside subgroups (Simpson's paradox) unless the grouping attribute is encoded.
- **D3:** `d3.scaleLinear` (or `scaleLog` for skewed attributes) ×2, one `circle` per item, `d3.Delaunay.from(points).find(mx, my)` for nearest-point hover. Sort so highlighted items draw last; SVG circles get slow in the thousands (rule of thumb), then draw on canvas.
- **Instead:** hexbin or density contours when occlusion hides density (trade: no single items); small multiples by category when groups overlap (trade: cross-group comparison is no longer on one common scale).

## Scatter plot with trend line (regression line, LOESS smoother, fit with confidence band)

- **Data:** as scatter, plus a derived model: from the table, fit y on x (least squares, polynomial, or LOESS) and optionally derive an interval per x. A derived residual (`observed − fitted`) is a new quantitative attribute.
- **Task:** present or verify **dependency**: how much y changes per unit of x, and which items sit far from the fit (**outliers**). The reader compares each point's vertical distance to the line.
- **Mark and channels:** points as in the scatter; one line mark for the fitted values (position); an area mark for the interval band.
- **Shows well:** slope and curvature that a noisy cloud hides; departure of single items from the model.
- **Breaks when:** the model form is wrong (a straight line through a curved or clustered cloud states a relationship the data do not have: Anscombe-type cases), one high-leverage point sets the slope, or the line is extrapolated beyond the x range. A line without the points hides the scatter around it.
- **D3:** module `d3-regression` (not in the bundle), `https://cdn.jsdelivr.net/npm/d3-regression@2.2.0/dist/d3-regression.min.js` (verified 200): `d3.regressionLinear().x(..).y(..)(data)` returns `[x, y]` pairs in data space plus `a`, `b`, `rSquared`, `predict`; `regressionLoess().bandwidth(0.3)` for a smoother. Draw with `d3.line` through the scales. Use 2.x: the 1.3.10 UMD build assigns `d3 = {}` and wipes the core bundle if loaded after it. By hand: slope `= Σ(x−x̄)(y−ȳ) / Σ(x−x̄)²` with `d3.mean` and `d3.sum`. The module returns no interval; a band has to be computed by hand and drawn with `d3.area`.
- **Instead:** plain scatter when no model is defensible; a residual plot (residual on y against x or fitted value) when the task is checking the fit, which trades away the original y scale.

## Bubble chart (bubble plot)

- **Data:** 3 quantitative attributes per item (x, y, size) with size ≥ 0, optional categorical attribute; dozens of items (rule of thumb: bubbles need room and labels).
- **Task:** discover or present **correlation** between two attributes while identifying which items are large on a third. The reader compares positions accurately and sizes roughly.
- **Mark and channels:** point mark with size; position x and y for the two primary attributes, **area** for the third, hue for a category.
- **Shows well:** the x–y relationship as in a scatter, plus a coarse ordering of items by the third attribute; the largest items are found pre-attentively.
- **Breaks when:** the third attribute needs to be read precisely: area ranks below position and length, so small size differences are not seen. Large bubbles occlude small ones, overlap grows with item count, and scaling radius instead of area exaggerates differences quadratically.
- **D3:** `d3.scaleSqrt().domain([0, max]).range([0, rMax])` for the radius so that area is proportional to the value; sort descending by size before the join so small bubbles draw on top; semi-transparent fill with a stroke. Add a size legend of two or three nested circles drawn by hand.
- **Instead:** scatter with the third attribute on hue (luminance) when it matters less; SPLOM or three linked scatters when all three pairs matter (trade: more space, each item appears several times).

## Connected scatter plot

- **Data:** 2 quantitative attributes measured at the same ordered key (usually time), one item per time step; from two time series, join on the time key. Suits tens of steps and one or two paths (rule of thumb).
- **Task:** present how the relationship between two attributes changed over time: **trends** and **features** such as loops, reversals and phases where one attribute moves and the other stalls. The reader follows the path and compares segment direction and length.
- **Mark and channels:** point mark per time step, position x and y for the two attributes; connection line marks between consecutive steps encode the order; arrowheads and time labels make the direction explicit.
- **Shows well:** joint movement of two attributes with different units without a dual axis; periods of change in one attribute only (horizontal or vertical runs); cyclic behaviour (loops).
- **Breaks when:** time is not on an axis: readers expect left-to-right time and read the chart as a line chart unless direction is marked. Elapsed time is not visible (segment length is change, not duration), paths that cross or backtrack become unreadable, and several paths produce a tangle. Haroz, Kosara and Franconeri (2016) found simple cases understood with little explanation and more engaging than the paired line charts, with characteristic misreadings.
- **D3:** sort by time, then `d3.line().curve(d3.curveCatmullRom)` over the scaled points plus `circle` per step; arrowheads with an SVG `<marker>`; label selected steps and place the labels by hand to keep them off the path.
- **Instead:** two aligned line charts sharing the time axis (trade: the joint relationship has to be assembled across two views); a scatter with time on a sequential colour scale when the order matters less than the cloud.

## Hexbin plot and 2D histogram (binned scatter, heatmap scatter)

- **Data:** 2 quantitative attributes for many items (thousands to millions). Derivation: bin both attributes on a grid and count items per cell (or aggregate a third attribute per cell).
- **Task:** summarize the joint **distribution** and **correlation** of two attributes when single items no longer matter; locate dense regions and empty ones.
- **Mark and channels:** area mark per bin (hexagon or square) at a grid position; colour luminance carries the count. A hexagon's area can carry it instead (area-encoded hexbin).
- **Shows well:** where the mass of the data lies, including structure hidden under an overplotted scatter; scales to any item count because the mark count is fixed by the grid.
- **Breaks when:** the sample is small enough for a scatter (the binning only loses information), or the bin size is badly chosen: results are sensitive to it, too coarse hides structure and too fine returns to noise. Counts are read from colour, so only a few levels are distinguishable, and a skewed count distribution leaves most bins in one colour unless the colour scale is log or quantile.
- **D3:** hexbin needs module `d3-hexbin` (not in the bundle), `https://cdn.jsdelivr.net/npm/d3-hexbin@0.2.2/build/d3-hexbin.min.js` (verified 200), loaded after d3: `d3.hexbin().x(d => x(d.a)).y(d => y(d.b)).radius(r).extent([[0,0],[w,h]])(data)` returns non-empty bins, each an array with `.x`, `.y` and `.length`; draw `path` with `hexbin.hexagon()` and a `translate`. It bins pixel coordinates, so pass scaled values. Square bins from core: nest two `d3.bin()` generators and fix the inner `domain` and `thresholds`, otherwise each column gets its own y edges.
- **Instead:** density contours for a smooth read of shape (trade: a bandwidth instead of a bin size, and no countable cells); scatter with low opacity or a random sample when outlying single items must stay visible.

## Density contour plot (2D density plot, contour plot)

- **Data:** as hexbin: 2 quantitative attributes for many items. Derivation: a 2D kernel density estimate on a grid, then iso-density thresholds.
- **Task:** summarize the joint **distribution**: the number, location and **shape** of modes and how groups overlap.
- **Mark and channels:** nested area marks (filled bands, colour luminance = density level) or line marks (isolines); position of the contour carries the density threshold. Hue can separate two or three groups drawn as lines.
- **Shows well:** modes and the outline of clusters; overlap between a few groups, which filled bins cannot show.
- **Breaks when:** the bandwidth is wrong (too wide merges modes, too narrow draws islands around single points), data have hard boundaries or discrete values (the smooth estimate spills past them), or the reader needs counts: a contour level has no intuitive unit. Sparse outliers vanish.
- **D3:** core `d3.contourDensity().x(..).y(..).size([w, h]).bandwidth(20).thresholds(10)(data)` returns GeoJSON MultiPolygons with a `value`; render with `d3.geoPath()` (no projection). Bandwidth and thresholds are in pixels and points per square pixel, so the picture changes with the chart size; pass scaled coordinates. For values already on a grid use `d3.contours()`.
- **Instead:** hexbin when counts per cell must be read or compared; scatter with marginal histograms when the two one-dimensional distributions matter as well.

## Scatter plot matrix (SPLOM, pairs plot, draftsman's plot)

- **Data:** flat table with n quantitative attributes; Munzner gives about one dozen attributes and dozens to hundreds of items. Derivation: all ordered pairs of attributes (`n × n` cells).
- **Task:** explore → summarize **correlation** for every pair of attributes, then locate the pairs worth a closer look; with brushing, identify whether a cluster or outlier in one pair is one in the others (**similarity**).
- **Mark and channels:** point mark per item per cell; position within a cell carries the pair of attributes; the cell's row and column (spatial region) identify the attributes; hue for a category. The diagonal holds the attribute name or its distribution.
- **Shows well:** all pairwise relationships at once on the most accurate channel; positive correlation as a low-to-high diagonal, negative as high-to-low.
- **Breaks when:** the attribute count grows: cells shrink quadratically and each scatter loses resolution (data-to-viz puts the limit near 10 variables). Only pairwise structure is visible, an item is not traceable across cells without linked highlighting, and the upper triangle repeats the lower one transposed.
- **D3:** `d3.cross(d3.range(n), d3.range(n))` for the cells, one `g` per cell translated to `(i*size, j*size)`, one `d3.scaleLinear` per attribute reused down its column and across its row, one `d3.brush` per cell whose handler filters all circles. `n² × items` circles: draw cells on canvas when that product reaches tens of thousands (rule of thumb).
- **Instead:** correlation matrix when only the strength of each pair matters (trade: form and outliers are lost); parallel coordinates when items must be followed across many attributes (trade: only adjacent axes show a relationship).

## Correlation matrix (correlogram, corrgram, correlation heatmap)

- **Data:** derived n × n table: from a flat table with n quantitative attributes compute a coefficient (Pearson or Spearman, in [−1, 1]) for every attribute pair. The result has two categorical keys (the same attribute list twice) and one diverging quantitative value.
- **Task:** summarize **correlation** across many attribute pairs; locate the strongest pairs and blocks of attributes that move together (**similarity** of attributes).
- **Mark and channels:** area mark per attribute pair in a matrix; a diverging colour scale centred on 0 carries sign (hue) and strength (saturation or luminance). Circle size can double-encode strength; printing the coefficient in the cell makes it a lookup table.
- **Shows well:** the overall pattern for more attributes than a SPLOM can hold; blocks of mutually correlated attributes once rows and columns are reordered.
- **Breaks when:** the coefficient is the wrong summary: it measures linear (or monotone) association only, so curved relationships, clusters and single outliers all collapse into one number. Colour gives only coarse steps of strength, alphabetical ordering hides blocks, and the full matrix shows every pair twice.
- **D3:** no correlation function in d3: compute Pearson r per pair by hand with `d3.mean` and `d3.deviation`. Then a heatmap: `d3.scaleBand` ×2, `rect` per pair, `d3.scaleDiverging(d3.interpolateRdBu).domain([-1, 0, 1])` with the domain fixed, not fitted to the data (swap the ends if red should mean negative). Draw one triangle only; order attributes by clustering (see multivariate.md, cluster heatmap).
- **Instead:** SPLOM when the form of each relationship matters; a sorted bar chart of coefficients against one target attribute when only one row of the matrix is the question (trade: the other pairs).

## Ternary plot (triangle plot, simplex plot, de Finetti diagram)

- **Data:** 3 quantitative attributes per item that are parts of a whole (non-negative, sum to a constant, so only two are independent); from raw amounts, divide each by the row total. Tens to hundreds of items.
- **Task:** summarize the **distribution** of three-part compositions and compare items by their mix; locate items dominated by one part or balanced between all three.
- **Mark and channels:** point mark per item inside an equilateral triangle; position carries all three shares at once (each share is the distance from the side opposite its corner). Hue or size for a further attribute.
- **Shows well:** clusters and trends in composition, and regions (classification fields such as soil texture) drawn as areas on the same triangle.
- **Breaks when:** readers do not know the chart: each value is read along a tilted, unaligned axis, and reading the wrong grid direction is the usual error. It holds exactly three parts, hides the absolute totals, and crowds points on an edge when one part is near zero.
- **D3:** by hand in core d3: for shares `a + b + c = 1` with corners A (0,0), B (1,0), C (½, √3⁄2), `x = b + c/2`, `y = (√3/2)·c`, then scale to pixels and flip y; draw the three grid families as lines of constant share. `d3-ternary@3.0.1` exists but ships as an ES module with bare `d3-scale` imports, so it does not load from a script tag.
- **Instead:** scatter of two of the shares (the third is implied) for an unfamiliar audience (trade: the three parts are no longer treated symmetrically); 100% stacked bars for a handful of items (trade: only the first and last segment are on an aligned scale).

## Also in this family

| Chart | Data | Relation to the charts above |
|---|---|---|
| 3D scatter | 3 quantitative attributes | Scatter with depth as a third position: depth ranks below planar position and points occlude, so it needs rotation to be read. In 2D: bubble, SPLOM, or hue for the third attribute. |
| Residual plot | fitted value or x, derived residual | Companion to the trend-line scatter: shows what the model leaves unexplained on its own scale. |
| Scatter with marginal distributions (marginal histogram, rug) | 2 quantitative attributes | Scatter plus a histogram, density or rug per axis: adds each attribute's distribution, which an overplotted cloud hides. |
| Faceted scatter (small multiples, trellis) | 2 quantitative + 1 categorical attribute | One scatter per category on shared scales: separates groups that overlap in one panel, at the cost of direct superposition. |
| Animated bubble chart (Gapminder-style) | 3 quantitative + time | Bubble chart with time on animation. Robertson et al. (2008) found animation the least effective form for analysis: static traces and small multiples were faster, small multiples more accurate. |
| Line + column (dual-axis combination) | 1 amount + 1 rate over an ordered key | FT Visual Vocabulary lists it under correlation for an amount against a rate; the apparent relationship depends on the two axis ranges. Connected scatter or two aligned charts avoid the dual axis. |
| XY heatmap (heat table) | 2 categorical keys + 1 quantitative value | Relationship between two categorical attributes; full entry in multivariate.md (Heatmap). |
| Generalised pairs plot | n attributes of mixed type | SPLOM whose cells switch chart by attribute types (scatter, box plots per category, mosaic). |
| Parallel coordinates | n quantitative attributes | Shows correlation between adjacent axes only (parallel segments positive, crossing negative); full entry in multivariate.md. |

## Sources

- https://www.cs.ubc.ca/~tmm/talks/minicourse14/minicourse14-session2.pdf — Munzner, VAD tutorial slides: idiom boxes for scatterplot and SPLOM (data, marks, tasks, scalability), how correlation appears in SPLOM versus parallel coordinates
- https://www.data-to-viz.com/graph/scatter.html — scatter: purpose, overplotting and hidden subgroups (Simpson's paradox)
- https://www.data-to-viz.com/caveat/overplotting.html — the remedies for overplotting (size, opacity, binning, sampling, faceting, marginals)
- https://www.data-to-viz.com/graph/bubble.html — bubble: area not diameter, area is hard to read, overplotting
- https://www.data-to-viz.com/graph/connectedscatter.html — connected scatter: time direction, dual-axis alternative
- https://www.data-to-viz.com/graph/density2d.html — 2D density variants, bin size and bandwidth sensitivity, large samples only
- https://www.data-to-viz.com/graph/correlogram.html — correlogram: exploratory use, limit near 10 variables
- https://datavizcatalogue.com/methods/scatterplot.html — scatter: correlation forms, trend line
- https://datavizcatalogue.com/methods/bubble_chart.html — bubble: area scaling, limited capacity
- https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md — FT Visual Vocabulary, correlation category (scatter, line + column, connected scatter, bubble, XY heatmap)
- https://visualcognition.psych.northwestern.edu/publications/Harrison-weberlaw-infovis2014.pdf — Harrison et al. 2014, ranking of charts for correlation judgement (read via search summary)
- https://idl.uw.edu/papers/beyond-webers-law — Kay & Heer 2016 reanalysis: scatter plots precise for both signs with low between-person variance
- https://www.tableau.com/research/publications/connected-scatterplot-presenting-paired-time-series — Haroz, Kosara & Franconeri 2016, connected scatter comprehension and engagement (abstract via search; the page itself refused the fetch)
- https://faculty.cc.gatech.edu/~stasko/papers/infovis08-anim.pdf — Robertson et al. 2008, animation versus traces versus small multiples for trend bubbles
- https://en.wikipedia.org/wiki/Ternary_plot — ternary: reading methods, corner coordinates, uses
- https://d3js.org/d3-contour/density — `d3.contourDensity` API, defaults and units
- https://github.com/d3/d3-hexbin — `d3-hexbin` API and output shape
- https://github.com/HarryStevens/d3-regression — `d3-regression` generators and return values
- https://d3js.org/d3-array/bin — `d3.bin` API for square 2D binning
- https://d3js.org/d3-brush — `d3.brush` for the brushable scatter plot matrix
- https://d3js.org/d3-scale-chromatic/diverging — diverging interpolators for the correlation matrix
