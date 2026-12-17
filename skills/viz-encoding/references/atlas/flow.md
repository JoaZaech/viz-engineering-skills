# Flow and process

A designer reaches this family when the data is, or can be derived into, **links that carry a quantity**: how much moves from a source to a target (money, people, energy, cases), or which step follows which. The task targets are network targets on a weighted, directed network (paths, topology) plus part-to-whole comparison of the flows at each node. The family splits on what the link mark encodes: **flow charts** give the link a width proportional to a magnitude (Sankey, alluvial, parallel sets, chord, flow map); **process diagrams** give the link no magnitude and show only order and dependency (flowchart, swimlane, state machine, PERT).

## From a table to links

Most flow data arrives as a flat table. Every chart below consumes one of these three derived shapes; all the calls are in the core `d3` v7 bundle.

```js
// 1. Transaction table (one row per movement, with from/to columns) -> weighted link list
const links = d3.flatRollup(rows, D => d3.sum(D, d => d.amount), d => d.from, d => d.to)
  .map(([source, target, value]) => ({source, target, value}));
const nodes = Array.from(new Set(links.flatMap(l => [l.source, l.target])), id => ({id}));

// 2. Item table with categorical attributes A, B, C (one row per item) -> staged links.
//    Prefix every node id with its attribute: the same category name in two stages is two nodes.
const dims = ["A", "B", "C"];
const staged = d3.pairs(dims).flatMap(([a, b]) =>
  d3.flatRollup(rows, D => D.length, d => d[a], d => d[b])   // D.length = count; or d3.sum of a quantity
    .map(([s, t, value]) => ({source: `${a}:${s}`, target: `${b}:${t}`, value})));

// 3. Event log (case id, state or activity, timestamp) -> transitions between consecutive events
const steps = d3.groups(rows, d => d.caseId).flatMap(([, D]) =>
  d3.pairs(d3.sort(D, d => d.time), (p, q) => ({from: p.state, to: q.state})));
// then shape 1 on `steps` with D => D.length. For a Sankey, prefix each state with its step index.

// Square matrix for a chord: matrix[i][j] = flow from names[i] to names[j]
const names = nodes.map(d => d.id), index = new Map(names.map((n, i) => [n, i]));
const matrix = Array.from(names, () => new Array(names.length).fill(0));
for (const l of links) matrix[index.get(l.source)][index.get(l.target)] += l.value;
```

## Sankey diagram (river plot, energy flow diagram)

- **Data:** a directed, weighted, acyclic network: nodes (categorical) and links with `source`, `target`, `value` (quantitative, non-negative), over two or more stages. From a table: shape 1 above (group by source and target, sum the magnitude); node list = the distinct ids. Rule of thumb: a few dozen nodes.
- **Task:** summarize paths and identify the dominant flows: where a total comes from and where it ends up through intermediate steps; compare the links leaving or entering one node as parts of that node's total.
- **Mark and channels:** node = area mark (rectangle), horizontal position = stage, length = total throughflow; link = connection mark whose width (1D size) carries `value`; colour hue carries the source or target category.
- **Shows well:** the largest flows and losses, and which nodes a quantity passes through; link widths at one node stack, so they read as adjacent lengths that sum to the node.
- **Breaks when:** many nodes or many small links: crossings and overlaps make links untraceable, which is why weak links are usually filtered or merged into "other"; widths of links at different nodes are unaligned lengths on curved bands, so precise comparison across the chart fails; vertical position carries no data.
- **D3:** not in the core bundle. `d3-sankey` — `https://cdn.jsdelivr.net/npm/d3-sankey@0.12.3/dist/d3-sankey.min.js` (200), loaded after `d3`. `d3.sankey().nodeId(d => d.id).extent([[x0,y0],[x1,y1]])({nodes, links})` writes `x0,x1,y0,y1` on nodes and `width,y0,y1` on links; draw links with `d3.sankeyLinkHorizontal()` as paths with `fill: none` and `stroke-width = d.width`. Gotchas: without `.nodeId`, `source`/`target` are array indices; a cycle throws `circular link`; a link naming an absent node throws `missing: <id>`; the layout mutates its input.
- **Instead:** a grouped or stacked bar chart of the flows when the comparison is between magnitudes and not paths (aligned lengths, no path structure); an origin × destination heatmap for many nodes (no crossings; magnitude drops to colour luminance and multi-step paths are lost).

## Alluvial diagram

- **Data:** the same items observed at ordered stages (time points, or ordered categorical attributes): per stage, one categorical attribute giving each item's group. From a table: shape 2 (or shape 3 with step-indexed states); stages must stay in their given order.
- **Task:** summarize how group membership changes between consecutive states; identify which groups split, merge, grow or shrink.
- **Mark and channels:** per stage a stacked column of area marks, height = size of the group at that stage; ribbons between adjacent columns with width = number (or sum) of items moving between two groups; hue = group, usually of the first or last stage.
- **Shows well:** group sizes per stage (stacked lengths in one column) and the large movements between adjacent stages; flow runs one way, so no arrows are needed.
- **Breaks when:** many groups per stage (ribbons cross and thin ribbons vanish); a reader wants to follow one cohort across three or more stages, because ribbons are re-bundled at every column and identity is lost; columns are not normalised, so shares are not comparable across stages unless totals are equal.
- **D3:** `d3-sankey` (URL above) with stage-prefixed node ids, which also guarantees an acyclic graph; fix the stage with `.nodeAlign(d3.sankeyLeft)` or `sankeyJustify` and keep a meaningful group order with `.nodeSort(null)` (input order) or a comparator. A by-hand build is `d3.stack` per stage plus `d3.area` ribbons.
- **Instead:** a 100% stacked bar per stage when only the composition per stage matters (aligned lengths, no transitions); a transition matrix heatmap (from-group × to-group) when exact transition sizes between two stages matter.

## Parallel sets

- **Data:** a table with 2 or more categorical attributes (dimensions), one row per item or one row per combination with a count; few categories per dimension. From a table: count per combination of the first `i+1` dimensions for every adjacent pair, so each ribbon keeps the path it took through the earlier dimensions (shape 2 with the key extended to all dimensions so far).
- **Task:** discover dependency between categorical attributes; compare how the split on one dimension differs across the categories of another.
- **Mark and channels:** per dimension one horizontal line set of equal total length, divided into boxes whose length = frequency of the category (a part-to-whole bar); ribbons between adjacent dimensions with width = frequency of the combination; hue = categories of one chosen dimension, carried through all ribbons.
- **Shows well:** the marginal share of each category (length on a common line) and, for the coloured dimension, how its categories distribute over every other dimension.
- **Breaks when:** many dimensions or many categories: ribbons subdivide at each dimension and cross; the picture depends on the dimension order and on which dimension is coloured, and associations between non-adjacent, uncoloured dimensions are not readable. The original authors compare it to parallel coordinates, which carry about 10–15 axes.
- **D3:** `d3-sankey` (URL above): one node per (dimension, category), one link per distinct prefix combination, so several links may join the same two nodes; colour links by the first dimension's value and set `mix-blend-mode: multiply`. Gotcha: aggregating links per adjacent pair only (shape 2) yields an alluvial diagram, not parallel sets.
- **Instead:** a mosaic plot for two or three dimensions (area per combination, no crossings, order still matters); small multiples of stacked bars for one dimension against each of the others (aligned lengths, only pairwise structure).

## Chord diagram

- **Data:** a square matrix of quantitative flows between one set of entities (the same categories as source and target); directed (`matrix[i][j] ≠ matrix[j][i]`) or symmetric. From a table: shape 1, then the matrix derivation above. Rule of thumb: around a dozen entities.
- **Task:** summarize the flows among a small set of entities; compare the two directions of one pair (net winner) and each entity's total.
- **Mark and channels:** entity = arc on the circle (area mark), arc length = the entity's total outflow; chord = ribbon between two arcs, its width at each end = the flow in that direction; hue = entity; the angular order is free.
- **Shows well:** the few dominant pairwise flows and each entity's share of the total (arc length around one circle); asymmetry of a pair shows as a ribbon with unequal ends.
- **Breaks when:** many entities or a dense matrix: ribbons cross and occlude in the centre and weak flows are unreadable; ribbon widths are lengths along a curve at different orientations, so comparison is coarse; readers unfamiliar with the form need it explained. Bipartite flows (two distinct sets) waste the circle.
- **D3:** core bundle: `d3.chord()` (or `d3.chordDirected()` for one-way flows) on the matrix returns chords with `source`/`target` `{index, startAngle, endAngle, value}` and `.groups`; draw groups with `d3.arc()`, chords with `d3.ribbon().radius(r)` or `d3.ribbonArrow()`. Gotcha: `d3.chord` returns one chord per pair with the larger direction as `source`; z-order follows `sortChords`, so sort descending to keep small ribbons on top.
- **Instead:** an adjacency matrix heatmap ([networks.md](networks.md)) for more entities (no occlusion; magnitude on luminance); a Sankey when sources and targets are two distinct sets.

## Flow map (origin-destination map)

- **Data:** origin-destination links with a quantitative magnitude, plus a position (longitude/latitude) per node; optionally geometry for a base map. From a table: shape 1 on origin and destination ids, then join the coordinates from a node table. Filter to the largest flows before drawing.
- **Task:** summarize movement in space: locate where flows start and end, identify the dominant corridors, compare inflow with outflow at a place.
- **Mark and channels:** link = line mark between two positions, width (1D size) = magnitude, arrowhead = direction; node = point mark at its geographic position, optionally sized by total flow; position is fixed by geography.
- **Shows well:** the geographic pattern of the major flows (distance, direction, hubs). Jenny et al. found curved flows read better than straight ones, arrowheads better than tapered width for direction, and flows between point nodes better than flows between areas.
- **Breaks when:** many flows: lines overlap, cross at acute angles and pass under unrelated nodes, and short flows between dense places are hidden; long flows dominate attention regardless of magnitude; node positions cannot be moved to reduce clutter.
- **D3:** core bundle: `d3.geoPath(projection)` on `{type: "LineString", coordinates: [o, d]}` draws a great-arc link; for a planar curve build a quadratic Bézier by hand with the control point offset perpendicular to the chord. Width from `d3.scaleLinear` with zero at zero. A base map needs TopoJSON decoding: `https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js` (200). Gotcha: draw thin flows over thick ones and enlarge arrowheads of thin flows.
- **Instead:** an origin × destination matrix heatmap ordered by region (every pair visible; geography lost); a proportional symbol or choropleth map of net flow per place (spatial pattern kept; pairs lost).

## Flowchart and layered process diagram (workflow, DAG, directed graph)

- **Data:** a directed network of steps (nodes: categorical name, optionally a type such as decision or start/end) and transitions (links, optionally with a condition label); no magnitude on links. From a table of steps with a predecessor column: one link per (predecessor, step); from an event log: shape 3, keeping the distinct transitions. Rule of thumb: a few dozen nodes per view.
- **Task:** identify paths and topology: what follows what, where the process branches, joins or loops; locate one step and its predecessors and successors.
- **Mark and channels:** node = area mark holding its label, shape = node type; link = connection mark with an arrowhead; position along the flow direction = rank (longest path from the start); position across it is free and chosen to reduce crossings.
- **Shows well:** order and dependency along short paths, and branch and merge points, because ranks align steps at the same distance from the start.
- **Breaks when:** many nodes or links: crossings and long links make paths hard to trace; cycles (rework loops) need back-links against the flow direction; a reader wants quantities, which the links do not carry.
- **D3:** not in the core bundle (no layered-graph layout). `d3-dag` — `https://cdn.jsdelivr.net/npm/d3-dag@1.1.0/bundle/d3-dag.iife.min.js` (200), loaded after `d3`, adds to the `d3` global: `d3.graphConnect()([[source, target], …])` or `d3.graphStratify()` on `{id, parentIds}` rows, then `d3.sugiyama()(graph)` writes `x,y` on `graph.nodes()` and `points` on `graph.links()`. Alternative with rank direction and cycle handling: `https://cdn.jsdelivr.net/npm/@dagrejs/dagre@1.1.4/dist/dagre.min.js` (200), global `dagre`. Gotchas: give every node a width and height large enough for its label (`sugiyama().nodeSize`, or per node in `dagre`); `d3.tree` only fits a process with no merges.
- **Instead:** a Sankey when each transition has a count (magnitude added, labels and node types lost); an indented list or table of steps for a strictly linear process.

## Also in this family

| Chart | Data | Relation to the charts above |
|---|---|---|
| Swimlane diagram (cross-functional flowchart) | steps, transitions, plus one categorical attribute (actor) per step | Flowchart with the across-flow position fixed by the actor lane; hand-offs show as links that cross lanes |
| BPMN diagram | steps, events, gateways, actors | Swimlane flowchart with a standardised shape vocabulary; read by people trained in the notation |
| Value stream map | process steps with quantitative attributes (cycle time, wait time, inventory) | Linear flowchart with a data box per step and a timeline of value-adding versus waiting time underneath |
| State machine (state transition diagram) | states and labelled transitions, cycles expected | Directed node-link graph with cycles expected; laid out as a layered graph (`dagre`, `d3-dag`) or with a force layout. A UML diagram |
| PERT chart / network schedule | tasks with durations and predecessor lists | Layered DAG of tasks; node holds duration and slack, critical path highlighted. Gantt shows the same tasks on a time axis |
| Process map (directly-follows graph) | event log: case, activity, timestamp | Flowchart derived from data (shape 3) with link width or label = transition count; between a flowchart and a Sankey |
| Sankey with cycles | weighted directed network with loops | `d3-sankey` rejects cycles; `d3-sankey-circular` routes back-links around the diagram (see Sources for its state with D3 v7) |
| Transition matrix (origin-destination matrix) | square matrix of flows | Heatmap of the chord's input; the fallback named under Chord, Alluvial and Flow map |
| Sequence sunburst / icicle | ordered paths with counts | Paths from a common start drawn as a hierarchy ([hierarchy.md](hierarchy.md)): each ring is a step; keeps whole paths that an alluvial diagram re-bundles |
| Funnel chart | ordered stages with one count each | A Sankey with a single path and only the drop-off shown; see the composition family |
| Waterfall chart | ordered additions and subtractions to a total | Flow of one quantity through steps as floating bars; the FT vocabulary files it under Flow; see the deviation family |
| Arc diagram, network diagram | nodes and links | Unweighted or weakly weighted relations: see [networks.md](networks.md) |

## Sources

- https://raw.githubusercontent.com/d3/d3-sankey/master/README.md — node/link input format, `nodeId`, `nodeAlign`, `nodeSort`, written properties, `sankeyLinkHorizontal`, "acyclic network"
- https://d3js.org/d3-chord/chord — matrix input, chord and group objects, `chordDirected`, sorting
- https://d3js.org/d3-chord/ribbon — `d3.ribbon`, `d3.ribbonArrow`
- https://d3js.org/d3-array/group — `d3.group`, `d3.rollup`, `d3.flatRollup` signatures and return types
- https://raw.githubusercontent.com/erikbrinkman/d3-dag/main/README.md — Sugiyama, Zherebko and grid layouts, `graphStratify`, written coordinates
- https://raw.githubusercontent.com/dagrejs/dagre/master/README.md — purpose and maintained package name
- https://raw.githubusercontent.com/tomshanley/d3-sankey-circular/master/README.md — circular-link Sankey; README targets older D3, and its 0.34.0 build threw `nodeById.get is not a function` when run against the D3 v7 bundle alone
- https://www.data-to-viz.com/graph/sankey.html — Sankey definition, alluvial as a sub-type, node order and weak-link caveats
- https://www.data-to-viz.com/graph/chord.html — chord data (adjacency matrix), group order, clutter, "not straightforward to understand", bipartite case
- https://datavizcatalogue.com/methods/sankey_diagram.html — Sankey description
- https://datavizcatalogue.com/methods/parallel_sets.html — parallel sets description
- https://datavizcatalogue.com/methods/flow_map.html — flow map description, bundling to reduce clutter
- https://datavizcatalogue.com/blog/sankey-diagrams-parallel-sets-alluvial-diagrams-whats-the-difference/ — the distinction between Sankey, parallel sets and alluvial
- https://raw.githubusercontent.com/Financial-Times/chart-doctor/main/visual-vocabulary/README.md — FT Flow category: Sankey, waterfall, chord, network
- https://tableau.com/sites/default/files/2023-01/Kosara_TVCG_2006.pdf — Kosara, Bendix, Hauser 2006, Parallel Sets: frequency-based boxes and ribbons, parallel coordinates carry about 10–15 axes
- https://web.engr.oregonstate.edu/~zhange/images/FlowMapPaper.pdf — Jenny et al., Design principles for origin-destination flow maps: user-study findings and layout principles
- https://ar5iv.arxiv.org/html/0812.1242 (via search summary) — Rosvall and Bergstrom 2010: alluvial diagram as clusters per state with stream fields between them
- Run locally against `d3@7.9.0`, `d3-sankey@0.12.3`, `d3-dag@1.1.0`, `@dagrejs/dagre@1.1.4`: the three derivations, the error messages, written properties and globals quoted in the D3 lines (`d3-dag` 1.1.0 laid out a two-node cycle without an error)
