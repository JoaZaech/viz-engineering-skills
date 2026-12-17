# Multivariate and high-dimensional

A table with many attributes per item (roughly five or more quantitative attributes, or a two-key table with one value per cell), and a task whose target is **similarity** between items or attributes, clusters, **outliers** or **correlation** across more attributes than two position channels can hold. The split in this family is **where the attributes go**: the matrix charts put one attribute per cell and read it by colour, the axis charts give each attribute its own position axis (parallel or radial), and projections derive two new attributes and give up the original ones.

All D3 lines assume the core bundle `https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js` unless a module is named.

## Heatmap (matrix heatmap, XY heatmap, heat table, shaded matrix)

- **Data:** multidimensional table with 2 keys (categorical or ordinal, or binned quantitative) and 1 quantitative value per cell. From a flat table: group by (row key, column key) and aggregate the value. Munzner's scale: 1M items (cells), hundreds of levels per key, about 10 distinguishable levels of the value.
- **Task:** summarize the value over two keys: locate clusters and **outliers**, compare rows or columns as profiles (**similarity**). The reader compares blocks of colour, not single values.
- **Mark and channels:** area mark per cell, separated and aligned in a 2D matrix indexed by the two keys; colour luminance (sequential) or a diverging scale carries the value.
- **Shows well:** block patterns, gradients along an ordered key, single cells that differ strongly from their neighbours; the densest chart for a two-key table, down to one pixel per cell.
- **Breaks when:** values must be read or compared precisely: colour ranks near the bottom of the magnitude channels, a cell's apparent colour shifts with its neighbours, and it cannot be read without a legend. An arbitrary (alphabetical) order of a categorical key scatters the pattern, and one extreme value or one large-scale row compresses the rest of the colour range.
- **D3:** `d3.rollup(data, v => d3.sum(v, d => d.value), d => d.row, d => d.col)` for the cells; `d3.scaleBand` ×2; `rect` per cell; `d3.scaleSequential(d3.interpolateViridis)` or `d3.scaleDiverging(d3.interpolateRdBu).domain([min, mid, max])`. Give missing cells their own neutral colour so they are not read as zero; normalise per row or column before colouring when rows differ in scale.
- **Instead:** heat table (print the value in each cell) when lookup matters and the matrix is small; small-multiple bar or line charts per row when values must be compared on a position scale (trade: far fewer rows fit).

## Cluster heatmap (clustered heatmap, clustergram)

- **Data:** as heatmap, typically items × quantitative attributes (genes × conditions). Derived: two cluster hierarchies, one over rows and one over columns, from a distance between row (column) vectors; usually after standardising each attribute.
- **Task:** discover clusters of items and of attributes at once, and which attributes characterise which cluster (**similarity**, **features**); identify rows that fit no cluster (**outliers**).
- **Mark and channels:** heatmap cells reordered by a traversal of each hierarchy; a dendrogram on each margin drawn with connection line marks, leaves aligned to the rows and columns, branch height = merge distance.
- **Shows well:** rectangular blocks of similar values, which only appear once similar rows and columns are adjacent; the nesting of clusters and how distinct they are (branch height).
- **Breaks when:** the ordering is taken as given: a dendrogram with n leaves has 2^(n−1) consistent leaf orders, and the distance measure, the linkage and the normalisation each change the blocks, so structure can be an artefact of the choices. Dendrograms become unreadable at hundreds of leaves, and forced hierarchies show clusters in data that have none.
- **D3:** no clustering in the bundle. Module `reorder.js` (not in the bundle), `https://cdn.jsdelivr.net/npm/reorder.js@2.2.6/dist/reorder.min.js` (verified 200, global `reorder`), exports `dist`, `hcluster`, `optimal_leaf_order` and `permute`. By hand: agglomerative clustering (start with one cluster per row, repeatedly merge the two closest by average linkage, record the merge tree), then leaf order = in-order traversal. Draw the tree with `d3.hierarchy` + `d3.cluster().size([n * step, h]).separation(() => 1)` so leaves land on the band centres; `d3.cluster` sets depth by level, so overwrite each internal node's height with its merge distance.
- **Instead:** heatmap ordered by a meaningful attribute or by a one-dimensional seriation (first principal component) when a hierarchy is not the claim; projection scatter when the question is only whether clusters of items exist (trade: which attributes drive them).

## Parallel coordinates (parallel coordinate plot, PCP)

- **Data:** flat table, n quantitative (or ordinal) attributes per item; Munzner's scale: dozens of attributes, hundreds of items. Each attribute usually gets its own scale, so units can differ.
- **Task:** explore → summarize clusters, **outliers** and the **correlation** between neighbouring attributes; with brushing, browse for the items that satisfy ranges on several attributes and compare their profiles (**similarity**).
- **Mark and channels:** one polyline (connection marks between adjacent axes) per item; vertical position on each parallel axis carries that attribute; axis order (horizontal region) identifies the attribute; hue for a category or the brushed set.
- **Shows well:** profiles of items across many attributes with different units; between adjacent axes, parallel segments show positive correlation, segments crossing at one point negative, scattered crossings none (Wegman 1990, via Munzner); groups that separate on some axes.
- **Breaks when:** lines overplot: beyond hundreds of items the plot is a solid band and only its envelope is read. Relationships are visible for adjacent axes only, so the axis order decides what is seen and is the idiom's main design problem; a reversed or rescaled axis changes every pattern touching it. Correlation is judged less precisely than in a scatter plot, and an unfamiliar audience needs training.
- **D3:** `d3.scalePoint` over the attribute names for axis positions, a `Map` of one `d3.scaleLinear` per attribute, `d3.line().defined(([, v]) => v != null)` over `attributes.map(k => [x(k), y.get(k)(d[k])])`, `d3.axisLeft` per axis, `d3.brushY` per axis whose handlers combine into one filter. Low stroke opacity and drawing the selection last; canvas above a few thousand lines (rule of thumb).
- **Instead:** SPLOM when every pair of attributes matters and there are about a dozen attributes or fewer (trade: an item is no longer one connected mark); heatmap of standardised values when items number in the thousands (trade: position accuracy for colour).

## Star plot and other glyph small multiples (star glyph, radar small multiples, profile glyphs)

- **Data:** flat table, a handful to about a dozen quantitative attributes per item on comparable (usually min–max normalised) scales; tens of items (rule of thumb: each glyph needs enough area to show its shape).
- **Task:** compare items by overall profile: locate items with similar shapes (**similarity**) and items with an unusual one (**outliers**); identify one item's strong and weak attributes.
- **Mark and channels:** one glyph per item, placed in a grid (spatial region = item). In a star plot each attribute is a radial axis from a common centre, the value is a length along its spoke, and the tips are joined into a closed line or area. Profile glyphs use small bars or a small line instead.
- **Shows well:** shape as a whole: similar items look alike before any value is read, and a single extreme attribute shows as a spike.
- **Breaks when:** values are compared across spokes or across glyphs: lengths on radial, unaligned axes are judged less accurately than aligned ones. The shape depends on the arbitrary attribute order, the enclosed area grows with the square of the values and exaggerates differences, and the closing segment joins two attributes that are neighbours only by layout. Overlaying several items on one radar occludes after two or three.
- **D3:** per glyph `d3.lineRadial().angle((d, i) => i * 2 * Math.PI / n).radius(d => r(d.value)).curve(d3.curveLinearClosed)`, one `d3.scaleLinear` per attribute into `[0, R]`; place glyphs with a `translate` per item. Angle 0 points to 12 o'clock and runs clockwise; draw spokes and one or two reference rings by hand.
- **Instead:** small-multiple bar charts (one small bar chart per item, same attribute order) for aligned lengths within a glyph (trade: less compact, no single shape); parallel coordinates or a heatmap when there are more items than a grid of glyphs can hold.

## Projection scatter plot (dimensionality reduction: PCA, MDS, t-SNE, UMAP; embedding plot)

- **Data:** flat table with many quantitative attributes (tens to thousands) or a distance matrix between items. Derived: two synthetic quantitative attributes per item that preserve variance (PCA), pairwise distances (MDS) or neighbourhoods (t-SNE, UMAP); standardise the attributes first.
- **Task:** discover whether items form clusters and which items are neighbours (**similarity**); locate **outliers**; verify that a known categorical label separates. The reader compares proximity, not axis values.
- **Mark and channels:** point mark per item; position on the two derived attributes; hue for a known category or cluster label. The axes have no unit (non-linear methods) or are linear combinations (PCA).
- **Shows well:** cluster structure and neighbourhoods in data with far more attributes than any axis-based chart can hold, on the two most accurate channels.
- **Breaks when:** the picture is read as a map. For t-SNE the sizes of clusters and the distances between well-separated clusters may mean nothing, random noise can form clumps at low perplexity, and the result changes with perplexity (typical values 5–50), iteration count and seed (Wattenberg et al. 2016). PCA misleads when its first two components explain little of the variance. In every method the original attributes are gone, so "why are these together" cannot be answered from the chart.
- **D3:** none in the bundle; d3 only draws the result as a scatter. Module `@saehrimnir/druidjs` (PCA, MDS, t-SNE, UMAP and more), UMD build with global `druid`: `https://cdn.jsdelivr.net/npm/@saehrimnir/druidjs@0.7.3/dist/druid.min.js` (verified 200); `druid.Matrix.from(rows)` then a method class and `transform()`. Constructor arguments changed between versions, so read that version's README. UMAP alone: `https://cdn.jsdelivr.net/npm/umap-js@1.4.0/lib/umap-js.min.js` (verified 200, global `UMAP`). PCA by hand: standardise, build the covariance matrix, take the top two eigenvectors by power iteration, project. Fix the seed, and precompute large embeddings offline.
- **Instead:** SPLOM or parallel coordinates when there are few enough attributes to show them directly (trade: nothing, the attributes stay readable); cluster heatmap when the attributes behind each cluster are the question.

## Biplot (PCA biplot)

- **Data:** as the PCA projection, with few enough attributes to label (rule of thumb: up to about a dozen arrows). Derived: item scores on two principal components and, per original attribute, its loadings on the same two components.
- **Task:** discover clusters of items and explain them: which attributes vary together (**correlation**) and which attributes separate which items (**dependency** of the layout on attributes).
- **Mark and channels:** point mark per item at its scores; one line mark (arrow from the origin) per attribute, its direction and length given by the loadings. Arrows pointing the same way mark positively correlated attributes, opposite arrows negatively correlated ones; an item far along an arrow's direction is high on that attribute.
- **Shows well:** the link between the projection and the original attributes that a plain projection scatter lacks; groups of redundant attributes.
- **Breaks when:** the two components explain a small share of the variance (angles and lengths then misstate the correlations), arrows and labels overlap at more than a handful of attributes, or the scaling convention is unknown: the SVD can give the distance interpretation to items or to attributes, not both, and the two sets share one frame only after an arbitrary rescale. Valid for linear projections only, not for t-SNE or UMAP.
- **D3:** scores and loadings from the same PCA (see projection scatter); points as a scatter; arrows as `line` from `(x(0), y(0))` with an SVG `<marker>` head, loadings multiplied by one common factor so the arrows span the point cloud; keep a 1:1 aspect ratio so angles are true. State the variance explained on each axis label.
- **Instead:** projection scatter plus a correlation matrix as two views (trade: the direct link between items and attributes); parallel coordinates when the attributes are few enough to show unreduced.

## Also in this family

| Chart | Data | Relation to the charts above |
|---|---|---|
| Scatter plot matrix (SPLOM) | n quantitative attributes | All pairs of attributes as small-multiple scatters; full entry in relationship.md. |
| Correlation matrix (correlogram) | n × n derived coefficients | Heatmap of attribute-pair coefficients on a fixed diverging scale; full entry in relationship.md. |
| Heat table (annotated heatmap, highlight table) | 2 keys + 1 quantitative value, small matrix | Heatmap with the value printed in each cell: colour gives the overview, text the lookup. |
| Calendar heatmap | date key split into week × weekday (or month × day) + 1 quantitative value | Heatmap whose two keys are derived from one date; shows daily, weekly and seasonal patterns at the cost of precise quantities. |
| Confusion matrix | actual class × predicted class + count | Heatmap with the same categorical levels on both keys; the diagonal is agreement, and it is normally normalised per row. |
| Adjacency matrix | node × node + link weight | Heatmap of a network; row and column order decide whether clusters appear, as in the cluster heatmap. |
| Radar chart (spider, Kiviat, web chart) | a few items × several quantitative attributes on one scale | A star plot with two or three items overlaid in one frame for direct comparison; more items occlude. |
| Chernoff faces | up to about 18 attributes per item | Glyph that maps attributes to facial features; features differ in salience, so the result depends on which attribute gets which feature. |
| Andrews curves | n quantitative attributes per item | Each item becomes the curve `x₁/√2 + x₂ sin t + x₃ cos t + x₄ sin 2t + …` over −π < t < π; a smooth relative of parallel coordinates in which single attributes cannot be read and the attribute order sets each one's weight in the shape. |
| Parallel sets (categorical parallel coordinates) | n categorical attributes + count | Parallel axes with bands of frequency in place of one line per item; belongs with flow charts. |
| Tabular bar display (Table Lens, LineUp-style ranking) | items × several quantitative attributes | A sortable table with a bar per cell: aligned length within each column, one row per item; reads values more accurately than a heatmap and holds fewer rows. |
| Scatter with extra channels | 2 quantitative on position + size, hue, shape | The first step beyond two attributes (see bubble chart in relationship.md); each added channel is weaker than position. |

## Sources

- https://www.cs.ubc.ca/~tmm/talks/minicourse14/minicourse14-session2.pdf — Munzner, VAD tutorial slides: idiom boxes for heatmap, cluster heatmap, SPLOM and parallel coordinates (data, marks, tasks, scalability), correlation patterns in parallel coordinates, accuracy of radial axes
- https://www.data-to-viz.com/graph/heatmap.html — heatmap: overview not lookup, normalisation, clustering, palette
- https://www.data-to-viz.com/graph/parallel.html — parallel coordinates: scaling, axis order, overplotting, highlighting
- https://www.data-to-viz.com/caveat/spider.html — radar criticisms: order-dependent shape, area distortion, unaligned axes, overplotting; alternatives
- https://datavizcatalogue.com/methods/heatmap.html — heatmap: colour reading accuracy, legend dependence, values in cells
- https://datavizcatalogue.com/methods/parallel_coordinates.html — parallel coordinates: brushing, axis order, per-axis scales
- https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md — FT Visual Vocabulary: XY heatmap and calendar heatmap descriptions
- https://www.sci.utah.edu/~kpotter/Library/Papers/wilkinson:2009:HCHM/index.html — Wilkinson & Friendly 2009, The History of the Cluster Heat Map: components (tiling, shading, marginal trees), row and column permutation (abstract and summary; the full PDF could not be fetched)
- https://en.wikipedia.org/wiki/Heat_map — heatmap types, colour scheme guidance
- https://en.wikipedia.org/wiki/Radar_chart — radar and star plot aliases and limitations
- https://en.wikipedia.org/wiki/Chernoff_face — Chernoff faces: unequal feature salience, 18 variables per half face in the asymmetric variant
- https://en.wikipedia.org/wiki/Andrews_plot — Andrews curve formula
- https://en.wikipedia.org/wiki/Biplot — biplot: scores and loadings from the SVD, scaling parameter and its interpretations
- https://distill.pub/2016/misread-tsne/ — Wattenberg, Viégas & Johnson 2016: how t-SNE projections mislead (perplexity, cluster size, inter-cluster distance, noise)
- https://github.com/saehm/DruidJS — DruidJS: dimensionality reduction methods and API shape
- https://d3js.org/d3-brush — `d3.brushY` for axis brushing
- https://d3js.org/d3-scale-chromatic/diverging — diverging interpolators and their use with scales
