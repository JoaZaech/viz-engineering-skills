# Chart Atlas

What charts exist, and for each the data it takes, the task it serves, its marks and channels, what it shows well, when it breaks and how to build it in D3. Use it **top-down first, then bottom-up**: in `viz-encoding` step 1 you shortlist candidate charts from this index by the task's **target** (§1) and its **data shape** (§2), so the design comes from charts that exist; steps 2 to 3 then derive a mark and a channel per attribute to adapt the best candidate, and the atlas confirms the match, says where it breaks and how to build it, and widens the search for alternatives. An encoding that matches no chart is a valid result, kept as your own design against its nearest neighbours; reshaping it into the nearest chart by reflex is a loss, but inventing one without first shortlisting what exists is the more common mistake.

## Entry points

| You have | Look in | You get |
|---|---|---|
| An encoding: a mark and a channel per attribute (step 3) | [atlas/by-encoding.md](atlas/by-encoding.md): the rows for your main value's channel, then your mark | the charts that already use that encoding: a match, near matches, or none |
| A task target (steps 1 and 4) | §1 | the families made for that question |
| The data the task can supply, derived shapes included (steps 1 and 4) | §2 | the families the data makes possible; the design often comes from this list |
| A chart name | `grep -n "^## .*<name>" atlas/*.md` (aliases sit in the parentheses); a rarer variant with `grep -n "<name>" atlas/*.md` | its full entry, or its table row |
| A near fit that a variant might fix | [atlas/transformations.md](atlas/transformations.md) | the same data in another coordinate system, layout or aggregation |

## Reading an entry

Each family file describes its charts by the same seven lines: **Data** (with the derivation from a flat table), **Task**, **Mark and channels**, **Shows well**, **Breaks when**, **D3** (core functions, or a module with its pinned URL) and **Instead**; rarer variants close the file as table rows. [flow](atlas/flow.md), [hierarchy](atlas/hierarchy.md) and [networks](atlas/networks.md) open with the code that derives links, a tree or a node list from a flat table; [spatial](atlas/spatial.md) opens with where map geometry comes from.

A chart a lookup returns fits the task when it passes the **fit check** — three tests against the full entry:
- **Data**: the task's attributes, their types and their counts satisfy it, directly or through the derivation it gives.
- **Breaks when**: no condition it lists holds on the real values (level counts, range, skew, zeros, label lengths).
- **Instead**: a chart it names for this situation joins the candidates.

Among the charts that pass, expressiveness and effectiveness decide ([marks-channels.md](marks-channels.md), [viz-effectiveness.md](viz-effectiveness.md)).

Data is named with the terms of [data-types.md](../../viz-data-abstract/references/data-types.md), tasks with those of [task-types.md](../../viz-task-abstract/references/task-types.md).

## 1. By task target

| Target (task-types.md §3) | The reader looks for | Families |
|---|---|---|
| Trends | rise, fall, peak, seasonality over an ordered attribute | [change-over-time](atlas/change-over-time.md), [uncertainty](atlas/uncertainty.md) when the values are estimates or forecasts |
| Outliers | items that don't fit the rest | [distribution](atlas/distribution.md), [relationship](atlas/relationship.md), [deviation](atlas/deviation.md) |
| Features | a domain-specific structure: an event, a regime, a cluster | the family of the attribute it shows up in, plus [domain-conceptual](atlas/domain-conceptual.md) for the field's own chart |
| Distribution | spread, skew, modes, gaps of one attribute | [distribution](atlas/distribution.md) |
| Extremes | the largest, the smallest, the top n | [ranking](atlas/ranking.md), [comparison](atlas/comparison.md) |
| Dependency, correlation | how attributes vary together | [relationship](atlas/relationship.md), [multivariate](atlas/multivariate.md) |
| Similarity | items or attributes that behave alike | [multivariate](atlas/multivariate.md), [comparison](atlas/comparison.md) with small multiples, [sets](atlas/sets.md) when alike means shared membership |
| Topology | hubs, clusters, bridges, nesting | [networks](atlas/networks.md), [hierarchy](atlas/hierarchy.md) |
| Paths | what goes from where to where, and how much | [flow](atlas/flow.md), [networks](atlas/networks.md), [spatial](atlas/spatial.md) for routes |
| Shape | spatial extent and form | [spatial](atlas/spatial.md) |

Targets that the task vocabulary leaves to the wording of the task:

| The task sentence is about | Families |
|---|---|
| Parts of a whole, shares, a mix | [composition](atlas/composition.md), [hierarchy](atlas/hierarchy.md) when the parts nest, [flow](atlas/flow.md) when the whole is split more than once |
| A gap to a target, a baseline, a previous period | [deviation](atlas/deviation.md), [comparison](atlas/comparison.md) |
| A change of state: before to after, stage to stage, origin to destination | [flow](atlas/flow.md), [change-over-time](atlas/change-over-time.md) for two points in time |
| An order, and how it changed | [ranking](atlas/ranking.md) |
| One number and whether it is good | [tables-values](atlas/tables-values.md) |
| How sure the number is | [uncertainty](atlas/uncertainty.md) |

## 2. By the data the task can supply

Count derived shapes too: the row says what to look for on the data card, and the family file's Data lines give the derivation.

| The task's data has, or can be derived into | Reads as | Families |
|---|---|---|
| 1 categorical key + 1 quantitative | table | [comparison](atlas/comparison.md), [ranking](atlas/ranking.md), [deviation](atlas/deviation.md) when the value is signed or has a reference |
| 1 quantitative over many items, optionally split by a categorical | table | [distribution](atlas/distribution.md) |
| 2 or more quantitative per item | table | [relationship](atlas/relationship.md), [multivariate](atlas/multivariate.md) from about four attributes up |
| 2 keys (categorical or ordinal) + 1 quantitative | multidimensional table | [multivariate](atlas/multivariate.md) (heatmap), [comparison](atlas/comparison.md), [composition](atlas/composition.md) |
| 3 or more keys + 1 quantitative | multidimensional table | aggregate a key away and use the 2-key row; or nest: small multiples of a 2-key chart ([comparison](atlas/comparison.md)), recursive subdivision ([hierarchy](atlas/hierarchy.md) treemap, [composition](atlas/composition.md) Marimekko) |
| A time or other ordered key + quantitative | table, ordered | [change-over-time](atlas/change-over-time.md) |
| Values that sum to a meaningful whole | table | [composition](atlas/composition.md) |
| Two categorical attributes of the same item whose pairs can be counted or summed: from and to, before and after, stage and next stage, source and use | links | [flow](atlas/flow.md), [networks](atlas/networks.md) |
| Items that refer to other items: follows, cites, depends on, trades with | network | [networks](atlas/networks.md), [flow](atlas/flow.md) when the links carry a magnitude |
| Categorical attributes that nest (region › city › station), a parent id, or a path-like key | tree | [hierarchy](atlas/hierarchy.md) |
| Items that belong to several groups at once (tags, multi-select answers) | sets | [sets](atlas/sets.md) |
| Latitude/longitude, or a region name or code | geometry | [spatial](atlas/spatial.md) |
| An estimate with an interval, repeated samples, or a forecast | table | [uncertainty](atlas/uncertainty.md) |
| Start and end per item, or dated events | table, intervals | [change-over-time](atlas/change-over-time.md) (timeline, Gantt) |
| Free text | text | [text](atlas/text.md) |
| One value, with a target or a history | — | [tables-values](atlas/tables-values.md) |

## 3. Families

| Family file | Charts with a full entry |
|---|---|
| [comparison](atlas/comparison.md) | bar chart, grouped bar, dot plot, lollipop chart, dumbbell, paired bar, bullet chart, radial bar, radar chart, pictogram, proportional symbol, small multiples; 14 more as table rows |
| [distribution](atlas/distribution.md) | histogram, density plot, cumulative distribution, box plot, violin plot, strip plot, beeswarm plot, ridgeline plot, raincloud plot, letter-value plot, population pyramid; 14 more as table rows |
| [composition](atlas/composition.md) | pie chart, donut chart, waffle chart, stacked bar chart, 100% stacked bar chart, Marimekko chart, waterfall chart, funnel chart, parliament chart, stacked area chart, 100% stacked area chart, streamgraph; 13 more as table rows |
| [relationship](atlas/relationship.md) | scatter plot, scatter plot with trend line, bubble chart, connected scatter plot, hexbin plot and 2D histogram, density contour plot, scatter plot matrix, correlation matrix, ternary plot; 9 more as table rows |
| [change-over-time](atlas/change-over-time.md) | line chart, small-multiple line charts, indexed line chart, step chart, area chart, column chart over time, horizon chart, calendar heatmap, cycle plot, radial line chart, timeline, Gantt chart, candlestick chart; 20 more as table rows |
| [ranking](atlas/ranking.md) | ordered bar, ordered dot plot and lollipop, slope chart, bump chart, Pareto chart, ranked table with bars, bar chart race; 8 more as table rows |
| [deviation](atlas/deviation.md) | diverging bar, diverging stacked bar, surplus/deficit filled line, spine chart, waterfall, tornado chart, indexed line chart; 10 more as table rows |
| [flow](atlas/flow.md) | Sankey diagram, alluvial diagram, parallel sets, chord diagram, flow map, flowchart and layered process diagram; 12 more as table rows |
| [hierarchy](atlas/hierarchy.md) | tidy tree, dendrogram, radial tree, indented tree, treemap, icicle, sunburst, circle packing, Voronoi treemap; 11 more as table rows |
| [networks](atlas/networks.md) | force-directed graph, adjacency matrix, arc diagram, radial network, hierarchical edge bundling, hive plot; 10 more as table rows |
| [spatial](atlas/spatial.md) | choropleth, proportional symbol map, dot density map, pin map, hexbin map, tile grid map, contiguous cartogram, Dorling cartogram, bivariate choropleth, density heat map and isoline map, flow map, connection map; 21 more as table rows |
| [multivariate](atlas/multivariate.md) | heatmap, cluster heatmap, parallel coordinates, star plot and other glyph small multiples, projection scatter plot, biplot; 12 more as table rows |
| [uncertainty](atlas/uncertainty.md) | error bars, confidence band, fan chart, gradient plot, density slab with interval, quantile dot plot, hypothetical outcome plots, forest plot, spaghetti plot; 8 more as table rows |
| [text](atlas/text.md) | word cloud, ranked term bar chart, word tree, keyword in context, phrase net, ThemeRiver, sentiment timeline, annotated text, term distribution plot, term scatterplot; 13 more as table rows |
| [sets](atlas/sets.md) | Venn diagram, Euler diagram, UpSet plot, linear diagram, set membership matrix, pairwise overlap matrix, Radial Sets; 9 more as table rows |
| [tables-values](atlas/tables-values.md) | table, heat table, table with in-cell bars, KPI card, sparkline, gauge, progress bar and progress ring; 11 more as table rows |
| [domain-conceptual](atlas/domain-conceptual.md) | the charts of finance, statistics and ML, quality control, science, biology and medicine, project management; UML, ER, architecture, business and thinking diagrams |

Adapted from *The Data Visualization Atlas* (generated with Claude). Each family file's claims are attributed inline; the references behind them, per family, are in [atlas/SOURCES.md](atlas/SOURCES.md) — reach for it to verify or update a claim, not while choosing a chart.
