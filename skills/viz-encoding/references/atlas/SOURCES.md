# Chart Atlas — Sources

The references each family file was researched against, moved here so the family files stay lean in context. Claims are attributed inline in the family entries; this file is the bibliography behind them. One section per family.

## Comparison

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

## Distribution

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

## Composition (part-to-whole)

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

## Relationship and correlation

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

## Change over time

- https://www.cs.ubc.ca/~tmm/talks/vad/vadallslides-2021.pdf — Munzner's VAD slides: idiom boxes for dot/line chart, indexed line, Gantt, slopegraph, dual-axis, connected scatterplot; aspect-ratio banking; y-axis cropping; radial layouts for cyclic data
- https://hci.stanford.edu/courses/cs448b/w09/Heer-Horizon.pdf — Heer, Kong and Agrawala 2009: horizon chart band counts, mirroring, chart-height thresholds
- https://cs.au.dk/~elm/pdf/multilinevis.pdf — Javed, McDonnel and Elmqvist 2010: overlaid versus separate-panel time series, up to 8 series
- https://tableau.com/sites/default/files/2023-01/Haroz-TVCG-2016.pdf — Haroz, Kosara and Franconeri 2016: connected scatterplot comprehension and the need for direction cues
- https://www.data-to-viz.com/graph/line.html — line chart definition and caveats
- https://www.data-to-viz.com/caveat/spaghetti.html — the roughly-5-series limit, highlighting and small multiples
- https://www.data-to-viz.com/graph/area.html — area chart definition and caveats
- https://www.data-to-viz.com/graph/connectedscatter.html — connected scatterplot variants and the time-direction caveat
- https://www.data-to-viz.com/caveat/cut_y_axis.html — zero baseline: consensus for bars, none for lines (Tufte quote)
- https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md — FT Visual Vocabulary "Change over time" entries
- https://datavizcatalogue.com/methods/candlestick_chart.html — candlestick anatomy, colour convention, limits
- https://datavizcatalogue.com/methods/OHLC_chart.html — OHLC bar anatomy
- https://datavizcatalogue.com/methods/gantt_chart.html — Gantt encodings: completion, dependencies, milestones, today line
- https://datavizcatalogue.com/methods/timeline.html — scaled versus unscaled timelines
- https://datavizcatalogue.com/methods/calendar.html — calendar forms
- https://datavizcatalogue.com/methods/spiral_plot.html — spiral plot construction
- https://datavizcatalogue.com/methods/stream_graph.html — streamgraph limits
- https://itl.nist.gov/div898/handbook/pmc/section4/pmc4431.htm — NIST handbook: seasonal subseries plot, known-period requirement, box plot alternative
- https://www.edwardtufte.com/notebook/slopegraphs-for-comparing-gradients-slopegraph-theory-and-practice/ — Tufte on slopegraphs and bumps charts, label collisions, log scale
- https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/ — Tufte on sparklines: word-sized, end-point marks, normal-range band
- https://datavizproject.com/data-type/bump-chart/ — resolved to the slope chart page: two points versus the line chart's three or more
- https://d3js.org/d3-shape/line — `line.defined`, default curve, single-point segments
- https://d3js.org/d3-shape/area — `area.y0` default and the hanging-area warning
- https://d3js.org/d3-shape/curve — step, monotone, bump, basis and Catmull–Rom curve properties
- https://d3js.org/d3-shape/radial-line — `lineRadial` angle convention, monotone-curve warning
- https://d3js.org/d3-time — `interval.count`, `floor`, `range`, `offset`; UTC versus local intervals and daylight saving
- https://d3js.org/d3-scale/time — `scaleUtc` preferred over `scaleTime`
- https://observablehq.com/@d3/horizon-chart — horizon construction with `d3.area`, `<use>` and `clipPath`
- https://observablehq.com/@d3/calendar — calendar cell positions and month outline path
- https://observablehq.com/@d3/candlestick-chart — band scale over trading days, two lines per period
- https://observablehq.com/@d3/slope-chart — `scalePoint`, label dodge
- https://observablehq.com/@d3/radial-area-chart — `lineRadial`/`areaRadial`, `pointRadial`, time scale ranged to 2π

## Ranking

- https://raw.githubusercontent.com/Financial-Times/chart-doctor/main/visual-vocabulary/README.md — FT Visual Vocabulary, Ranking section
- https://www.cs.ubc.ca/~tmm/talks/vad/VAD-tables.pdf — Munzner: bar chart and slopegraph idiom boxes with scalability
- https://www.edwardtufte.com/notebook/slopegraphs-for-comparing-gradients-slopegraph-theory-and-practice/ — Tufte on what a slopegraph shows; log scales; bumps charts
- https://datavizproject.com/data-type/bump-chart-2/ — bump chart purpose
- https://www.domo.com/learn/charts/bump-charts — bump chart limits: magnitude hidden, category count (via search summary)
- https://docs.holistics.io/docs/charts/custom-charts/library/bump-chart — bump chart category count (via search summary)
- https://en.wikipedia.org/wiki/Pareto_chart — Pareto chart construction and axes
- https://jku-vds-lab.at/tools/lineup/ — LineUp: bars, attribute combination, slope graphs between rankings
- https://jku-vds-lab.at/publications/2013_infovis_lineup/ — Gratzl et al. 2013 abstract
- https://www.data-to-viz.com/graph/lollipop.html — sorted lollipops; unsorted case
- https://www.data-to-viz.com/caveat/order_data.html — when not to sort
- https://d3js.org/d3-shape/curve — `curveBumpX`
- https://observablehq.com/@d3/slope-chart — slope chart construction (notebook source read)
- https://observablehq.com/@d3/bar-chart-race-explained — bar chart race keyframes and ranking (notebook source read)

## Deviation

- https://raw.githubusercontent.com/Financial-Times/chart-doctor/main/visual-vocabulary/README.md — FT Visual Vocabulary, Deviation section (including its definition of the spine chart)
- https://www.jstatsoft.org/article/view/v057i05 — Heiberger & Robbins 2014, abstract: recommendation of diverging stacked bars for Likert scales
- https://www.datawrapper.de/blog/divergingbars — diverging versus 100% stacked bars: baselines, neutral category, space
- https://www.perceptualedge.com/blog/?p=2239 — Few on diverging stacked bars, neutral placement, one column of bars per answer level
- https://www.lsr-online.org/uploads/interpretation-of-spine-chart.pdf — public-health spine chart: centre line, interquartile bar, minimum and maximum, significance-coloured circle
- https://en.wikipedia.org/wiki/Waterfall_chart — waterfall structure, totals, axis crossing
- https://en.wikipedia.org/wiki/Tornado_diagram — tornado diagram data, ordering, one-at-a-time sensitivity
- https://www.cs.ubc.ca/~tmm/talks/vad/VAD-tables.pdf — Munzner: indexed line chart idiom
- https://d3js.org/d3-shape/stack — `stackOffsetDiverging`
- https://observablehq.com/@d3/diverging-stacked-bar-chart/2 — diverging stack from negated values (notebook source read)
- https://observablehq.com/@d3/difference-chart/2 — difference chart with `area` and `clipPath` (notebook source read)

## Flow and process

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

## Hierarchy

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

## Networks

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

## Spatial and geographic

- https://cs.ubc.ca/~tmm/talks/vad/VAD-spatial.pdf — Munzner, VAD slides, spatial data: when to use given spatial position; idiom boxes and pros/cons for choropleth, symbol, cartogram, dot density and topographic maps; vector field idiom families
- https://www.data-to-viz.com/graph/choropleth.html — choropleth definition, normalisation and region-size caveats
- https://www.data-to-viz.com/graph/bubblemap.html — bubble map data forms; area-not-radius, overlap, legend
- https://www.data-to-viz.com/graph/hexbinmap.html — the two meanings of hexbin map (tiles per region, binned points); loss of recognisable shape
- https://www.data-to-viz.com/graph/cartogram.html — cartogram definition and distortion caveat
- https://www.data-to-viz.com/story/MapConnection.html — connection maps, great circles, drawing order by volume
- https://datavizcatalogue.com/methods/flow_map.html — flow map description, bundling against clutter
- https://datavizcatalogue.com/methods/dot_map.html — dot map one-to-one and one-to-many, not for exact values
- https://raw.githubusercontent.com/Financial-Times/chart-doctor/main/visual-vocabulary/README.md — FT Visual Vocabulary spatial section: rates for choropleths, totals for symbols, equalised and scaled cartograms
- https://en.wikipedia.org/wiki/Choropleth_map — classed versus unclassed, class-count limit (Monmonier 1977), extensive versus intensive variables, MAUP
- https://en.wikipedia.org/wiki/Proportional_symbol_map — Flannery scaling, value-range limits, overlap conventions, nested legend
- https://en.wikipedia.org/wiki/Dot_distribution_map — dot placement, coalescence, valid variables, underestimation, Mackay's range
- https://en.wikipedia.org/wiki/Cartogram — cartogram taxonomy by shape and topology preservation
- https://en.wikipedia.org/wiki/Flow_map — flow map taxonomy and history
- https://en.wikipedia.org/wiki/Contour_line — isoline terms, spacing as gradient, interpolation from samples
- https://ar5iv.arxiv.org/html/1504.02218 — Nusrat, Alam & Kobourov, "Evaluating Cartogram Effectiveness": per-task results for four cartogram types
- https://web.engr.oregonstate.edu/~zhange/images/FlowMapPaper.pdf — Jenny et al., "Design principles for origin-destination flow maps": abstract, study findings and the list of principles
- https://www.joshuastevens.net/cartography/make-a-bivariate-choropleth-map/ — bivariate choropleth construction and the 3×3 limit
- https://colorbrewer2.org/learnmore/schemes_full.html — sequential, diverging and qualitative scheme definitions
- https://d3js.org/d3-geo — spherical geometry, winding order, antimeridian cutting
- https://d3js.org/d3-geo/path — `geoPath`, centroid, null projection for pre-projected geometry
- https://d3js.org/d3-geo/projection — `fitSize`/`fitExtent`, defaults, `geoIdentity`
- https://d3js.org/d3-geo/conic — `geoAlbersUsa` composition and limits
- https://d3js.org/d3-geo/shape and https://d3js.org/d3-geo/math — graticule, circle, `geoInterpolate`, `geoContains`
- https://d3js.org/d3-contour/contour and https://d3js.org/d3-contour/density — contour and density contour APIs
- https://d3js.org/d3-force/collide — `forceCollide` for the Dorling layout
- https://github.com/topojson/topojson-client — `feature`, `mesh` filter, `merge`, `neighbors`
- https://github.com/topojson/world-atlas and https://github.com/topojson/us-atlas — file lists, ids, sources, the pre-projected `-albers` files
- https://github.com/d3/d3-geo-projection — extra projections, `geoProject`, `geoStitch`, script-tag loading
- https://github.com/d3/d3-hexbin and https://github.com/d3/d3-tile — hexbin and tile APIs
- Known through search-result abstracts only, full text not read: Brewer & Pickle 2002 (classification methods, Annals of the AAG 92(4)); Wood, Dykes & Slingsby 2010 (OD maps, The Cartographic Journal 47(2))

## Multivariate and high-dimensional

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

## Uncertainty

- https://graphics.cs.wisc.edu/Papers/2014/CG14/Preprint.pdf — Correll & Gleicher, "Error Bars Considered Harmful": within-the-bar bias, gradient and violin encodings, experiment results
- https://www.mjskay.com/papers/chi_2016_uncertain_bus.pdf — Kay et al.: quantile dot plots, stripe plots, 20/50/100 dots, variance result
- https://www.mjskay.com/papers/chi2018-uncertain-bus-decisions.pdf — Fernandes et al.: decision quality with quantile dot plots and CDFs
- https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0142444 — Hullman, Resnick & Adar: hypothetical outcome plots, 400 ms frames, comparison with error bars and violins
- https://idl.uw.edu/papers/hops-trends — Kale et al.: HOPs for judging trends (read as search summary only)
- https://www.bankofengland.co.uk/-/media/boe/files/quarterly-bulletin/1998/the-inflation-report-projections-understanding-the-fan-chart.pdf — Bank of England: fan chart construction, 10% bands, 90% coverage
- https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-10 — Cochrane Handbook: forest plot blocks, weights, intervals, diamond
- https://link.springer.com/article/10.1186/s41235-017-0076-1 — Padilla, Ruginski & Creem-Regehr: ensemble versus cone displays (read as search summary only)
- https://www.microsoft.com/en-us/research/?p=627861 — Hofman, Goldstein & Hullman: confidence versus prediction intervals (read as search summary only)
- https://arxiv.org/abs/2007.05035 — Juul et al.: pointwise intervals over ensembles suppress trajectory peaks
- https://mjskay.github.io/ggdist/articles/slabinterval.html — slab + point + interval family: eye, half-eye, gradient, CDF bar, dots
- https://www.data-to-viz.com/caveat/error_bar.html — SD, SE and CI error bars; what they hide
- https://www.data-to-viz.com/caveat/spaghetti.html — when many-line charts fail
- https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md — FT Visual Vocabulary: fan chart for projections
- https://d3js.org/d3-shape/area — `d3.area` with `y0`/`y1` for bands and fans
- https://d3js.org/d3-array/summarize — `d3.quantile`, `d3.deviation` for interval bounds

## Text

- https://www.data-to-viz.com/graph/wordcloud.html — word cloud definition; area and word-length caveats; bar and lollipop as alternatives
- https://datavizcatalogue.com/methods/wordcloud.html — word cloud limitations (long words, ascenders and descenders)
- https://en.wikipedia.org/wiki/Tag_cloud — summaries of Lohmann et al. 2009 and Felix et al. 2018 findings; frequency versus significance weighting; linear and logarithmic size scaling
- https://dataskeptic.com/blog/data-vis/2018/word-clouds-revisited — summary of Felix, Franconeri & Bertini 2018: tasks, design dimensions, ordered lists for search, extra marks for magnitude
- https://www.ischool.berkeley.edu/news/2019/word-clouds-we-cant-make-them-go-away-so-lets-improve-them — Hearst et al. 2019: grouped layouts, criticisms of standard word clouds
- https://www.cg.tuwien.ac.at/courses/InfoVis/HallOfFame/2011/Gruppe05/Homepage/Paper/wordtree-paper-wattenberg.pdf — Wattenberg & Viégas 2008, the word tree paper: suffix tree, square-root font size, branch order, scale and limits
- https://www.cg.tuwien.ac.at/courses/InfoVis/HallOfFame/2011/Gruppe08/Homepage/index.html — phrase net encoding as implemented after van Ham et al.: node size, in/out colour, arrow width, filtering
- https://www.cg.tuwien.ac.at/courses/InfoVis/HallOfFame/2004/05_ThemeRiver/papers/themeriver99.pdf — Havre, Hetzler & Nowell 1999, "ThemeRiver: In Search of Trends, Patterns, and Relationships": metaphor, encoding, formative evaluation against a histogram, interpolation concern
- https://vcg.seas.harvard.edu/publications/20160101-guidelines-for-effective-usage-of-text-highlighting-techniques — Strobelt et al. 2016 abstract: font size best single highlight, interference between pairs
- https://people.ischool.berkeley.edu/~hearst/research/tilebars.html — Hearst, TileBars construction: rectangle, rows, columns, darkness
- https://ar5iv.arxiv.org/html/1703.00565 — Kessler 2017, Scattertext: rank axes, colouring, label heuristic, critique of word clouds, no user evaluation
- https://github.com/jasondavies/d3-cloud — d3-cloud 2.x README: ESM-only, new API, migration from 1.x (1.2.7 README read from the pinned npm package for the 1.x behaviour)
- https://d3js.org/d3-shape/stack — stack orders and offsets for the stream layout
- https://raw.githubusercontent.com/Financial-Times/chart-doctor/main/visual-vocabulary/README.md — checked: the FT Visual Vocabulary has no text charts
- Known through search-result abstracts only, full text not read: van Ham, Wattenberg & Viégas 2009 (phrase nets, IEEE TVCG 15(6)); Felix, Franconeri & Bertini 2018 (IEEE TVCG) beyond the two summaries above

## Sets and overlaps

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

## Tables and single values

- https://www.cambridge.org/core/journals/journal-of-benefit-cost-analysis/article/ten-guidelines-for-better-tables/74C6FD9FEB12038A52A95B9FBCA05A12 — Schwabish 2020, abstract: tables for finding specific numbers, patterns and outliers
- https://www.r-bloggers.com/2020/09/10-guidelines-to-better-table-design/ — the ten guideline headings from Schwabish's article
- https://www.edwardtufte.com/notebook/slopegraphs-for-comparing-gradients-slopegraph-theory-and-practice/ — Tufte: table for detailed lookup, graphic for comparison
- https://datavizcatalogue.com/methods/heatmap.html — colour gives a generalised view; printing values in cells
- https://www.data-to-viz.com/graph/heatmap.html — heatmap normalisation, ordering, palette
- https://www.cs.ubc.ca/~tmm/talks/vad/VAD-tables.pdf — Munzner: heatmap idiom and scalability
- https://jku-vds-lab.at/tools/lineup/ — LineUp: bars in a ranked table
- https://en.wikipedia.org/wiki/Sparkline — sparkline definition and Tufte's description
- https://www.perceptualedge.com/articles/misc/Bullet_Graph_Design_Spec.pdf — Few: bullet graph as replacement for gauges, footprint and reading efficiency
- https://www.perceptualedge.com/blog/?p=102 — Few on dashboard gauges
- https://datavizproject.com/data-type/angular-gauge/ — angular gauge definition
- https://en.wikipedia.org/wiki/Bullet_graph — bullet graph components
- https://d3js.org/d3-scale/linear — `clamp`, linear scales
