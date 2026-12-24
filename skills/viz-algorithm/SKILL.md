---
name: viz-algorithm
description: >-
  The algorithm layer, Munzner's block 4 (the innermost): implement the calculations a visualization needs — aggregations, binning, scale domains, layouts, derived metrics, large-N reduction — as pure, render-agnostic functions in their own module, and pin each non-trivial one with a test against a known number, so the figures the chart shows are provably correct and the logic no longer bloats the view. Use when a prototype's or app's computation must be pulled out of the view and made verifiable, when a figure on a chart might be wrong, when choosing an aggregation or an SVG→canvas strategy because N is large, or when building the model a view imports. Not the view or its file layout (viz-prototype), not the chart and idiom choice (viz-encoding).
---

**The outcome:** the **model** for a question — one module of pure, render-agnostic functions that turn the raw rows into exactly what the view draws (the aggregates, bins, scale domains, layouts, derived metrics), with every non-trivial calculation **pinned** by a test against a number from the block docs, so the figures the chart shows are provably correct. This is Munzner's **block 4, the Algorithm**: the implementation nested inside the encoding and idiom that block 3 chose. Its one job is that the calculations are **right** and stay out of the view. It owns the math, never the pixels: a model function returns data and never touches the DOM, an SVG attribute or a colour.

**Why it is its own block.** A prototype or app rots when the computation lives inside the drawing code: a 900-line `index.html` where the aggregation, the binning and the `d3.max` are tangled into the `.join()` is unreadable, unverifiable, and impossible to iterate on — change the chart and you risk the numbers, change the numbers and you re-read every line. Munzner's rule is to **keep idiom design separate from implementation**: block 3 decided *what* is drawn and *how* you interact; this block decides *how it is computed*, in code the view merely imports. The split is what lets the view scale (viz-prototype owns that architecture — new charts, legends and viewpoints each a small module over the same model) and lets the math be checked on its own.

**The boundary with the blocks around it:**
- **`viz-encoding` (block 3)** decides the diagram, marks, channels and idioms — *what* the view shows. This block computes the inputs that encoding named; if a calculation turns out infeasible (an idiom that can't run at this N), that is a message back to block 3, not a licence to change the design here.
- **`viz-prototype`** owns the **view and the project's file architecture** — it imports this model and splits the rendering into modules. This skill owns only the model inside it.
- **`viz-integrate`** builds this same layer as `app/<name>/src/metrics.ts` — every derived attribute defined once, pinned by a sibling test ([app-stack.md](../viz-integrate/references/app-stack.md)). A prototype's model **promotes** into it rather than being rewritten.

**Definitions live once.** The derived attributes and their definitions already belong in `docs/visualization/data-abstraction.md` (`viz-data-abstract` writes them, `viz-task-abstract` adds any a task needs). This block **implements** those definitions; it does not restate them. The model's contract is its exported types and its passing tests, not a new spec doc — block 4's hand-off is code, not prose, which is why it is the one block the view consumes directly instead of through `docs/visualization/`.

**Attended or not, same work.** Run directly to harden or verify one question's model, or as the step `viz-prototype`/`viz-integrate` call before building the view. The steps, the "Done when" lines and the tests are identical; only who confirms a doubtful definition changes (the suite's one dial, [visualization-blocks.md](../viz-domain/references/visualization-blocks.md#how-much-the-suite-pauses-one-dial-scoped-by-the-user)). A definition this block must invent (a threshold, a tie-break, which measure to aggregate) is marked **assumed** in the consuming `decisions.md` and put to the user; it is never buried in the code.

## 1. List what the view needs computed

Read the question's `docs/visualization/encoding/q<n>.md` (the view and its interactions) and `docs/visualization/data-abstraction.md` (the attribute types and the derived-attribute definitions). Write the **compute list**: every number, series, bin, domain, layout and derived attribute the view draws or an idiom produces — the main chart's data, each supporting part's data, what a selection/filter/drill recomputes, every figure quoted in a label or KPI. Each entry names its inputs (which raw columns), its definition (cite the `docs/visualization/data-abstraction.md` row, or mark **assumed** and say what you chose) and, where it is known, the number it must produce (from the data-abstraction doc, the task doc, or your profiling of the data file).

Done when every figure the view shows traces to one entry on the compute list, each with its definition and, where known, its expected number.

## 2. Build the model

Implement the compute list as **pure functions in their own module**, render-agnostic — in TypeScript (the suite's stack; it promotes straight into `viz-integrate`), tested with the same runner the app uses. Follow [algorithm-layer.md](references/algorithm-layer.md): one typed row shape, a single pass that derives per-item flags once (`buildDays`-style), then one small exported function per entry on the compute list that takes rows (or derived items) and returns plain data. No function reads the DOM, a scale's pixel range, a colour or the window; a function that would is a view concern and belongs in `viz-prototype`'s render layer, not here.

**The data enters once, never baked in here.** A model function takes `rows` (or derived items) as an argument and returns data; it never imports the data file, pastes rows into itself, or reads from disk. The file is read exactly once, behind a `loadRows()` **data seam** the view owns (the same seam `viz-integrate` ships, [app-stack.md §3](../viz-integrate/references/app-stack.md)), and that one loaded array is passed into the model and reused across every function, every supporting view and every linked question — so the data is never duplicated into a page or re-embedded on a rebuild.

**Split by complexity, not by reflex.** A simple chart's model is one short file; keep it one file. Split when the model grows past what reads at a glance — then split **by the question's parts** (one section or file per supporting view, per idiom's computation), never by mechanical layer (an `aggregations` file, a `scales` file). Derive shared per-item attributes once and let each part build on them, so a definition (a "good day", a "wet spell") exists in exactly one function.

Done when the compute list is implemented as pure functions, no function touches the view, and a shared definition appears exactly once.

## 3. Pin the numbers

This is the block's reason to exist: a finished-looking chart is *trusted*, so a wrong number misleads more than a rough one. Pin every non-trivial calculation — anything with a branch, a loop, an aggregation, a running total, a date or an edge case — with a **test that asserts its output against a known number**: the totals and shares in `docs/visualization/data-abstraction.md` and `docs/visualization/task-abstraction.md`, the counts your profiling found, and the hand-checked edge cases (the empty group, the single-item bin, the last row with no "next" neighbour). The test reloads the real data file and reproduces the documented figures exactly — the row count and each total and share the docs record — and asserts that any two parts which must reconcile still agree. A trivial pass-through (a rename, a field pluck) needs none; everything else does. Run the tests; they must pass before the view is built on the model. Quote numbers into labels, KPIs and `decisions.md` only from a function the tests cover — never a figure typed by hand.

Done when every non-trivial function is pinned by a passing test against a known number, the edge cases each have one, and the figures the view will quote all come from tested functions.

## 4. Decide the rendering strategy only when N forces it

At the data sizes the suite assumes, D3 draws SVG directly and there is no algorithm decision to make here — skip this step. It earns its place only when a view's mark count or a layout's cost crosses a real limit: **~10k SVG marks** (aggregate, bin, or move that layer to canvas/WebGL — a count budget per chart), an aggregation too heavy for the client (precompute it, or push it to a query/server as the data seam, [shipping-patterns.md §2–3](../viz-integrate/references/shipping-patterns.md)), or a layout simulation (force, Voronoi) too slow at this N. Decide the strategy here, keep it behind the model's interface so the view is unchanged, and record it. If the only way to render an idiom at this N is to drop or weaken it, that is a **block-3** problem: say so and send it back to `viz-encoding`, don't quietly redesign the idiom in the model.

Done when, for a large-N view, the mark-count budget and the aggregation/rendering strategy are recorded (or this step is marked not-applicable), and any idiom made infeasible is handed back to `viz-encoding`.

## 5. Record and promote

Record the block-4 design calls as decision rows in the consuming `decisions.md` (the prototype's **Build** section, or the app's): where the model lives, how it is split and why, each **assumed** definition (in Open, for the user to confirm), and any large-N strategy from step 4. The definitions themselves are not re-recorded — they are in `docs/visualization/data-abstraction.md`, and the tests are their proof.

Run the [upstream-fit check](../viz-domain/references/visualization-blocks.md#the-upstream-fit-check): does the model serve the domain question and real need, is it something the persona's view can read, does it serve the primary task, and — the check this block most owns — does the **data actually support each figure**, at the real counts, with the aggregate's integrity (a share over an empty group, a thin-evidence flag where n is tiny)? A `null`-returning or thin-flagged function is often the honest answer; record it rather than papering over it.

**Promote.** A prototype's model is written so `viz-integrate` adopts it as `src/metrics.ts` unchanged — same functions, same tests. Keep it in the suite's stack and free of view code so the promotion is a move, not a rewrite.

Done when the model's design calls are decision rows (assumed ones in Open), the upstream-fit answers are recorded, and the model is in a form `viz-integrate` can adopt as `metrics.ts`.

---

**You are here → what to do next.** The question has a verified model the view imports. Next: `viz-prototype` builds (or rebuilds) the view on it, splitting the rendering into modules; or `viz-integrate` adopts it as `src/metrics.ts`. (Print this note only when the user called this skill directly; when `viz-prototype`, `viz-integrate` or `viz-auto` runs it as a step, skip it — the caller decides what comes next.)
