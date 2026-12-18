# Example run: Weekend rides in Seattle

A full unattended pass (`viz-auto`) over real data: NOAA daily weather for Seattle, 2012–2015, in [`data.csv`](data.csv). The scenario: a volunteer planning a cycling club's weekend rides asks *"which months give the most good riding days, and when rain cancels a ride, how long does it last?"* The suite took it from that question to eight rated-ready D3.js designs, an interactive and a linked prototype, and a React + D3 app with its shipping spec.

Nobody was asked anything, so every judgement call is marked **assumed** and listed in [`docs/questions-for-user.md`](docs/questions-for-user.md); answer it with "yes" or a correction and `viz-iterate` re-runs from the earliest block an answer changes.

## Open it

No server or install needed:

```bash
open app/weekend-rides/dist/index.html   # the application (xdg-open on Linux, start on Windows)
open prototypes/index.html               # the prototype hub: designs, interactive, linked, decisions, compare
```

## The artifacts, in block order

Each skill reads the docs before it and writes the next, so you can read this run as a pipeline (see the block map in [visualization-blocks.md](../../skills/viz-domain/references/visualization-blocks.md)):

| Block / skill | Artifact | What it holds |
|---|---|---|
| [`viz-domain`](../../skills/viz-domain) | [docs/domain-situation.md](docs/domain-situation.md) | the planner, their questions, and the real need behind each |
| [`viz-data-abstract`](../../skills/viz-data-abstract) | [docs/data-abstraction.md](docs/data-abstraction.md) | every attribute typed, keys, derived data, data issues |
| [`viz-task-abstract`](../../skills/viz-task-abstract) | [docs/task-abstraction.md](docs/task-abstraction.md) | each question as action + target + data; the primary tasks |
| [`viz-encoding`](../../skills/viz-encoding), encoding phase | [docs/encoding.md](docs/encoding.md), [docs/encoding-sketches.html](docs/encoding-sketches.html), [docs/colors.md](docs/colors.md), [docs/shared-encoding.md](docs/shared-encoding.md) | mark and channels per task; the sketched alternatives; one colour per value; the contract the two questions share |
| [`viz-encoding`](../../skills/viz-encoding), idiom phase | [docs/idioms.md](docs/idioms.md) | the interaction and multiple-view idioms each primary task needs, for the chosen design |
| [`viz-prototype`](../../skills/viz-prototype) | [prototypes/index.html](prototypes/index.html), [prototypes/compare.html](prototypes/compare.html), [prototypes/link.html](prototypes/link.html), one folder per question | four contender designs for each of the two questions, an interactive page for each chosen design, one linked page, and each folder's `decisions.md` |
| [`viz-integrate`](../../skills/viz-integrate) | [app/weekend-rides/decisions.md](app/weekend-rides/decisions.md), `app/weekend-rides/dist/index.html` | the linked two-screen app and its shipping spec (data seam, metrics, states, action, deploy, success metric) |

All figures are computed from [`data.csv`](data.csv).
