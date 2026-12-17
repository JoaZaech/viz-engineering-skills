# Hierarchy

A designer reaches this family when the items form a tree: each item has one parent (an organisation, a file system, a taxonomy, a clustering result), or when a table has categorical attributes that nest (continent → country → city). The task targets are topology (who is under whom, depth, siblings) and, when leaves carry a quantity, part-to-whole comparison at every level. The family splits on the link mark: **node-link** charts draw the parent-child relation as a connection line and show structure well but give a node's quantity no space; **space-filling** charts show the relation by containment (treemap, circle packing) or adjacency (icicle, sunburst) and give each node an area or length proportional to its quantity.

## From a table to a tree

A tree rarely arrives as nested JSON. The three usual inputs and the call that turns each into a `d3.hierarchy` root (all in the core `d3` v7 bundle):

```js
// 1. Flat table with nesting attributes (one row per leaf): nest by attribute, outermost first.
//    Order the keys from the coarsest to the finest attribute; each key becomes one tree level.
const root = d3.hierarchy(d3.group(rows, d => d.continent, d => d.country))
  .sum(d => d.population);          // leaves are the original rows; inner nodes are [key, Map] pairs
// label: d => d.children ? d.data[0] : d.data.city        (root's d.data[0] is undefined)

//    Same, aggregating rows into one leaf per innermost key:
const root2 = d3.hierarchy(d3.rollup(rows, D => d3.sum(D, d => d.population), d => d.continent, d => d.country))
  .sum(([, v]) => typeof v === "number" ? v : 0);   // leaf data is [key, value]

// 2. Parent-pointer table (one row per node: id, parentId)
const root3 = d3.stratify().id(d => d.id).parentId(d => d.manager)(rows);   // node.data = the row

// 3. Path strings (file paths, dotted names): missing parents are created, node.id = "/a/b"
const root4 = d3.stratify().path(d => d.path)(rows);   // "/"-delimited; replace other delimiters first

// Then, for any size-encoding layout: a value per node and a sort, before the layout call
root.sum(d => d.value).sort((a, b) => b.value - a.value);
```

`d3.stratify` throws `multiple roots`, `no root`, `cycle` or `missing: <id>`: a table with several top-level rows needs one synthetic root row added. `node.sum` adds each node's own value to its children's, so return 0 for inner nodes when the table also stores subtotals, or they are counted twice. `node.count()` sets value to the number of leaves when there is no quantity.

## Tidy tree (node-link tree, tree diagram)

- **Data:** a tree; node attributes optional (categorical → hue, quantitative → point size). From a table: any of the three derivations above; no `sum` needed. Munzner gives 1K–10K nodes for node-link trees, the lower end with labels.
- **Task:** identify topology and paths: the ancestors, children and depth of a node; summarize the shape of the tree (breadth, depth, balance).
- **Mark and channels:** node = point mark, link = connection mark (parent to child); position along one axis = depth, position on the other = sibling order, packed as tightly as the algorithm allows.
- **Shows well:** parent-child paths and depth: depth is a position on a common scale and each link is an explicit line to follow.
- **Breaks when:** the tree is broad (hundreds of leaves on one level exhaust the breadth axis, and labels overlap first); the task is about a quantity per node, which has no effective channel here; most of the area is empty, so information density is low.
- **D3:** core bundle: `d3.tree().nodeSize([dx, dy])(root)` (Reingold–Tilford, linear time) writes `x` (breadth) and `y` (depth); swap them for a left-to-right tree and draw `root.links()` with `d3.linkHorizontal().x(d => d.y).y(d => d.x)`. Gotcha: `nodeSize` puts the root at ⟨0,0⟩ and lets the extent grow with the data, so compute the viewBox from the min and max `x`; `size` instead squeezes any tree into a fixed box.
- **Instead:** an indented tree when labels matter more than shape (one node per row, every label readable; breadth and sibling comparison lost); an icicle or treemap when nodes carry a quantity.

## Dendrogram (cluster tree)

- **Data:** a tree whose leaves are the items and whose inner nodes are merges, with a quantitative attribute per inner node (merge distance or height); typically the output of hierarchical clustering, also phylogenies. From a table: a clustering step outside D3 produces the merge tree (see D3), or use a given hierarchy with all leaves aligned.
- **Task:** discover similarity and clusters: which items join at a small distance, how many groups appear at a chosen cut height; summarize the cluster structure.
- **Mark and channels:** leaf = point mark, all leaves aligned on one edge at even spacing; link = connection mark, usually right-angled; position of each merge along the depth axis = merge distance (quantitative).
- **Shows well:** the order and height of merges, because merge height is a position on a common scale; aligned leaves take a label each or line up with the rows of a heatmap (clustered heatmap).
- **Breaks when:** many leaves (each needs a label slot; Munzner's limit for the attached heatmap is about 1K rows); the reader takes leaf adjacency as similarity, although each merge can be flipped, so two neighbouring leaves may sit in distant clusters; the distance metric and linkage are not stated.
- **D3:** core bundle: `d3.cluster().size([breadth, depth])(root)` aligns all leaves at the same depth; `d3.link(d3.curveStepBefore)` or an elbow path by hand for right-angled links. Gotchas: D3 has no hierarchical clustering, so compute the merges by hand (repeatedly join the two closest clusters) or upstream, and build nested `{children, height}` objects for `d3.hierarchy`; `d3.cluster` places inner nodes by tree depth, so overwrite `y` with a scale of the merge height when height is data.
- **Instead:** a tidy tree when leaves need not align and merge height is not data (more compact); a heatmap ordered by the clustering without the tree when only the grouping matters.

## Radial tree (radial tidy tree, radial dendrogram)

- **Data:** a tree, as for the tidy tree or dendrogram; suits broad, shallow trees. Same derivations.
- **Task:** summarize the topology of a broad tree in a compact, roughly square space; identify the branch a leaf belongs to.
- **Mark and channels:** node = point mark, link = connection mark; radius = depth, angle = sibling order; the root sits at the centre.
- **Shows well:** the overall branching structure, since the circumference grows with depth and gives the deep, numerous levels more room than a rectangular tree of the same area.
- **Breaks when:** depth must be compared between nodes on opposite sides (radius is an unaligned position); labels must be rotated and flipped on the left half, which slows reading; inner levels are cramped while the corners of the frame stay empty.
- **D3:** core bundle: `d3.tree().size([2 * Math.PI, radius]).separation((a, b) => (a.parent == b.parent ? 1 : 2) / a.depth)(root)`, or `d3.cluster()` with the same size for aligned leaves; links with `d3.linkRadial().angle(d => d.x).radius(d => d.y)`; place nodes with `rotate(${d.x * 180 / Math.PI - 90}) translate(${d.y},0)`. Gotcha: angle 0 is at 12 o'clock for `linkRadial`; flip label anchors when `d.x >= Math.PI`.
- **Instead:** a rectangular tidy tree or indented tree when labels must be read in sequence (horizontal text; more scrolling); a sunburst when nodes carry a quantity.

## Indented tree (outline, tree list)

- **Data:** a tree with a text label per node and optionally a few attributes per node shown as columns; any depth. Same derivations.
- **Task:** locate a node by name and look up its values; browse one branch at a time.
- **Mark and channels:** node = one row (text label), vertical position = pre-order traversal index, horizontal indentation = depth; link = connection mark as an elbow line, or implied by indentation alone; attribute columns add aligned text or bars per row.
- **Shows well:** every label, horizontal and aligned; depth as a small position step; per-node quantities when placed in aligned columns beside the rows (position on a common scale).
- **Breaks when:** the tree has more nodes than rows fit on screen (one row per node, so height grows linearly and siblings in different branches end up far apart); the overall shape of the tree is not visible.
- **D3:** core bundle, no layout needed: `root.eachBefore((d, i) => d.index = i)` gives the row; `x = d.depth * indent`, `y = d.index * rowHeight`; links as `M parent.x,parent.y V child.y H child.x` paths. Collapsing a branch means dropping its descendants and re-indexing.
- **Instead:** a tidy tree to show shape; an icicle to compare a quantity across levels in less height.

## Treemap

- **Data:** a tree with a quantitative, non-negative, additive attribute on the leaves (size), optionally a second attribute for colour. From a table: derivation 1 (nest by the grouping attributes, coarsest first) then `sum`. Munzner gives a scalability of 1M leaf nodes; static labelled treemaps are limited by label space, not by marks.
- **Task:** summarize part-to-whole across a hierarchy; identify the largest leaves and groups; compare a leaf with its siblings and a group with other groups.
- **Mark and channels:** leaf = area mark (rectangle), area = size; parent-child relation = containment mark (a parent's rectangle encloses its children); hue = top-level group or luminance = a second quantitative attribute; position has no meaning beyond nesting.
- **Shows well:** the dominant leaves and each group's share, using all of the available space; Kong, Heer and Agrawala found that at thousands of leaves treemap comparisons are as accurate as, and faster than, a two-level bar chart, and that cell luminance does not bias area judgement.
- **Breaks when:** values must be compared precisely (area, and rectangles of different aspect ratio and orientation: accuracy drops for extreme ratios and for pairs of squares); the hierarchy itself is the question (inner nodes are visible only as padding or headers; data-to-viz advises against more than three labelled levels in a static version); many small leaves become slivers without labels; values are negative or not additive.
- **D3:** core bundle: `d3.treemap().size([w, h]).paddingInner(1).paddingTop(18)(root)` writes `x0,y0,x1,y1`; default tiling is `d3.treemapSquarify` with the golden ratio. Gotchas: call `root.sum` first (a missing value gives zero-area cells) and `root.sort`; clip or omit labels wider than `x1 - x0`; use `d3.treemapResquarify` when values update so cells keep their neighbours; `d3.treemapSliceDice` produces the extreme ratios to avoid.
- **Instead:** a sorted bar chart, grouped by parent, for precise comparison of up to a few dozen leaves (aligned length; far lower density); an icicle when depth and inner-node sizes must be read.

## Icicle (partition, adjacency diagram; flame graph)

- **Data:** a tree with a quantitative additive attribute, as for the treemap; same derivation and `sum`.
- **Task:** compare the size of nodes within one level and between a parent and its children; identify the depth and ancestors of a node.
- **Mark and channels:** node = area mark (rectangle) for inner nodes and leaves alike; position on one axis = depth (one band per level); length along the other axis = size, children laid side by side directly under their parent (adjacency shows the relation).
- **Shows well:** sizes at every level as lengths, aligned within a band and stacked under the parent, so the hierarchy and the quantity are both readable; in Woodburn, Yang and Marriott's study the icicle matched the sundown (semicircular sunburst) chart on performance and was preferred overall, and the treemap was slower and less accurate on hierarchy tasks.
- **Breaks when:** there are many leaves (leaf length shrinks to under a pixel once leaves outnumber the pixels along the size axis; Kong et al. note the same); the tree is deep (each level takes a full band); lengths in different bands start at different offsets, so cross-level comparison is unaligned.
- **D3:** core bundle: `d3.partition().size([breadth, depth]).padding(1)(root)` writes `x0,x1` (size axis) and `y0,y1` (depth band); for a left-to-right icicle draw `rect` at `x = d.y0, y = d.x0, width = d.y1 - d.y0, height = d.x1 - d.x0`. Gotcha: call `root.sum` and usually `root.sort((a, b) => b.height - a.height || b.value - a.value)` first; label only cells taller than the font size.
- **Instead:** a treemap when leaves are too many for one axis (area instead of length; inner nodes hidden); a sunburst for more room at deep levels.

## Sunburst (radial partition, multi-level donut)

- **Data:** a tree with a quantitative additive attribute, as for the treemap; also ordered paths with counts (sequence sunburst). Same derivation and `sum`.
- **Task:** summarize part-to-whole over a few levels with the hierarchy visible; identify the ancestors of a segment.
- **Mark and channels:** node = area mark (annular sector); ring (radius band) = depth; angle = size, children placed inside their parent's angular span on the next ring; hue = top-level ancestor.
- **Shows well:** the hierarchy and the large shares at the first levels; outer rings have a longer circumference, so deep levels get more room than in an icicle. Stasko et al. found performance trends and preference favoured the sunburst over the treemap for structure-related tasks.
- **Breaks when:** values must be compared (angle, and arc length that grows with radius, so an equal value looks larger on an outer ring); segments are thin (labels do not fit and need rotation or interaction); in Woodburn et al.'s pilot the full sunburst was the least preferred.
- **D3:** core bundle: `d3.partition().size([2 * Math.PI, radius])(root)`, then `d3.arc().startAngle(d => d.x0).endAngle(d => d.x1).innerRadius(d => d.y0).outerRadius(d => d.y1 - 1).padAngle(…)`. Gotchas: skip the root (`root.descendants().slice(1)`); the default equal ring thickness gives outer rings more area per unit value, so set radii from `Math.sqrt` of the depth band when area should stay proportional; place labels at `arc.centroid` and only where the arc is long enough.
- **Instead:** an icicle (same data and adjacency, lengths instead of angles, horizontal labels); a treemap for many leaves.

## Circle packing (circular treemap, enclosure diagram)

- **Data:** a tree with a quantitative additive attribute on the leaves, as for the treemap; same derivation and `sum`. One level only gives a packed bubble chart.
- **Task:** summarize the grouping structure and the rough size distribution of leaves; identify which group a leaf belongs to.
- **Mark and channels:** leaf = area mark (circle), area = size; parent-child relation = containment (the parent circle encloses its children); hue or luminance = depth or a group attribute.
- **Shows well:** the nesting itself: the empty space between circles separates groups more clearly than treemap borders, at every level.
- **Breaks when:** values must be compared (circle area, among the weakest magnitude channels); parent sizes must be read (wasted space distorts them: D3's documentation states only leaves compare accurately); space is short, since it uses the frame less efficiently than a treemap.
- **D3:** core bundle: `d3.pack().size([w, h]).padding(3)(root)` writes `x, y, r`; `d3.packSiblings` and `d3.packEnclose` pack one flat set of circles. Gotcha: call `root.sum` and sort descending first; leaf area, not radius, is proportional to value, so give legends in area terms.
- **Instead:** a treemap (same encoding, no wasted space, squarer cells, weaker visual grouping); a grouped bar chart for precise values.

## Voronoi treemap

- **Data:** a tree with a quantitative additive attribute, as for the treemap; rule of thumb: tens to a few hundred leaves, since the layout is iterative.
- **Task:** as for the treemap: summarize part-to-whole across a hierarchy, here inside a non-rectangular outline or when the boundaries between groups should be easy to follow.
- **Mark and channels:** leaf = area mark (convex polygon), area ≈ size; containment by nested polygons; hue = group.
- **Shows well:** group boundaries, because edges of different levels meet at varied angles and do not line up into long shared lines as rectangle edges do; fits any convex clip shape such as a circle.
- **Breaks when:** values must be compared (irregular polygons are harder to judge than rectangles, and areas are approximate up to the convergence ratio); the layout must be reproducible or stable across updates, since it starts from random seeds.
- **D3:** not in the core bundle. Load in order after `d3`: `https://cdn.jsdelivr.net/npm/d3-weighted-voronoi@1.1.3/build/d3-weighted-voronoi.min.js`, `https://cdn.jsdelivr.net/npm/d3-voronoi-map@2.1.1/build/d3-voronoi-map.min.js`, `https://cdn.jsdelivr.net/npm/d3-voronoi-treemap@1.1.2/build/d3-voronoi-treemap.min.js` (all 200). `d3.voronoiTreemap().clip(polygon).prng(seeded)(root)` writes `node.polygon`; draw with `"M" + polygon.join("L") + "Z"`. Gotchas: the README lists D3 v4–v6 only (v7 not confirmed here); pass a seeded `prng` or every load differs.
- **Instead:** a rectangular treemap (deterministic, in the core bundle, more accurate area reading; straight edges make levels harder to separate).

## Also in this family

| Chart | Data | Relation to the charts above |
|---|---|---|
| Org chart | tree of people or units and reporting lines, a text card per node | Top-down tidy tree with rectangular label nodes and elbow links; `d3.tree().nodeSize` sized to the card. Breadth runs out quickly because every node carries a card |
| Mind map | free tree around a central idea, text per node | Informal radial or two-sided tidy tree: lay out the left and right halves as two trees sharing the root; positions carry no data |
| Phylogenetic tree (phylogram) | tree with a quantitative length per branch | Dendrogram whose link length is data: set each node's depth position to the summed branch lengths from the root instead of the tree depth |
| Clustered heatmap | table plus a clustering of rows and of columns | Heatmap with a dendrogram attached to each ordered axis; see the multivariate family |
| Flame graph | stack samples: paths with counts | Icicle of call stacks with width = sample count; siblings are sorted by name, so the horizontal axis is not time |
| Sequence sunburst | ordered event paths with counts | Sunburst where a ring is a step in a sequence; a flow read as a hierarchy, see [flow.md](flow.md) |
| Sundown chart | tree + quantitative size | Semicircular sunburst; fits wide frames, evaluated by Woodburn et al. on a par with the icicle |
| Nested (cascaded) treemap | tree + quantitative size | Treemap with padding and a header per inner node (`paddingOuter`, `paddingTop`): trades leaf area for visible hierarchy |
| Zoomable treemap, sunburst or icicle | deep tree + quantitative size | Shows two or three levels at a time and re-roots on click; the usual answer to deep hierarchies, at the cost of the overview |
| Hierarchical bar chart | two-level tree + quantitative size | Bars grouped by parent; the aligned-length baseline Kong et al. compared treemaps against |
| Hierarchical edge bundling | tree plus links between its leaves | A radial dendrogram used as scaffolding for a network: see [networks.md](networks.md) |

## Sources

- https://d3js.org/d3-hierarchy/hierarchy — `d3.hierarchy`, Map input from `group`/`rollup`, `sum`, `count`, `sort`, `links`, `path`, node properties
- https://d3js.org/d3-hierarchy/stratify — id/parentId and path accessors, single-root and no-cycle requirements
- https://d3js.org/d3-array/group — `d3.group` and `d3.rollup` return nested InternMaps
- https://d3js.org/d3-hierarchy/tree — tidy algorithm, `size` versus `nodeSize`, separation, radial use
- https://d3js.org/d3-hierarchy/cluster — dendrogram layout, leaves at the same depth
- https://d3js.org/d3-hierarchy/treemap — tiling methods, golden-ratio default, padding, `treemapResquarify`
- https://d3js.org/d3-hierarchy/partition — adjacency diagram, written properties
- https://d3js.org/d3-hierarchy/pack — enclosure diagram, "only the leaf nodes can be compared accurately", `packSiblings`
- https://d3js.org/d3-shape/link and https://d3js.org/d3-shape/radial-link — `d3.link`, `linkHorizontal`, `linkRadial` accessors
- https://raw.githubusercontent.com/Kcnarf/d3-voronoi-treemap/master/README.md — dependencies, `clip`, `prng`, convergence, supported D3 versions
- https://cs.ubc.ca/~tmm/talks/vad/VAD-networks.pdf — Munzner's slides: radial node-link tree (1K–10K nodes), treemap (containment marks, 1M leaf nodes), connection versus containment versus position, which idioms show inner nodes
- https://homes.cs.washington.edu/~jheer/files/treemaps.pdf — Kong, Heer, Agrawala 2010: aspect ratio and luminance effects, treemap versus bar chart by data density, guidelines
- https://arxiv.org/pdf/1908.01277 — Woodburn, Yang, Marriott: treemap versus icicle versus sundown, and its summary of the 2001 four-way comparison
- https://faculty.cc.gatech.edu/~john.stasko/papers/ijhcs00.pdf — Stasko et al. 2000: treemap versus sunburst (abstract)
- https://www.data-to-viz.com/graph/treemap.html — treemap caveats: three levels, interactivity
- https://www.data-to-viz.com/graph/sunburst.html — sunburst caveats: labels, angles, outer rings exaggerated
- https://www.data-to-viz.com/graph/circularpacking.html — circle packing caveats: area reading, space efficiency
- https://www.data-to-viz.com/graph/dendrogram.html — the two dendrogram inputs, circular variant, state the distance metric
- https://raw.githubusercontent.com/Financial-Times/chart-doctor/main/visual-vocabulary/README.md — FT on treemaps: hard to read with many small segments
- Run locally against `d3@7.9.0`: the `stratify` error messages, `d3.hierarchy` on `group`/`rollup` output with `sum`, zero-value leaves, `node.path`
