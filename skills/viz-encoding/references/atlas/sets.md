# Sets and overlaps

A designer comes here when items can belong to several sets at once (genes in pathways, users with features, respondents ticking several options) and the task is about the overlaps: identify the size of one intersection, compare intersections, find the extremes among them, or summarise which sets tend to occur together (similarity). The data is a set dataset, usually stored as a table of items with one boolean column per set, or one row per (item, set). The distinction that splits the family is whether an overlap is drawn as overlapping regions (Euler-based, read by containment and area) or as a row or column in an aligned layout (matrix- and aggregation-based, read by position and length). With n sets there are 2^n possible combinations, which is what the region-based charts cannot keep up with.

## Venn diagram

- **Data:** 2 or 3 sets, with the count of every one of the 2^n combinations (zero included). From an item × set table: group items by their exact membership combination, count.
- **Task:** Identify the size of one intersection; summarise which combinations exist. The comparison made is the labelled counts in the regions, not the region sizes.
- **Mark and channels:** One area mark (closed curve, usually a circle) per set; membership by containment; set on colour hue; every possible overlap is drawn, so the layout is fixed and the counts are printed as text.
- **Shows well:** The logical structure of 2 or 3 sets with little training: closed curves indicate membership strongly (Alsallakh et al.). A fixed layout makes two diagrams of the same sets comparable region by region.
- **Breaks when:** There are more than three sets (data-to-viz): beyond three, circles cannot draw all 2^n regions, and the curve shapes that can produce regions too small and irregular to find. Region area does not match the count, and empty combinations are still drawn, so the picture alone misleads; FT lists Venn as "generally only used for schematic representation".
- **D3:** Core, by hand for the fixed layout: 2 or 3 `circle` elements at fixed centres with `fill-opacity`, counts as `text` at fixed region positions. Region-specific fills or hover need the region paths, built from arcs between the circle intersection points or with `clipPath`.
- **Instead:** An area-proportional Euler diagram when the sizes should be visible; an UpSet plot beyond three sets, which trades the familiar picture for aligned bars.

## Euler diagram (area-proportional Venn, scaled Venn)

- **Data:** 2 or 3 sets with their sizes and intersection sizes; only the combinations that exist are drawn. Derivation as Venn.
- **Task:** Summarise how sets relate (disjoint, overlapping, one inside another) and roughly how large the overlaps are; identify inclusion and exclusion.
- **Mark and channels:** One area mark (circle or ellipse) per set; membership by containment; set size and overlap size on area; set on colour hue.
- **Shows well:** Subset and disjoint relations at a glance; a dominant or negligible overlap. Area-proportional Euler diagrams with numeric labels supported set-cardinality tasks best in Stapleton et al. 2019 (via search summary).
- **Breaks when:** The areas cannot be made right: with circles an exact area-proportional diagram exists in general only for two sets, so three-set circle layouts often show wrong region sizes; ellipses (eulerAPE) are accurate for most three-set data (Alsallakh et al.). Area is a low-ranked magnitude channel, and lens-shaped overlaps are harder to judge than rectangles. Limited to few sets by clutter and drawability.
- **D3:** Separate module `@upsetjs/venn.js` 2.0.0, the maintained fork of Ben Frederickson's venn.js (global `venn`): https://cdn.jsdelivr.net/npm/@upsetjs/venn.js@2.0.0/build/venn.min.js. Input `[{sets: ["A"], size: 12}, {sets: ["A","B"], size: 2}]`; `d3.select(el).datum(sets).call(venn.VennDiagram())`, or `venn.layout(sets, {width, height})` to get circles and region paths for your own rendering. The circle layout is a best fit, so print the counts. The original `venn.js` 0.2.20 depends on `d3-selection` 1.
- **Instead:** For two sets, one stacked bar with three segments (only A, both, only B): lengths instead of lens areas, without the set picture. For more sets, an UpSet plot or a linear diagram.

## UpSet plot

- **Data:** More than three and fewer than about 30 sets (upset.app), any number of items. From an item × set table: build each item's membership combination, group by it, count; this gives the exclusive intersections. Also each set's total size. Optionally an item attribute summarised per intersection.
- **Task:** Compare intersection sizes; find the largest and the empty combinations (extremes); identify the size of one specific combination; with attribute plots, compare a distribution across intersections.
- **Mark and channels:** A combination matrix with sets on one axis and intersections on the other: one point mark per cell, filled if the set takes part, the filled points of one intersection joined by a line. One line mark (bar) per intersection with size on length, aligned with the matrix; a second bar chart with one bar per set for set size.
- **Shows well:** Intersection sizes on aligned length, the most accurate comparison this family offers; many sets without geometric constraints; sorting by size brings the dominant combinations to the front, sorting by degree groups pairwise, triple and higher overlaps.
- **Breaks when:** The reader is untrained: the matrix needs explaining, and for fewer than four sets an area-proportional Venn may serve better (upset.app). Non-empty intersections can reach 2^n, so the plot must be truncated or scrolled. With very unequal set sizes, large intersections mainly reflect large sets. Whether intersections are exclusive or inclusive changes every bar and must be stated.
- **D3:** Core, by hand: `d3.rollup(items, v => v.length, d => sets.filter(s => d[s]).join("&"))` for the exclusive counts; one `d3.scaleBand` for intersections, one for sets; bars with `d3.scaleLinear`; a grid of circles and one line per intersection from its first to its last member set. Sort the intersection band by count or by degree. UpSet.js (`@upsetjs/bundle`) renders it without D3 but is AGPL-licensed.
- **Instead:** A Venn or Euler diagram for two or three sets, which is more familiar. A pairwise overlap matrix for more than about 30 sets, which loses all higher-order intersections.

## Linear diagram

- **Data:** Roughly up to ten sets (rule of thumb) and the non-empty membership combinations, optionally with their counts. Derivation as UpSet.
- **Task:** Identify whether sets intersect, whether one contains another, or whether they are disjoint; with proportional widths, compare combination sizes.
- **Mark and channels:** One row per set and one column per non-empty combination; a set is drawn as horizontal line segments in the columns it takes part in, so two sets overlap where their segments share a column. Combination on horizontal position (and count on column width, if proportional); set on vertical position and colour hue.
- **Shows well:** Intersection, inclusion and exclusion: in Chapman et al. 2014 the linear diagram outperformed Venn and Euler diagrams on these tasks (reported in Alsallakh et al.). No curve-drawing constraints, so any set family can be drawn.
- **Breaks when:** A set breaks into many separate segments, which makes it hard to see as one object; column order decides how many breaks there are. Many combinations make the columns too narrow, and proportional widths make rare combinations vanish.
- **D3:** Core, by hand: `d3.scaleBand` for the set rows; column `x` from `d3.cumsum` of counts (proportional) or a second `d3.scaleBand` (equal); one `rect` or thick `line` per (set, run of adjacent columns). Order the columns to minimise the number of segments per set, and merge adjacent columns of the same set into one segment.
- **Instead:** An UpSet plot when sizes must be compared accurately (bars on a common baseline) or there are more sets; an Euler diagram for two or three sets.

## Set membership matrix (element–set matrix, binary heatmap)

- **Data:** Items × sets as booleans, up to a few hundred items per screen (rule of thumb), any moderate number of sets. This is the raw item × set table, reordered.
- **Task:** Lookup which sets one item belongs to; browse for groups of items with the same membership pattern; summarise how full each set is.
- **Mark and channels:** One area mark (cell) per (item, set), filled if the item is a member; item on one position axis, set on the other. Row and column order are derived (by degree, by membership pattern, or by clustering).
- **Shows well:** Individual items, which every aggregating chart in this family hides; blocks of items with identical patterns once rows are sorted. Fairly scalable in both items and sets, with no edge crossings or drawability constraints (Alsallakh et al.).
- **Breaks when:** Rows and columns are left in input order: the visible patterns depend on the ordering (Alsallakh et al.). Intersection sizes are never stated and must be counted. Too many items for one row each.
- **D3:** Core: two `d3.scaleBand`s and one `rect` per true cell. Sort rows by the membership bit pattern (`d3.sort` on the combination string) so that identical patterns form blocks; use canvas for many thousands of cells.
- **Instead:** An UpSet plot, which aggregates each block of identical rows into one bar: it gains readable sizes and loses the individual items.

## Pairwise overlap matrix (set matrix, co-occurrence heatmap)

- **Data:** Sets × sets with one quantitative value per pair: the size of the pairwise intersection, or a similarity such as Jaccard = |A ∩ B| / |A ∪ B|. From an item × set table: for every pair of sets, count the items in both. Works for many sets, beyond the UpSet range.
- **Task:** Summarise which sets occur together (similarity); find the most and least overlapping pairs (extremes); browse for clusters of related sets.
- **Mark and channels:** One area mark (cell) per pair of sets; both axes list the sets; overlap on colour luminance; the diagonal holds set size or is left empty. The matrix is symmetric, so one triangle is enough.
- **Shows well:** Every pair at once without crossings; groups of mutually overlapping sets as blocks, once the sets are ordered by similarity.
- **Breaks when:** Higher-order intersections matter: three sets with large pairwise overlaps need not share any item (Wikipedia's UpSet article notes the same limit). Colour luminance gives only coarse magnitudes. Raw counts are dominated by the largest sets, which is the reason for normalising to Jaccard.
- **D3:** Core: `d3.cross(sets, sets)` for the pairs, two `d3.scaleBand`s with the same domain, `d3.scaleSequential` for the fill. Order the sets by a clustering or by total overlap; alphabetical order hides the blocks.
- **Instead:** An UpSet plot when the number of sets allows it and higher-order overlaps matter. A chord diagram (network family) draws the same pairwise values as ribbons, with crossings.

## Radial Sets

- **Data:** A large number of items in a moderate number of sets (the paper's introduction speaks of about 30 or fewer, via search summary). Derived: per set, a histogram of its items by degree (the number of sets an item belongs to), and the overlap sizes between pairs or triples of sets.
- **Task:** Summarise how much of each set is shared and with how many other sets (a distribution of degree per set); compare overlaps between pairs of sets; in the interactive original, select items by overlap.
- **Mark and channels:** One region per set, arranged on a circle and containing a histogram of its items by degree (line marks, count on length); connection marks (links) between the regions of two or three sets, with overlap size on thickness.
- **Shows well:** Per set, the split between exclusive and shared items, on aligned bars inside each region; the strongest pairwise overlaps. Scales in the number of items because items are aggregated (Alsallakh et al.).
- **Breaks when:** Many pairs overlap: the links cross and occlude in the centre, as in any radial node-link layout. Overlap size on link thickness is read coarsely. Histograms in different regions are rotated against each other, so they are compared on unaligned scales. Designed as an interactive tool; a static frame answers little.
- **D3:** No module; by hand in core: `d3.pie` (equal or size-proportional angles) for the set sectors, radial bars with `d3.arc` and a `d3.scaleLinear` on radius for the degree histograms, curved `path`s (`d3.line` with `d3.curveBundle`, or `d3.ribbon`) with `stroke-width` for the overlaps.
- **Instead:** An UpSet plot sorted or grouped by degree gives the same exclusive-versus-shared reading on aligned bars; a pairwise overlap matrix gives the pair overlaps without crossings. Both lose the single compact overview.

## Also in this family

| Chart | Data | Relation to the charts above |
|---|---|---|
| Set-size bar chart | 1 bar per set, items counted once per set they belong to | The UpSet plot's set-size margin on its own; says nothing about overlaps and its bars sum to more than the number of items |
| Euler diagram with glyphs | few sets + individual items | An Euler diagram with one point mark per item inside the regions; shows items where the plain diagram shows only regions |
| Overlays (Bubble Sets, LineSets, KelpFusion) | items with fixed positions (a map, a scatterplot, a network) + set membership | Draws each set as a contour or line over items whose position already means something; Alsallakh et al.: limited in items and sets, with crossing and overlap artefacts |
| Element–set node-link diagram (bipartite graph) | items and sets as two node types, membership as links | The membership matrix drawn with connection marks; shows items as objects but scales poorly because of edge crossings. Network family |
| Karnaugh map | few sets, all 2^n combinations | A grid with one cell per combination, the count on colour or as text: a Venn's regions on aligned cells |
| Mosaic plot / Double-Decker plot | few sets as binary categorical attributes | Recursive split of a rectangle by membership in each set, combination size on area. Composition family (Marimekko) |
| Parallel Sets | few sets as binary categorical attributes | One axis per set, ribbons for combinations with size on width. Flow family |
| Chord diagram of pairwise overlaps | sets × sets overlap counts | The pairwise overlap matrix as ribbons on a circle. Network family |
| OnSet | few sets, items as cells of a fixed grid | One pixel matrix per set with interactive AND/OR composition; an interactive technique, not a static chart |

## Sources

- https://upset.app/ — UpSet by its authors (Lex, Gehlenborg, Strobelt, Vuillemot, Pfister 2014): anatomy, sorting, the 3-to-30 set range, set-size caveat
- https://kar.kent.ac.uk/52106/ (PDF read from https://www.cvast.tuwien.ac.at/sites/default/files/bibcite/459/publik_262247.pdf) — Alsallakh et al., "The State-of-the-Art of Set Visualization", CGF 2016: six categories, strengths and weaknesses table, circle and ellipse limits of area-proportional diagrams, Chapman et al. 2014 result for linear diagrams, Radial Sets, overlays
- https://www.data-to-viz.com/graph/venn.html — Venn: at most three sets, label regions with numbers, UpSet beyond
- https://datavizcatalogue.com/methods/venn_diagram.html — Venn description
- https://raw.githubusercontent.com/Financial-Times/chart-doctor/main/visual-vocabulary/README.md — FT Visual Vocabulary's Venn entry
- https://en.wikipedia.org/wiki/UpSet_plot — UpSet components, set limit, co-occurrence heat map as the alternative that cannot show higher-order intersections
- https://github.com/benfred/venn.js — original area-proportional Venn/Euler layout library, input format
- https://github.com/upsetjs/venn.js — maintained fork: `VennDiagram` and `layout` APIs
- https://github.com/upsetjs/upsetjs — UpSet.js bundle API, input format, AGPL licence
- https://d3js.org/d3-shape/pie — `d3.pie` for the Radial Sets sectors
