# The algorithm layer: structure, splitting, verification

The detail behind [SKILL.md](../SKILL.md). The model is the compute half of a visualization — the functions that turn rows into what the view draws. The code fragments below are illustrations of the pattern, not a project to open.

## The compute/render boundary

One rule decides where code goes: **the model returns data; the view turns data into pixels.** A function belongs in the model if it would still make sense with no screen attached — a count, a share, a bin, a domain `[min, max]`, a node's `{x, y}` from a layout, a sorted list. A function belongs in the view (viz-prototype's render modules, viz-integrate's `charts/`) if it needs the DOM, a pixel range, a colour, the window size, or an event.

- A model function never imports a colour, never calls `d3.select`, never reads `width`/`height` from the window, never sets an SVG attribute.
- A model function never loads or embeds the data file either: it takes `rows` (or derived items) as an argument. The file is read once, behind a `loadRows()` seam the view owns, and the one loaded array is passed in and reused — so the data lives in exactly one place, not pasted into a page or re-embedded on a rebuild.
- It *may* use the maths of D3 — `d3.group`, `d3.rollup`, `d3.bin`, `d3.max`, `d3.extent`, `d3.sort`, `d3.sankey`, a force simulation's tick — because those compute, they don't draw. The scale's **domain** is the model's (`d3.max(rows, …)`); the scale's **range** (pixels) is the view's.
- The output is plain, typed data: arrays of records, numbers, tuples. If the view can read a field off the result and place a mark, the boundary is right.

This is what lets the view scale across iterations. A new chart, legend or viewpoint is a new render module that reads the same model output; the model changes only when the *question* changes, not when the picture does.

## One pass, then parts

Structure every model the same way:

1. **One typed row shape** at the top (`Row`), matching the data file's columns.
2. **One derive pass** (e.g. `buildItems(rows)`) that maps rows to items carrying every per-item flag the whole view needs, computed once (a category, a bucket, a boolean like "in range"). Every later function reads these flags instead of recomputing them, so each definition exists in exactly one place.
3. **One small exported function per entry on the compute list**, taking the derived items (or a filtered subset) and returning the data one part of the view draws: the main chart's series, each supporting part's data, what a filter/drill recomputes.

Keep the definitions as named constants at the top (a threshold, a bucket boundary), not as literals sprinkled through the functions, so a value the user may move is one edit and one place the tests pin.

## Split by complexity — when, and how

Default to **one file**. A model you can read top to bottom at a glance does not need splitting, and a premature split (model/, utils/, helpers/) scatters one definition across files and costs more than the length it saves.

Split only when the model outgrows one glance, and split **by the question's parts**, following how `viz-prototype` structures the view:
- one section or file per **supporting view** (the main chart's model, each supporting part's model);
- one per **idiom's computation** (what a filter, a drill, a brush recomputes);
- the shared derive pass and definitions stay in one base module every part imports.

Hold the parts as commented sections within one file (`// Q1`, `// Q3`, …) while it fits; past a few hundred lines the same seams become separate files (`model/base.ts`, `model/q1.ts`, …) importing the base. Never split by mechanical layer (`aggregations.ts`, `scales.ts`): that cuts across the parts and forces a reader chasing one view to open every file.

## Verification: pin every number

A model is done when its numbers are **pinned** — asserted against a value known from outside the code. Without this the algorithm block has not done its job, because a finished-looking chart is trusted and a wrong figure on it misleads more than any rough sketch would.

What to pin:
- **The documented totals and shares.** Reload the real data file in the test and reproduce the figures in `docs/visualization/data-abstraction.md` and `docs/visualization/task-abstraction.md` exactly: the row count, each documented total, each rounded share. These come from the block docs or your own profiling of the data, never from the model's own output (that would pin a bug to itself).
- **The edge cases**, each hand-checked: the empty group (a share over `n = 0` is 0, not `NaN`), the single-item bin, the last row with no "next" neighbour (a `null` the view must then handle), the tie in a sort, the thin-evidence group (`n` below the threshold).
- **The joins between parts**, when parts must reconcile: when one part is a filtered or re-grouped view of another, assert the two agree, so a change to one can't silently drift from the other.

What not to pin: a trivial pass-through — a rename, a field pluck, a direct `d3.max` with no logic. Pin anything with a branch, a loop, a running total, a date computation or rounding.

Run the tests with the app's runner (`vitest` on the suite's React + TS stack); they must pass before any view is built on the model. Then every number quoted into a label, a KPI, an annotation or `decisions.md` is read from a tested function and quoted from its output — never typed by hand from memory.

## Correctness traps to check

- **Rounding and grouping order.** Decide whether a threshold is tested on the raw value or the value *as printed* (round first, then compare), and pin it; the two disagree at the boundary.
- **Empty and thin aggregates.** Guard every division (`n ? g / n : 0`) and carry a thin flag (`n` below a threshold) in the output so the view can mark low-evidence marks rather than show a confident 100% over two items.
- **Date and timezone.** Parse dates as UTC (`new Date(iso + 'T00:00:00Z')`) so a weekday never shifts by a day; pin a known weekday.
- **Off-by-one in spells/runs.** A backward or forward pass over a run (a streak length, items-remaining) is the classic bug; pin the longest run and a one-item run.
- **Comparative claims.** "fastest", "most", "same start" are claims over the *whole* dataset — compute the comparison across all items in the model and pin it, don't eyeball it from the marks you happened to highlight.

## Large N: the rendering strategy

Only when a view crosses a real limit (see [SKILL.md](../SKILL.md) step 4). The decision stays behind the model's interface so the view is unchanged:
- **Mark budget ~10k SVG nodes.** Beyond it, the model returns an *aggregate* (binned heatmap, hexbin, density) instead of per-row marks, or the view switches that layer to canvas/WebGL while the model still supplies the data.
- **Heavy aggregation.** Precompute it once rather than per-interaction; at scale push it to a query or the server — the data seam ([shipping-patterns.md §2–3](../../viz-integrate/references/shipping-patterns.md)) — and let the model consume the result.
- **Slow layouts.** A force or Voronoi simulation that stalls at this N is computed once and cached, or its N is reduced by the aggregate above.
- **Infeasible idiom.** If no strategy renders the idiom at this N, it is a block-3 design fault: hand it back to `viz-encoding`, don't weaken the idiom inside the model.
