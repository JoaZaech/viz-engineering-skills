# Handling Complexity

The full space of idioms for answering **"How?"** — Munzner's design-space diagram (below). The first family, **Encode** (which marks, which channels), is the encoding phase of this skill ([marks-channels.md](marks-channels.md)); this file — the reference for the idiom phase of [viz-encoding](../SKILL.md) — maps the other four, the interaction and multiple-view idioms you reach for when one still image can't carry a task. They are not alternatives to a good encoding but additions to it, and a single design often uses several at once.

All of these belong to the **same block 3** as visual encoding: Munzner's "How?" pairs *visual encoding* with *interaction idiom*, so faceting into multiple views and linking them are block-3 idiom decisions, not production concerns. `viz-encoding` runs the block in two phases: its encoding phase designs the static image first (one still image per task, so the encoding itself has to work before interaction can paper over it), then its idiom phase (steps 8–13) decides which of the idioms below each task needs and writes them to `docs/idioms.md`. The decision is made there; the suite **builds it out later**, once finished charts exist, in [viz-prototype](../../viz-prototype/SKILL.md) and [viz-integrate](../../viz-integrate/SKILL.md). Read this file when a task won't fit one chart and you need to know which lever to pull.

> **Read the three PNGs below with your Read tool as you use this file.** The text transcribes each idiom family, but open the figures too: the small sketches of each idiom are easy to misread from words alone.

![Munzner's "How?" design space: Encode, Manipulate, Facet, Reduce, and Map/Derive](../assets/handling-complexity.png)

## Contents

1. [Derive](#1-derive): make the data the task needs
2. [Manipulate](#2-manipulate): change one view over time
3. [Facet](#3-facet): split across multiple views
4. [Reduce](#4-reduce): show fewer items and attributes
5. [Navigate spatial data](#5-navigate-spatial-data): slice, cut, project

---

## 1. Derive

The cheapest way to handle a hard task is often to **change the data, not the picture**: compute a new attribute that answers the task directly. A task about growth wants a year-over-year *change* column; a task about mix wants a *share of total*; a task about "unusual" wants a *deviation from a baseline*. Encoding one derived attribute on position beats encoding three raw ones and asking the viewer to do the arithmetic by eye.

Deriving is part of the data abstraction, so a new attribute belongs in `docs/data-abstraction.md` with its formula, not invented silently inside a chart — see the derived-attributes guidance in [data-types.md](../../viz-data-abstract/references/data-types.md). If a task keeps needing data you don't have, that's a signal to hand back to `viz-data-abstract` rather than force the encoding.

## 2. Manipulate

Keep one view and **change it over time** in response to the user.

- **Change** the encoding, the ordering, or the alignment (re-sort bars by value, switch a scale to log).
- **Select** items to mark them for later, or to drive linked views.
- **Navigate** by reducing what's shown:
  - *Item reduction* — **zoom**, **pan** (slide the viewport), **constrain** (lock navigation to the data, so you can't scroll off into empty space). There are two zooms, and the mark count picks which: **geometric zoom** enlarges the same marks (use it while they still fit the pixels); **semantic zoom** changes the *representation* at each level because the raw marks would overplot — far shows a derived aggregate, close shows the items (a cluster expands into its points, a country into its cities, a year into its months). The time-granularity drill-down in [views-and-linking §5](../../viz-integrate/references/views-and-linking.md#5-drill-down-and-linking) **is** semantic zoom on time: Year → Month → Day changes the marks, not just their size. Reach for semantic zoom whenever geometric zoom would just magnify an overplotted blur.
  - *Attribute reduction* — **slice**, **cut**, **project**, covered in [§5](#5-navigate-spatial-data).

![Manipulate idioms: change over time, select, and navigate by item reduction (zoom, pan, constrain) or attribute reduction (slice, cut, project)](../assets/manipulate.png)

These are the core of an **analytical** tool. The suite builds them once the static encoding is settled: the drill-down, granularity switch and reset in [views-and-linking §5](../../viz-integrate/references/views-and-linking.md#5-drill-down-and-linking).

## 3. Facet

Spread the data across **several views** instead of cramming it into one.

- **Juxtapose** — views side by side (small multiples). Good when there are many groups or the task is each group's own shape.
- **Superimpose** — layers in one frame (several lines on shared axes). Good when there are few groups and the task compares them at the same x.
- **Partition** — split the data into groups, one per view, by the attribute the task ranks first.

When juxtaposed views are **coordinated**, what they share decides what the pairing is for. Two axes — whether they **share encoding** (same or different chart) and how much **data** they share (all / subset / none):

| | Data: All | Data: Subset | Data: None |
|---|---|---|---|
| **Same encoding** | Redundant (avoid) | Overview + detail | Small multiples |
| **Different encoding** | Multiform (same data, two views) | Multiform + overview/detail | No linkage |

Coordinated views can also **share navigation** (zoom/pan one, the others follow) and **share highlighting** (select in one, the same items light up in the others — linked highlighting / brushing). That linking is built in [views-and-linking §5](../../viz-integrate/references/views-and-linking.md#5-drill-down-and-linking).

**Overview+detail navigation** is the common pairing for time: a slim **context strip** showing the whole range, and a large detail view of the window brushed in it. The two views share a subset of the data and share navigation in one direction (the strip drives the detail). It is a facet idiom (two juxtaposed views), not an embed, which keeps focus and context in **one** view ([§4](#4-reduce)).

![Facet idioms: juxtapose and coordinate side-by-side views (sharing encoding, data or navigation), partition into views, and superimpose layers](../assets/facet.png)

Juxtapose vs. superimpose is the per-chart facet decision the idiom phase makes in [its facet step](../SKILL.md#10-facet); the linked, coordinated version across a whole page is [views-and-linking §4](../../viz-integrate/references/views-and-linking.md#4-juxtapose-or-superimpose). Linking the facets (a brush in one highlighting the same items in the others) is [views-and-linking §5](../../viz-integrate/references/views-and-linking.md#5-drill-down-and-linking).

## 4. Reduce

Show **fewer items or attributes** so what remains is readable.

- **Filter** — remove items outside a range or category; the staple of drill-down. Make it a **dynamic query**: the view updates as the control moves, so the effect is immediate. Prefer a **scented widget** — a filter control that shows the attribute's own distribution (a mini histogram on the slider), so the user filters informed rather than blind. Guard against *out of sight, out of mind*: a filter that rescales the axes makes the kept items look like the whole dataset, so show how many items remain, or keep the filtered-out items as a low-contrast context layer (filter + superimpose).
- **Aggregate** — replace many items with a summary mark (a mean per month, a bin in a histogram). Then the mark *is* the aggregate, as noted in [viz-encoding step 2](../../viz-encoding/SKILL.md#2-mark); aggregate correctly across granularities (sum quantities, average rates, recompute shares) per [views-and-linking §5](../../viz-integrate/references/views-and-linking.md#5-drill-down-and-linking). An aggregate can **state the opposite of the rows under it**, so check every one against those rows before you trust it — three named traps, each with a distinct fix:
  - **Simpson's paradox**: a mean over a pooled group can reverse the direction it holds within each subgroup. Encode the confounding attribute (split, colour or facet by it) and confirm the direction survives inside each subgroup; if it flips, show the subgroups.
  - **Anscombe**: a mean, median or box hides the shape that produced it (bimodal, skewed, a few outliers read as one spread). Show the items (strip, beeswarm, histogram, violin) while their number allows it, and summarise only when it doesn't — then name the shape the summary assumes.
  - **MAUP** (modifiable areal unit problem): a spatial or binned aggregate shifts with the boundaries or bin width you pick. State the units you chose, keep bin width and boundaries user parameters, and read a choropleth as one of many aggregations rather than the truth.

  Done when every aggregate names the attribute it pools over, carries its subgroup check, and states its chosen unit (bin width, boundary, granularity).
- **Embed** focus and context **within one view**, so the detail keeps its place in the whole. Its rivals are navigation inside a view, where zoom and pan lose the context, and two views, where overview+detail ([§3](#3-facet)) separates focus from context. Embed has three choices:
  - **Elide**: show the focus items in full, and filter or aggregate the rest by their distance from the focus (degree of interest). Examples: a tree that collapses distant branches into counts, or a table that folds rows far from the selected one into summary rows.
  - **Superimpose a layer**: draw the focus as a layer over the context in one frame. Examples: the selected series saturated over the others in grey, or the zoomed period over the full range greyed in the background.
  - **Distort geometry**: give the focus more space than the context, as in a fisheye lens or a stretched time axis around the selection. The design choices are the region's shape (radial or rectilinear), how many foci, whether the distortion is local or global, and how the user moves it (a draggable lens). The cost: **length and position comparisons break** inside the distorted area, while connection and containment survive. The effect is unclear when the user doesn't know the undistorted structure, and moving marks are hard to track. Distort only when the task reads topology or order, not magnitude.

## 5. Navigate spatial data

Special navigation idioms for reducing a dimension of 3D or spatial data — volumes, maps, medical scans — where a flat screen can't show every value at once.

- **Slice** — fix one dimension at a value and show the 2D plane there (one depth level of a scan).
- **Cut** — show only the items on one side of a plane, revealing the interior.
- **Project** — drop a dimension entirely, collapsing all its values into one view (a max-intensity projection, a 2D map of 3D terrain).

These rarely apply to the tabular, time-and-category data this suite usually handles; they matter when the data abstraction in `docs/data-abstraction.md` is genuinely spatial.
