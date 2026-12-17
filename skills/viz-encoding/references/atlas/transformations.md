# Transformations between charts

Many charts are the same data in a different coordinate system, layout or level of aggregation. Each row is one transformation.

### Cartesian ⟷ polar

| Cartesian | Polar |
|---|---|
| Bar | Radial bar, Nightingale (coxcomb) rose |
| 100% stacked bar | Pie, donut |
| Icicle | Sunburst |
| Tree | Radial tree |
| Line | Radial line |
| Parallel coordinates | Radar |
| Arc diagram | Chord, radial network |
| Histogram of directions | Wind rose |

### Node-link ⟷ matrix

| Node-link | Matrix |
|---|---|
| Network | Adjacency matrix |
| Chord | Flow matrix |
| Venn | UpSet membership matrix |
| Sankey | Origin–destination table |

### Raw ⟷ binned ⟷ summarized ⟷ smoothed

| Raw | Binned | Summarized | Smoothed |
|---|---|---|---|
| Strip plot | Histogram | Box plot | Density, violin |
| Scatter | Hexbin | Regression line | 2D density, contour |
| Dot map | Choropleth | Value per region | Density heat map |

### Static ⟷ over time

| Snapshot | Over time |
|---|---|
| Bar | Line, bump |
| Pie, 100% stacked bar | 100% stacked area |
| Stacked bar | Stacked area, streamgraph |
| Scatter | Connected scatter, animated bubble |
| Histogram | Ridgeline |
| Sankey (one period) | Alluvial (several periods) |
| Choropleth | Small-multiple maps, animated map |

### Abstract ⟷ geographic

| Abstract | On a map |
|---|---|
| Heatmap | Choropleth |
| Bubble | Proportional symbol map |
| Strip / dot plot | Dot density map |
| 2D density | Density heat map |
| Sankey | Flow map |
| Contour plot | Isoline map |
| Equal-tile grid | Hexbin / tile map |

### Derivations from the bar chart

```
Bar ── sort ─────────────── ordered bar ── + cumulative line ── Pareto
    ── split, side by side ─ grouped bar
    ── split, on top ─────── stacked bar ── normalize ── 100% stacked bar ── polar ── pie ── donut ── sunburst
                                                                         ── variable width ── Marimekko ── recurse ── treemap
                                                                         ── centre on neutral ── diverging stacked (Likert)
                                                                         ── as units ── waffle
                                         ── over time ── stacked column ── stacked area ── streamgraph
    ── float ────────────── waterfall · Gantt (on time) · range bar ── candlestick
    ── centre on zero ───── diverging bar
    ── mirror two groups ── back-to-back bar ── population pyramid
    ── reduce to a point ── dot plot ── lollipop · dumbbell
    ── bin a quant axis ─── histogram ── density ── violin · ridgeline
    ── add target marks ─── bullet
    ── polar ────────────── radial bar ── wind rose
    ── centre and shrink ── funnel
    ── icons ────────────── pictogram
```

### Derivations from the scatter plot

```
Scatter ── add size ────────── bubble ── on a map ── proportional symbol map
        ── connect in time ─── connected scatter
        ── add model line ──── regression plot ── residual plot
        ── bin ─────────────── 2D histogram · hexbin ── heatmap
        ── smooth ──────────── 2D density ── contour ── isoline map
        ── all pairs ───────── SPLOM ── correlation matrix
        ── project ─────────── PCA / t-SNE / UMAP ── biplot
        ── one axis cat ────── strip/jitter ── beeswarm ── box ── boxen
                                                      ── violin ── raincloud
        ── one axis only ───── rug · Wilkinson dot plot ── quantile dot plot
```

### Derivations from the line chart

```
Line ── fill ──────────── area ── stacked area ── streamgraph · theme river
                               ── band and fold ── horizon
     ── hold values ───── step ── Kaplan-Meier
     ── shrink ────────── sparkline ── KPI card
     ── two points ────── slope
     ── plot ranks ────── bump
     ── add interval ──── confidence band ── fan chart
     ── many runs ─────── spaghetti plot
     ── wrap on circle ── radial line · seasonal plot
     ── one axis per attribute ── parallel coordinates ── radar (polar) · parallel sets (cat)
     ── control limits ── control chart
```

### Derivations from the heatmap (grid)

```
Heatmap ── correlations ──── correlation matrix
        ── connections ───── adjacency matrix ── chord (circular)
        ── days as cells ─── calendar heatmap
        ── predicted × actual ── confusion matrix
        ── numbers inside ── heat table
        ── reorder + cluster ── clustered heatmap (+ dendrograms)
        ── frequency × time ── spectrogram
        ── geographic cells ── choropleth · tile grid map ── cartogram
```

### Derivations from the node-link diagram

```
Node-link ── no cycles, one root ── tree ── dendrogram ── phylogenetic tree
                                         ── radial tree ── mind map
                                         ── org chart · word tree
                                         ── space-filling: icicle ── sunburst · treemap · circle packing · Voronoi treemap
          ── general graph ──────── force-directed ── arc diagram ── radial network
                                                    ── hive plot · edge bundling
          ── weighted, directed, staged ── Sankey ── alluvial ── flow map
          ── with semantics ─────── flowchart ── swimlane · BPMN · UML · ER · state machine
                                    ── with time ── PERT ── Gantt
```
