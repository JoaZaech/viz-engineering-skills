# Atlas by encoding

The reverse lookup: from an encoding (a mark and a channel per attribute, the output of `viz-encoding` step 3) to the charts that already use it. One row per chart with a full entry in a family file; a chart that sits in two families has one row naming both. The rarer variants at the end of each family file are not indexed: reach them through the family lookups in [chart-atlas.md](../chart-atlas.md) or by grep.

Don't read this file whole: grep the rows for your main value's channel (`grep '^| position (common)' by-encoding.md`), then pick your mark.

Rows are sorted by the channel that carries the **main value** (the quantitative attribute the chart is read for), in the order of the effectiveness ranking in [marks-channels.md](../marks-channels.md#4-channel-effectiveness-ranking); after the ranked channels come the main values with no rank there (count of marks, motion, written text) and charts with no main value (structure only).

Every cell uses one fixed vocabulary, so a grep finds every chart that uses a channel:

- **Channels:** `position (common)`, `position (unaligned)`, `length`, `angle`, `area`, `luminance`, `saturation`, `hue`, `shape`, `region`, `motion`; links as `connection` and `containment`; `count` when the number of marks carries the value; `text` when the value is written.
- **Attributes:** `cat`, `ord`, `quant`, `time` (an ordered key), written `attribute→channel`.
- **Family:** the file `atlas/<family>.md`; open the chart's `## <Chart>` entry there for its Data, Breaks when and D3 lines.

| Main value on | One mark is | Other attributes on | Chart | Family |
|---|---|---|---|---|
| position (common) | point per item | quant→position (2nd axis); cat→hue; cat→shape | Scatter plot | relationship |
| position (common) | point per item; line for the fit; area for its interval | quant→position (2nd axis); fit→position | Scatter plot with trend line | relationship |
| position (common) | point per item | quant→position (2nd axis); quant→area; cat→hue | Bubble chart | relationship |
| position (common) | point per time step, connection between steps | quant→position (2nd axis); time→connection order | Connected scatter plot | relationship |
| position (common) | point per item | 3 shares→position in a triangle; hue or area free | Ternary plot | relationship |
| position (common) | point per item | 2 derived quant→position; cat→hue | Projection scatter plot | multivariate |
| position (common) | point per item; line per attribute (arrow) | loadings→direction and length of the arrow | Biplot | multivariate |
| position (common) | point per term | 2 ranks→position; diverging quant→hue and luminance | Term scatterplot | text |
| position (common) | point per time step, connection per series | time→position; cat→hue | Line chart | change-over-time |
| position (common) | connection per series | time→position; value derived to an index; cat→hue | Indexed line chart | change-over-time, deviation |
| position (common) | line per series, one small panel per series | time→position; cat→region | Small-multiple line charts | change-over-time |
| position (common) | line of steps per series | time→position; duration→length | Step chart | change-over-time |
| position (common) | area per series, from zero | time→position; value also as length | Area chart | change-over-time |
| position (common) | line per season, panels side by side | cyclic ord→region; ord (year)→position in panel | Cycle plot | change-over-time |
| position (common) | line per series, no axes, word-sized | time→position | Sparkline | tables-values |
| position (common) | line per series; area between the series and a reference | time→position; gap→length; sign→hue | Surplus/deficit filled line | deviation |
| position (common) | line or area per text segment | time or text position→position; sign→hue | Sentiment timeline | text |
| position (common) | line per ensemble member | time→position; overlap→luminance (opacity) | Spaghetti plot | uncertainty |
| position (common) | area per quantile pair, nested, around a central line | time→position; probability→luminance | Fan chart | uncertainty |
| position (common) | area per band (bounds), line for the estimate | ord→position | Confidence band | uncertainty |
| position (common) | line per interval, on a point or bar | cat→region | Error bars | uncertainty |
| position (common) | point per study; line per interval | cat→region; weight→area; pooled estimate→shape (diamond) | Forest plot | uncertainty |
| position (common) | area per item, density along the value axis | density→luminance (opacity) | Gradient plot | uncertainty |
| position (common) | point per item at each of two states, connection between them | change→angle (tilt); cat→text at the ends | Slope chart | change-over-time, ranking |
| position (common) | point per item per time step, connection per item | rank (ord)→position; time→position; cat→hue | Bump chart | change-over-time, ranking |
| position (common) | glyph per period (wick and body) | 4 quant→position; direction→hue | Candlestick chart | change-over-time |
| position (common) | point per value | cat→region; 2nd cat→hue or shape | Dot plot | comparison |
| position (common) | point per category, with a line to the baseline | cat→region; value also as length | Lollipop chart | comparison |
| position (common) | point per category (lollipop adds a line) | rank→region order | Ordered dot plot and lollipop | ranking |
| position (common) | two points per row, connection between them | cat→region; gap→length; end→hue | Dumbbell | comparison |
| position (common) | point per indicator; area for the peers' IQR | cat→region; normalised to a shared centre line; significance→hue | Spine chart | deviation |
| position (common) | point or short line per event | cat→hue or region (lane); label→text | Timeline | change-over-time |
| position (common) | line (bar) per interval | duration→length; cat→region (row); cat→hue; dependency→connection | Gantt chart | change-over-time |
| position (common) | glyph per group (box, whiskers, outlier points) | cat→region | Box plot | distribution |
| position (common) | nested area per letter value, per group | cat→region | Letter-value plot | distribution |
| position (common) | point per item | cat→region; jitter carries nothing; hue free | Strip plot | distribution |
| position (common) | point per item, packed without overlap | cat→region; count→swarm width | Beeswarm plot | distribution |
| position (common) | area or line per group | density→position (2nd axis); cat→hue | Density plot | distribution |
| position (common) | line (step) per group | cumulative share→position (2nd axis); cat→hue | Cumulative distribution | distribution |
| position (common) | per group: half-violin area, box, points | density→length (width); cat→region | Raincloud plot | distribution |
| position (common) | point per item per pair of attributes | attribute pair→region (cell); cat→hue | Scatter plot matrix | relationship |
| position (common) | tick per occurrence (dispersion) or cell per segment (TileBars) | term→region (row); frequency→luminance (TileBars) | Term distribution plot | text |
| position (common) | point per leaf, connection per merge | merge distance→position along depth; leaves aligned | Dendrogram | hierarchy |
| position (common) | connection or area per series in polar coordinates (value on the radius) | cycle position→angle | Radial line chart | change-over-time |
| position (unaligned) | line per item across parallel axes | attribute→region (axis order); cat→hue | Parallel coordinates | multivariate |
| position (unaligned) | closed line or area per item on radial axes | attribute→angle (axis); cat→hue | Radar chart | comparison |
| position (unaligned) | point per node on a radial axis, connection between axes | cat→region (axis); link type→hue | Hive plot | networks |
| position (unaligned) | area per group above its own baseline, overlapping | ord or cat→position (stacked baselines); density→length | Ridgeline plot | distribution |
| length | line (bar) per category | cat→region | Bar chart | comparison |
| length | line (bar) per category, sorted | rank→region order | Ordered bar | ranking |
| length | line (bar) per (outer, inner) key | outer cat→region; inner cat→hue | Grouped bar | comparison |
| length | line (bar) per (level, group), back to back | cat or ord→region; group→side and hue | Paired bar; Population pyramid | comparison, distribution |
| length | line (bar) per period | time→position | Column chart over time | change-over-time |
| length | area (bar) per bin, bars touching | bin→position | Histogram | distribution |
| length | line (bar) per measure, tick for the target | target→position; ordered ranges→luminance | Bullet chart | comparison |
| length | line (bar) per category, radiating from a circle | cat→angle; racetrack form puts the value on angle | Radial bar | comparison |
| length | line (bar segment) per (main, stacked) key | main cat→region; stacked cat→hue; only total and first segment aligned | Stacked bar chart | composition |
| length | line (bar segment) per (main, stacked) key, normalised | share→length; first and last segment aligned | 100% stacked bar chart | composition |
| length | floating line (bar) per step | ord→position; running total→position; sign→hue | Waterfall chart | composition, deviation |
| length | area per stage, centred and stacked | ord (stage)→position | Funnel chart | composition |
| length | area (layer) per category | time→position; value→thickness, only bottom layer aligned; cat→hue | Stacked area chart | composition |
| length | area (layer) per category, normalised | share→thickness; bottom and top layer aligned | 100% stacked area chart | composition |
| length | area (layer) per category around a moving baseline | time→position; value→thickness, none aligned; cat→hue | Streamgraph; ThemeRiver | composition, text |
| length | line (bar) per level from a reference line | sign→side and hue | Diverging bar | deviation |
| length | line (bar segment) per (question, answer), centred | answer (ord)→diverging hue and luminance | Diverging stacked bar | deviation |
| length | line (bar) per variable across a base value | low/high case→side and hue; sorted by swing | Tornado chart | deviation |
| length | line (bar) per category; line with points for the cumulative share | cumulative share→position; descending order | Pareto chart | ranking |
| length | line (bar) per (item, attribute) cell | rank→row order; attribute→region (column); weighted bars stack into the score | Ranked table with bars | ranking |
| length | line (bar) per cell beside the printed number | sort attribute→row order; attribute→region (column) | Table with in-cell bars | tables-values |
| length | line (bar) per term | rank→position; term→text | Ranked term bar chart | text |
| length | filled line (bar) in a full-length track | share→angle in the ring form; value→text | Progress bar and progress ring | tables-values |
| length | area per group, mirrored width | value→position; cat→region | Violin plot | distribution |
| length | area per item (slab); point and lines for summary and intervals | value→position; density→length (width) | Density slab with interval | uncertainty |
| length | per item a star (spokes) or a small profile glyph | item→region (grid); attribute→angle (spoke) | Star plot and other glyph small multiples | multivariate |
| length | area (rectangle) per node, children under their parent | depth→position (band); adjacency shows the parent | Icicle | hierarchy |
| length | area per node (throughflow); connection per link (width) | stage→position; cat→hue | Sankey diagram | flow |
| length | stacked area per group per stage; ribbon per transition (width) | stage→position; group→hue | Alluvial diagram | flow |
| length | box per category per dimension; ribbon per combination (width) | dimension→position; cat→hue | Parallel sets | flow |
| length | arc per entity (arc length); ribbon per flow (width at each end) | entity→hue; angular order free | Chord diagram | flow |
| length | connection per origin–destination pair (width) | geography→position; direction→arrowhead; node total→area | Flow map | flow, spatial |
| length | line (bar) per intersection; point per (set, intersection) cell | membership→filled point; set size→second bar chart | UpSet plot | sets |
| length | histogram bars per set; connection per overlap (thickness) | set→region on a circle | Radial Sets | sets |
| angle | area (wedge) per category | value also as area; cat→hue | Pie chart | composition |
| angle | area (ring segment) per category | value as arc length and area, no centre angle; cat→hue | Donut chart | composition |
| angle | area (annular sector) per node | depth→position (ring); top-level ancestor→hue | Sunburst | hierarchy |
| angle | needle or filled arc | bands→hue or luminance | Gauge | tables-values |
| area | point (circle) per category | position only separates; cat→hue | Proportional symbol | comparison |
| area | point per place at its geographic position | geography→position; cat→hue | Proportional symbol map | spatial |
| area | area (rectangle) per (key 1, key 2) | key 1 share→width; key 2 share→height; key 2→hue | Marimekko | comparison, composition |
| area | area (rectangle) per leaf | nesting→containment; group→hue or quant→luminance | Treemap | hierarchy |
| area | area (circle) per leaf | nesting→containment; depth or group→hue or luminance | Circle packing | hierarchy |
| area | area (polygon) per leaf | nesting→containment; group→hue | Voronoi treemap | hierarchy |
| area | area per region, shape distorted, borders kept | geography→position; 2nd attribute→colour | Contiguous cartogram | spatial |
| area | circle or square per region, displaced to avoid overlap | geography→position (approximate); 2nd attribute→colour | Dorling cartogram | spatial |
| area | area (circle or ellipse) per set | membership→containment; overlap size→area; set→hue | Euler diagram | sets |
| area | text per term (font size) | position, rotation and colour carry nothing | Word cloud | text |
| area | text per node (font size); connection per continuation | reading order→position | Word tree | text |
| area | text per word node (font size); connection per word pair (width) | out/in ratio→luminance | Phrase net | text |
| luminance | area per cell in a matrix | row key→position; column key→position | Heatmap | multivariate |
| luminance | area per cell, reordered by clustering | dendrogram per margin→connection | Cluster heatmap | multivariate |
| luminance | area per cell, number printed | row key and column key→position | Heat table | tables-values |
| luminance | area per attribute pair | sign→hue (diverging); strength→area (optional) | Correlation matrix | relationship |
| luminance | area per link (cell) | source→row, target→column; row order is the design choice | Adjacency matrix | networks |
| luminance | area per pair of sets | set→row and column; symmetric | Pairwise overlap matrix | sets |
| luminance | area per day | week→position; weekday→position; year→region | Calendar heatmap | change-over-time |
| luminance | area per band level, layered into one band per series | position within the band; series→region (row); sign→hue | Horizon chart | change-over-time |
| luminance | area per bin (hexagon or square) | 2 quant→position; count→area in a variant | Hexbin and 2D histogram | distribution, relationship |
| luminance | area per density threshold, nested (or isolines) | 2 quant→position; nesting→containment; group→hue | 2D density and contour plot | distribution, relationship |
| luminance | area per region by geography | geography→position and shape; diverging→two hues | Choropleth | spatial |
| luminance | area per hexagonal cell on a map | geography→position; count→area in a variant | Hexbin map | spatial |
| luminance | equal tile per region | geography→position (approximate); tile can hold a small chart | Tile grid map | spatial |
| luminance | area per band level, or isolines | geography→position; gradient→isoline spacing | Density heat map and isoline map | spatial |
| luminance | span of text in reading position | cat→hue instead; font size or weight as alternatives | Annotated text | text |
| saturation | area per region | 2 binned quant→saturation of two blended hues | Bivariate choropleth | spatial |
| count | point (icon) per unit | cat→shape or hue | Pictogram | comparison |
| count | square per unit in a fixed grid | cat→hue | Waffle chart | composition |
| count | point per seat on half-rings | party→hue and angular region | Parliament chart | composition |
| count | point per N units inside its region | geography→position; cat→hue | Dot density map | spatial |
| count | point per quantile, stacked | value→position; one dot = one equally likely outcome | Quantile dot plot | uncertainty |
| motion | line (bar) per item in the top n, one frame per time step | value→length; rank→position | Bar chart race | ranking |
| motion | any base chart, one frame per draw | probability→frequency across frames | Hypothetical outcome plots | uncertainty |
| text | text per cell | keys→row and column position; sort attribute→row order | Table | tables-values |
| text | large text for the value | delta sign→shape (arrow) and hue; history→sparkline | KPI card | tables-values |
| text | line of text per occurrence | keyword→position (aligned column); sort→row order | Keyword in context | text |
| none (structure) | point per node, connection per parent–child | depth→position; sibling order→position | Tidy tree | hierarchy |
| none (structure) | point per node, connection per parent–child | depth→radius; sibling order→angle | Radial tree | hierarchy |
| none (structure) | row of text per node | depth→position (indent); traversal order→row; attributes→columns | Indented tree | hierarchy |
| none (structure) | point per node, connection per link | position free (layout); group→hue; degree→area; weight→width | Force-directed graph | networks |
| none (structure) | point per node on a line, arc per link | node order→position; weight→width; group→hue | Arc diagram | networks |
| none (structure) | point per node on a circle, chord per link | order grouped by category→angle; group→hue | Radial network | networks |
| none (structure) | point per leaf on a circle, bundled spline per link | tree order→angle | Hierarchical edge bundling | networks |
| none (structure) | area per step (with label), connection per transition | step type→shape; rank→position along the flow | Flowchart and layered process diagram | flow |
| none (structure) | area (circle) per set, every overlap drawn | membership→containment; set→hue; counts→text | Venn diagram | sets |
| none (structure) | area per (item, set) cell, filled if member | item→row; set→column; order derived | Set membership matrix | sets |
| none (structure) | line segment per set per combination | set→row and hue; combination→column; count→column width | Linear diagram | sets |
| none (structure) | point per item at its position | geography→position; cat→hue or shape | Pin map | spatial |
| none (structure) | line per connection or route | geography→position; cat→hue; overlap→luminance (opacity) | Connection map | spatial |

Small multiples ([comparison](comparison.md)) has no row: it is any row above with one more attribute, `cat→region`, the panel.
