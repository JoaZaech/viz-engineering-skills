# Networks

A designer reaches this family when the dataset is items plus **links between them** and the links are not a tree: who talks to whom, which modules import which, which products are bought together. The task targets are topology (clusters, hubs, bridges, cliques) and paths between nodes. The family splits on how a link is drawn: **node-link** charts draw each link as a connection mark between two positioned nodes and differ only in what fixes the node positions (forces, a line, a circle, axes); the **adjacency matrix** derives a table with nodes as both keys and draws each link as a cell. Node-link and matrix are two views of the same graph.

## From a table to nodes and links

D3 network layouts take a node array and a link array `{source, target, …}`. The usual derivations (core `d3` v7 bundle):

```js
// 1. Edge table (one row per relation or interaction) -> weighted links + node list
const links = d3.flatRollup(rows, D => D.length, d => d.from, d => d.to)      // or d3.sum of a weight
  .map(([source, target, value]) => ({source, target, value}));
const nodes = Array.from(new Set(links.flatMap(l => [l.source, l.target])), id => ({id}));
// undirected: normalise each pair first, e.g. [a, b].sort(), so a-b and b-a are one link

// 2. Membership table (item, group): authors of papers, products in orders -> co-occurrence links
const co = new d3.InternMap([], JSON.stringify);
for (const [, D] of d3.group(rows, d => d.group)) {
  const items = [...new Set(D.map(d => d.item))].sort();
  for (const [a, b] of d3.cross(items, items).filter(([a, b]) => a < b))
    co.set([a, b], (co.get([a, b]) ?? 0) + 1);
}
const coLinks = Array.from(co, ([[source, target], value]) => ({source, target, value}));
// a group of k items adds k(k-1)/2 links: filter by value, or cap the group size, before drawing

// 3. Node attributes used by most layouts
const degree = d3.rollup(links.flatMap(l => [l.source, l.target]), D => D.length, d => d);
const byId = new Map(nodes.map(d => [d.id, d]));     // join a node table for group, label, size
```

Do these before `d3.forceLink`, which replaces each link's `source` and `target` id with the node object.

## Force-directed graph (node-link diagram, network diagram)

- **Data:** nodes and links, undirected or directed, optionally a categorical node attribute (group) and a quantitative link weight. From a table: derivation 1 or 2. Munzner bounds it by density, links < 4 × nodes; naive force layouts do not scale well beyond 1K nodes, and a labelled static view holds far fewer (rule of thumb: about 100).
- **Task:** explore topology (clusters, hubs, bridges, isolated components) and trace paths between two nodes in a small or sparse network.
- **Mark and channels:** node = point mark, link = connection mark (line); position has no direct meaning and is left free so that linked nodes end up close and crossings are few; hue = node group, point size = degree or another node quantity, line width = link weight.
- **Shows well:** clusters and path tracing in small sparse graphs: Ghoniem, Fekete and Castagliola found node-link ahead of the matrix only for path-finding and for graphs of about 20 nodes or fewer.
- **Breaks when:** the graph is dense or large: links cross and occlude into a "hairball" in which neither paths nor clusters are readable; readers take proximity and edge length as data although both are layout artefacts, and long edges are more salient than short ones; node labels overlap; arrowheads for direction add clutter.
- **D3:** core bundle: `d3.forceSimulation(nodes).force("link", d3.forceLink(links).id(d => d.id)).force("charge", d3.forceManyBody()).force("center", d3.forceCenter(w/2, h/2))`, plus `d3.forceCollide`, `d3.forceX`/`forceY` for separate components. For a static chart call `.stop().tick(300)` and draw once. Gotchas: without `.id`, `source`/`target` are array indices; nodes and links are mutated (`x, y, vx, vy`); the default start positions and random source are deterministic, so a fixed input gives the same picture; nothing keeps nodes inside the frame, so clamp `x`/`y` or fit the viewBox to the extent.
- **Instead:** an adjacency matrix when the graph is dense or has more than a few dozen nodes (no crossings, every link visible; paths become hard to follow); a filtered or aggregated graph (strongest links, one node per cluster) when the overall structure is the message.

## Adjacency matrix (matrix view, network heatmap)

- **Data:** nodes and links, derived into a table with the node list as both row key and column key and the link (presence, or a quantitative weight) as the cell value; directed graphs use the full square, undirected ones are symmetric. From a table: derivation 1, then one cell per link (two for undirected). Munzner gives 1K nodes and 1M links.
- **Task:** summarize topology in a dense network (clusters, cliques, hubs); look up whether two given nodes are linked and how strongly; compare the link patterns of two nodes.
- **Mark and channels:** link = area mark (cell) at row = source, column = target; luminance or saturation = weight, or presence only; node = a row and a column with a label; the order of rows and columns is the main design choice.
- **Shows well:** every link without occlusion, at any density; with a good order, clusters appear as blocks on the diagonal, cliques as filled squares and hubs as filled rows; Ghoniem et al. found it ahead of node-link on most tasks above 20 nodes.
- **Breaks when:** the task is tracing a path over several links (the reader must jump between rows and columns: the one task where node-link stays ahead); rows are in an arbitrary order, which hides all structure; the graph is large and sparse (cells are nearly all empty and labels no longer fit); readers have not been shown how to read it.
- **D3:** core bundle: two `d3.scaleBand` over the ordered node ids, one `rect` per link, `d3.scaleSequential` for weight. No D3 function orders a matrix: sort ids by a group attribute then by degree, or by the leaf order of a clustering computed by hand; `reorder.js` offers seriation algorithms — `https://cdn.jsdelivr.net/npm/reorder.js@2.2.6/dist/reorder.min.js` (200; its use with D3 v7 not tested here). Gotcha: use the same order on both axes, and draw both `(i, j)` and `(j, i)` for undirected links.
- **Instead:** a force-directed graph for small sparse graphs and path tasks (paths visible; clutter with density); NodeTrix when the graph is sparse overall with dense communities.

## Arc diagram

- **Data:** nodes with an ordering attribute (time, sequence position, group then degree) and links, optionally weighted. From a table: derivation 1 plus a sort key per node. Rule of thumb: tens of nodes, since each needs a label slot on the line.
- **Task:** identify links relative to an order: which links are local and which span far; identify clusters and bridges when nodes are ordered by group.
- **Mark and channels:** node = point mark on one line, position = rank in the chosen order; link = connection mark drawn as a semicircle, its height = half the distance between its ends; line width = weight, hue = node group.
- **Shows well:** every node label (a guaranteed slot per node, which a 2D layout cannot give) and, with nodes ordered by group, clusters as nests of short arcs and bridges as tall arcs.
- **Breaks when:** the node order is arbitrary (arcs cross everywhere and no structure shows: the order is the chart); links are many (arcs overlap); overall topology is the task, which a 2D layout conveys better; long arcs dominate although their height encodes only rank distance.
- **D3:** core bundle, no layout: `x = d3.scalePoint(orderedIds, [left, right])`; each link is the path `M x1,y A r,r 0 0,1 x2,y` with `r = |x2 - x1| / 2`, drawing from the smaller to the larger x so arcs stay on one side. Gotcha: compute the order (by group, then degree) before building the scale; put directed links above the line for one direction and below for the other.
- **Instead:** an adjacency matrix with the same order (handles many links; no arcs to trace); a force-directed graph when no order is meaningful.

## Radial network (circular layout)

- **Data:** nodes and links, with a categorical attribute to group nodes around the circle; unweighted or lightly weighted. From a table: derivation 1 plus a node order. For quantitative flows between few entities use the chord diagram ([flow.md](flow.md)).
- **Task:** summarize which groups are linked to which; identify the nodes with many links.
- **Mark and channels:** node = point mark on a circle, angle = rank in the order (grouped by category); link = connection mark as a chord or inward curve; hue = group.
- **Shows well:** all labels (placed radially outside the circle) and the amount of linking between groups of neighbours on the circle; no node is hidden under a link, since links run inside and nodes sit on the rim.
- **Breaks when:** links are many: they cross and pile up in the centre; node order is arbitrary; links between neighbours on the circle are short and nearly invisible while links across it dominate.
- **D3:** core bundle, by hand: `angle = d3.scalePoint(orderedIds, [0, 2 * Math.PI])` (drop the duplicate end with `.padding(0.5)`), node at `d3.pointRadial(angle, r)`, links as quadratic curves through the centre (`Q 0,0`) or `d3.lineRadial().curve(d3.curveBundle.beta(0.85))` over [source, centre, target].
- **Instead:** hierarchical edge bundling when nodes have a hierarchy (bundles free the centre); an arc diagram for the same idea with horizontal labels; a chord diagram when link magnitude is the message.

## Hierarchical edge bundling

- **Data:** a compound network: a tree over the nodes (packages, regions, taxonomy) plus links between its leaves. From tables: build the tree from a path or parent column (`d3.stratify().path(…)`, see [hierarchy.md](hierarchy.md)), then turn the link table's ids into leaf-node pairs with a `Map` from id to leaf.
- **Task:** summarize which parts of the hierarchy are linked to which (group-to-group connectivity); with interaction, identify the links of one leaf.
- **Mark and channels:** leaf = point or text mark on a circle, angle from a radial cluster layout so that siblings are adjacent; link = connection mark drawn as a spline along the tree path between its two leaves, so links with nearby ends merge into bundles; bundling strength β sets how closely the spline follows the path.
- **Shows well:** high-level structure: bundles show how strongly two subtrees are connected, and the centre stays free compared with straight chords (Holten: clutter reduction; Munzner lists the task as edge-clutter reduction).
- **Breaks when:** a single link must be followed (inside a bundle individual links cannot be told apart; a lower β trades bundling for traceability); the hierarchy is arbitrary or flat (then bundles reflect nothing); link direction or weight matters, since both need an extra channel on thin overlapping lines.
- **D3:** core bundle: `d3.cluster().size([2 * Math.PI, r])(root)`; for each link `line(source.path(target))` with `d3.lineRadial().curve(d3.curveBundle.beta(0.85)).angle(d => d.x).radius(d => d.y)`; `node.path` returns the route up to the common ancestor and down. Gotchas: `curveBundle` works with lines only; draw links at low opacity or `mix-blend-mode: multiply` so bundle density is visible; highlighting one leaf's links on hover is what makes single links readable.
- **Instead:** an adjacency matrix ordered by the hierarchy (group-to-group blocks at any density; no node-link picture); a node-link graph of the collapsed hierarchy with one node per group and link width = number of links.

## Hive plot

- **Data:** nodes and links plus node attributes that are computed or given: one categorical attribute to assign each node to an axis (often 3 axes: e.g. sources, intermediaries, sinks) and one ordered attribute for the position along it (degree, centrality). From a table: derivation 1 and 3, then derive the class per node.
- **Task:** compare the structure of two or more networks, or of one network over time; summarize how node classes link to each other by a structural property.
- **Mark and channels:** node = point mark on a radial axis, axis = class (identity), radius along the axis = the ordered attribute (position on a common scale per axis); link = connection mark as a curve between adjacent axes; hue = link type.
- **Shows well:** patterns that depend only on network properties: the layout is a rule and not a simulation, so the same network always gives the same picture and differences between two plots reflect differences between the networks (Krzywinski et al.).
- **Breaks when:** the task concerns individual nodes or paths (nodes with equal values coincide on an axis and labels do not fit); links within one class need the axis duplicated; the axis assignment and ordering attribute are poorly chosen, since the picture shows nothing else.
- **D3:** core bundle, by hand: `angle = d3.scalePoint(classes, [0, 2 * Math.PI])`, `radius = d3.scaleLinear(d3.extent(nodes, d => d.degree), [r0, r1])`; draw each link as a cubic Bézier between the two `d3.pointRadial(angle, radius)` points with control points at the same radii and intermediate angles. No current D3 module provides it.
- **Instead:** an adjacency matrix ordered by class then by the same attribute (shows every link, including within-class ones); a force-directed graph when individual nodes and paths matter.

## Also in this family

| Chart | Data | Relation to the charts above |
|---|---|---|
| Chord diagram | square matrix of quantitative flows between few entities | Radial layout with nodes as arcs and link width = magnitude; the adjacency matrix in circular form. Full entry in [flow.md](flow.md) |
| NodeTrix | network that is sparse overall with dense communities, plus a cluster assignment | Hybrid: each dense community is drawn as a small adjacency matrix, links between communities as node-link lines (Henry, Fekete, McGuffin). By hand: lay out clusters as force nodes sized to their matrix; the authors report labels stop fitting in print above about a hundred nodes |
| Layered graph (Sugiyama layout) | directed, mostly acyclic network | Node-link with position along one axis = rank; for dependencies and processes. See the flowchart entry in [flow.md](flow.md) |
| Node-link on a map | nodes with geographic positions and links | Node positions fixed by geography; with weighted links it is a flow map ([flow.md](flow.md)) |
| Bipartite graph (two-column node-link) | two distinct node sets with links only between them | Each set on its own line, links as straight lines between; with weights it becomes a two-stage Sankey |
| Ego network (radial distance layout) | one focus node and its neighbourhood | Force or radial layout with radius = number of hops from the focus (`d3.forceRadial`); answers "what is near X" and drops the rest |
| Edge-bundled node-link | any network with node positions | Force-directed edge bundling merges nearby links into bundles without a hierarchy; reduces clutter and hides single links, as hierarchical bundling does |
| Multi-level force layout (sfdp) | large network plus a derived cluster hierarchy | Same encoding as force-directed, better algorithm; Munzner gives 1K–10K nodes and links before the hairball returns |
| Aggregated (meta-node) graph | network plus clusters | One node per cluster, link width = number of links between clusters; the node-link answer to a hairball |
| Tree layouts | a network that is a tree | No cycles: use [hierarchy.md](hierarchy.md) |

## Sources

- https://d3js.org/d3-force/simulation — node properties, alpha and the 300 default ticks, static layout with `stop` and `tick`, deterministic start
- https://d3js.org/d3-force/link — link format, `id` accessor, mutation of links, default distance and strength
- https://d3js.org/d3-force/many-body — default strength, Barnes–Hut approximation, `distanceMax`
- https://d3js.org/d3-shape/curve — `curveBundle`, default β 0.85, lines only, intended for hierarchical edge bundling
- https://d3js.org/d3-hierarchy/cluster and https://d3js.org/d3-hierarchy/hierarchy — radial cluster layout, `node.path`
- https://d3js.org/d3-array/group — `d3.group`, `d3.rollup`, `d3.flatRollup`
- https://cs.ubc.ca/~tmm/talks/vad/VAD-networks.pdf — Munzner's slides: force-directed placement (encoding, proximity and edge-length considerations, E < 4N, 1K nodes), adjacency matrix (1K nodes, 1M edges), node-link versus matrix strengths, sfdp, hierarchical edge bundling
- https://dblp.org/rec/conf/infovis/GhoniemFC04 and https://mozart.diei.unipg.it/gd/gd2014/data/uploads/gd2014-fekete-keynote.pdf (via search summary) — Ghoniem, Fekete, Castagliola 2004: matrix ahead above twenty vertices except for path finding
- https://ar5iv.labs.arxiv.org/html/0705.0599 — Henry, Fekete, McGuffin: NodeTrix definition, "globally sparse and locally dense", stated limits
- https://www.cg.tuwien.ac.at/courses/InfoVis/HallOfFame/2007/Grasberger/ (Holten 2006, via search summary) — bundling strength β, low-level versus high-level connectivity
- https://mk.bcgsc.ca/linnet and Krzywinski et al., Briefings in Bioinformatics, doi 10.1093/bib/bbr069 (via search summary; the site's certificate failed on direct fetch) — hive plot rules, reproducibility and comparability
- https://www.data-to-viz.com/graph/network.html — four network types, layout dependence, directed graphs hard to show
- https://www.data-to-viz.com/graph/arc.html — arc diagram: labels and clusters versus overall structure, node order
- https://www.data-to-viz.com/graph/edge_bundling.html — hierarchical edge bundling data: hierarchy plus adjacency
- https://datavizcatalogue.com/methods/network_diagram.html — limited data capacity, "hairballs"
- https://raw.githubusercontent.com/Financial-Times/chart-doctor/main/visual-vocabulary/README.md — FT on network and chord diagrams
- Run locally against `d3@7.9.0`: `node.path` output used for bundling
