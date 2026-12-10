# Example run: Seattle Weekend Riders

A full pass through the skills on real data (NOAA daily weather for Seattle, 2012–2015, in [`data.csv`](data.csv)). The scenario: a volunteer planning a cycling club's weekend rides asks *"which months give the most good riding days, and when rain cancels a ride, how long does it last?"* The skills take it from that question to ten rated D3.js designs.

## Open it

No server or install needed:

```bash
open prototypes/index.html   # xdg-open on Linux, start on Windows
```

## The artifacts, in block order

Each skill reads the docs before it and writes the next, so you can read this run as a pipeline (see the block map in [visualization-blocks.md](../../skills/viz-domain/references/visualization-blocks.md)):

| Block / skill | Artifact | What it holds |
|---|---|---|
| [`viz-domain`](../../skills/viz-domain) | [docs/domain-situation.md](docs/domain-situation.md) | the planner, their questions, and the real need behind each |
| [`viz-data-abstract`](../../skills/viz-data-abstract) | [docs/data-abstraction.md](docs/data-abstraction.md) | every attribute typed (categorical / ordinal / quantitative), keys, derived data |
| [`viz-task-abstract`](../../skills/viz-task-abstract) | [docs/task-abstraction.md](docs/task-abstraction.md) | each question as action + target + data; the primary tasks |
| [`viz-encoding`](../../skills/viz-encoding) | [docs/encoding.md](docs/encoding.md), [docs/encoding-sketches.html](docs/encoding-sketches.html), [docs/colors.md](docs/colors.md) | mark and channels per task; the sketched alternatives; one colour per value |
| [`viz-idiom`](../../skills/viz-idiom) | [docs/idioms.md](docs/idioms.md) | the interaction and multiple-view idioms each primary task needs (select, linked detail, multiform) |
| [`viz-prototype`](../../skills/viz-prototype) | [prototypes/index.html](prototypes/index.html), [prototypes/compare.html](prototypes/compare.html) | five D3.js designs per question, rated in the page |

> This run was regenerated end-to-end on 2026-12-10 (a full-pipeline rerun), so every doc — including [docs/idioms.md](docs/idioms.md) — comes from one coherent pass over the current block structure. All figures are recomputed from [`data.csv`](data.csv).
