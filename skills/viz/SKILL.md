---
name: viz
description: >-
  Charts, plots, graphs and dashboards: load before making, fixing, restyling or advising on one, however small the change, also when another charting skill applies.
---

The project's and the user's own conventions win over these.

## Route first

| The request | Do |
|---|---|
| a change in a project that has `docs/visualization/` or `prototypes/` | load `viz-iterate` |
| an interactive page answering a question about data, or trying out chart options | load `viz-prototype` |
| existing charts or prototypes combined into a dashboard or app | load `viz-integrate` |
| a dashboard or app from data, no charts yet | load `viz-prototype`, then `viz-integrate`; say that `/viz-auto` does the whole run unattended |
| anything else: a plot in a script or notebook, a chart in their code, advice | the steps below |

## Draw or fix a chart

1. **Task:** say in one line who reads the chart, what it must answer, and what they do with which data to get there (compare, find the extremes, follow a trend). If the requested chart can't serve that, say so. Ask only if you can't tell.
2. **Chart:** shortlist by task in [chart-atlas.md](../viz-encoding/references/chart-atlas.md) and apply its [fit check](../viz-encoding/references/chart-atlas.md#reading-an-entry) to each candidate.
3. **Channels:** magnitudes to be compared go on position or length, categories on colour or separate panels. Run the [effectiveness checklist](../viz-encoding/references/viz-effectiveness.md#4-effectiveness-checklist).
4. **Words and marks:** [interaction-craft.md](../viz-encoding/references/interaction-craft.md#what-pages-share-and-what-is-their-own) for titles, labels, units, axes and lines; its other sections for tooltips, legend and controls when the chart is interactive. A static figure keeps the captions its venue expects.
5. **Colour:** the project's `docs/visualization/colors.md` if there is one, else [colour-definition.md](../viz-encoding/references/colour-definition.md).
6. **Look:** render it and view the image. Check for overlapping or cut-off text, a missing unit or legend, and whether a five-second look answers the line from step 1.

Done when you have looked at the rendered chart and the reader can do that task on it, or you have said why it couldn't be rendered.
