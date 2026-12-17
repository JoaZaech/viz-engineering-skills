# Domain-specific charts and conceptual diagrams

Charts with a fixed meaning inside one field, and diagrams that show ideas, structures or systems instead of measured data. A domain chart is the conventional form its readers already know how to read; the Related column names the general chart it is built from, whose family file has the build details.

## Domain-specific charts

| Domain | Charts | Related |
|---|---|---|
| Finance | candlestick, OHLC, Kagi, Renko, point-and-figure, waterfall, Marimekko | Candlestick: box-like glyph on time; Kagi/Renko/point-and-figure ignore time |
| Statistics, ML | Q-Q, P-P, residual plot, ROC, precision-recall, lift/gain, confusion matrix, Bland-Altman, funnel plot (meta-analysis) | Mostly scatter or line plots in metric space; confusion matrix is a heatmap |
| Quality control | control chart (Shewhart), run chart, Pareto | Control chart: line + limit bands |
| Science, engineering | spectrogram, polar plot / wind rose, phase diagram, ternary, Smith chart, nomogram, Hertzsprung-Russell | Spectrogram: heatmap of frequency × time; wind rose: radial bar |
| Biology, medicine | Kaplan-Meier, Manhattan plot, volcano plot, phylogenetic tree, genome browser | Kaplan-Meier: step chart; Manhattan and volcano: scatter; phylogenetic tree: dendrogram |
| Project management | Gantt, PERT, burndown / burnup, cumulative flow, Kanban board | Burndown: line; cumulative flow: stacked area |

## Conceptual and structural diagrams

These show ideas, structures or systems rather than measured data, mostly built from node-link and hierarchy layouts plus semantic shapes.

```
Software and data ... UML (class, sequence, activity, use case, component, state), ER diagram,
                      C4 / architecture, data flow diagram, network topology
Business ............ SWOT matrix, 2×2 quadrant, fishbone (Ishikawa), business model canvas,
                      RACI matrix, customer journey map, pyramid / layered diagram
Thinking ............ concept map, mind map, affinity diagram, cycle diagram, Venn
Physical, layout .... floor plan, wireframe / mockup, circuit schematic, exploded view, cross-section
```
