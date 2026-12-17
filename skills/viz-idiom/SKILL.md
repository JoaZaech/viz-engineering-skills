---
name: viz-idiom
description: >-
  Interaction idiom — the interaction half of Munzner's block 3 "How?" (viz-encoding is the visual half). For each primary task, decide which interaction and multiple-view idioms it needs — manipulate, facet (superimpose vs small multiples, how views link), reduce (filter, aggregate, focus+context) — and write them to docs/idioms.md for viz-integrate to build. Use after viz-encoding has a static design per task, or when asked whether a chart needs filtering, linked views, drill-down, small multiples versus overlay, zoom, or focus+context, or when one static image can't carry a task.
---

Decide the **interaction idioms** for each primary task: what the user manipulates, how the data is split across views, and what is filtered or aggregated. This is the *interaction* half of Munzner's block 3; the *visual-encoding* half (marks, channels, colour) is the sibling skill `viz-encoding`, which runs first and produces one static image per task. You decide which idioms each task needs and write them down; `viz-prototype`'s idiom round builds a runnable prototype of them to react to, and `viz-integrate` ships them.

You are in **block 3, Visual encoding/interaction idiom** of [visualization-blocks.md](../viz-domain/references/visualization-blocks.md), the interaction half. It needs block 1 (`docs/domain-situation.md`), block 2 (`docs/data-abstraction.md`, `docs/task-abstraction.md`) and the static encoding (`docs/encoding.md`, from `viz-encoding`); if `docs/encoding.md` is missing, run `viz-encoding` first, since an idiom is a behaviour added to a design that already works as a still image.

Reference:
- [handling-complexity.md](references/handling-complexity.md): the full idiom space (derive, manipulate, facet, reduce, navigate) with the figures ([handling-complexity.png](assets/handling-complexity.png), [manipulate.png](assets/manipulate.png), [facet.png](assets/facet.png)). Read it before deciding; the steps below are the decision, it is the catalogue.

Output: `docs/idioms.md`, via [idioms-template.md](references/idioms-template.md). Work through the steps for each primary task in `docs/task-abstraction.md` (or, when the user names one task, only that one). Most tasks need few idioms, or none: an idiom earns its place only when the static image can't answer the task on its own, so the default for each step is "not needed", and you say why when you add one.

## 1. Does the task need an idiom?

Read the task's chosen design in `docs/encoding.md` and its weakness (every design names one). Ask: can the static image answer this task for the real data size? If yes, the task's idioms are **none** — record that and move on. If the weakness is something interaction must cover (too many items to show at once, several groups that tangle, a detail the overview hides), the steps below name the lever. Derived data is the first lever to try: if the task really wants a *change*, a *share* or a *deviation*, that is a new attribute for `docs/data-abstraction.md` (see Derive in [handling-complexity.md](references/handling-complexity.md#1-derive)), not an interaction — adding it may remove the need for any idiom.

## 2. Manipulate

Decide whether the user changes one view over time ([handling-complexity.md §2](references/handling-complexity.md#2-manipulate)):
- **Change** — re-sort, re-scale (linear/log), re-align on demand.
- **Select** — pick items to highlight, or to drive other views (this is also what links facets in step 3).
- **Navigate** — zoom (geometric or semantic), pan, constrain; the time drill-down and granularity switch are the common case, built in [views-and-linking §5](../viz-integrate/references/views-and-linking.md#5-drill-down-and-linking).

Name only the manipulations this task needs, each tied to what the user is trying to do. A strategic overview often needs none; an analytical task usually needs select and navigate. Two rules of thumb ([viz-effectiveness.md §5](../viz-encoding/references/viz-effectiveness.md#5-rules-of-thumb)) hold here. **Eyes beat memory**: change over time by animation suits a transition between two states, while comparing many states is a facet (small multiples, step 3). **Responsiveness**: name the feedback time each manipulation must meet (hover 0.1 s, click 1 s, a progress indicator near 10 s).

## 3. Facet

Decide whether the task stays in **one view** or splits across **several** ([handling-complexity.md §3](references/handling-complexity.md#3-facet)). The core decision, wherever a chart shows several series or groups (one line per region, one histogram per year):

**Superimpose or juxtapose.** Decide explicitly whether to **superimpose** them in one chart (overlay) or **juxtapose** them as small multiples, and say why. Superimpose when there are few groups (up to about 4), they share a scale, and the task compares them at the same x; it puts the comparison on aligned position. Juxtapose when there are more groups, the overlay tangles (lines cross often, areas hide each other), or the task is each group's own shape or outliers; keep the axes shared so the panels stay comparable, and order the panels by the attribute that matters for the task, not alphabetically. A middle way: small multiples with all other groups as grey context lines in each panel. Which attribute splits the multiples follows the attribute ranking of the task in `docs/encoding.md`.

**Coordinate.** When a task spans more than one view, decide how they link: a shared selection (brush or click one, the others filter), linked highlighting (the same items light up everywhere), shared navigation (zoom one, the others follow), or overview+detail navigation (a context strip that drives a zoomed detail view). The coordination matrix (share encoding × share data → redundant / overview-detail / small multiples / multiform) is in [handling-complexity.md §3](references/handling-complexity.md#3-facet); the built form is [views-and-linking §4–5](../viz-integrate/references/views-and-linking.md#4-juxtapose-or-superimpose).

## 4. Reduce

Decide what is shown versus hidden ([handling-complexity.md §4](references/handling-complexity.md#4-reduce)):
- **Filter** — by range or category; the staple of drill-down. Say which attributes filter.
- **Aggregate** — if the mark is already an aggregate (a mean per month), that was fixed in `docs/encoding.md`; here decide only whether the user re-aggregates on demand (a granularity switch). Aggregate correctly across granularities (sum quantities, average rates, recompute shares), per [views-and-linking §5](../viz-integrate/references/views-and-linking.md#5-drill-down-and-linking).
- **Embed** focus and context in **one** view, when navigating loses the user's place: **elide** (the focus in full, the rest filtered or aggregated by distance from it), **superimpose** a focus layer over the context, or **distort** (fisheye, stretched axis), which only suits tasks that read order or topology, not magnitude ([handling-complexity.md §4](references/handling-complexity.md#4-reduce)). A context strip beside a zoomed chart is overview+detail, decided in step 3, not an embed.

## 5. Navigate spatial data

Only for genuinely spatial or 3D data (volumes, maps, scans), from `docs/data-abstraction.md`: decide whether the task needs **slice**, **cut** or **project** ([handling-complexity.md §5](references/handling-complexity.md#5-navigate-spatial-data)). For the tabular, time-and-category data this suite usually handles, this step is **not needed** — say so and move on.

## 6. Write

Fill [idioms-template.md](references/idioms-template.md) into `docs/idioms.md`: one section per primary task, each naming its idioms (manipulate, facet, reduce, navigate), or **none** with the reason. Record decisions (D1, …) and open questions (O1, …), with sources (**doc**, **data**, **assumed**, **user**) as elsewhere in the suite. For each idiom, write one line on *why the task needs it* — the same test `viz-integrate` applies to every chart it builds.

Finish with each primary task and its idioms in one line. If deciding idioms shows the task or the encoding is wrong (every option tangles, the data can't support the drill-down), hand off to `viz-iterate` instead of patching here. Next: `viz-prototype` builds the static designs to react to (round 1), then an interactive prototype of these idioms on the chosen design (its idiom round, round 2) and a linked prototype across questions (its link round, round 3); `viz-integrate` then builds these idioms into connected, linked views and ships them in the application.
