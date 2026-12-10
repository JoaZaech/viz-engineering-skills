# Handling Complexity

The full space of idioms for answering **"How?"** — Munzner's design-space diagram (below). The first family, **Encode** (which marks, which channels), is the job of the sibling skill `viz-encoding` ([marks-channels.md](../../viz-encoding/references/marks-channels.md)); this file — the reference for [viz-idiom](../SKILL.md) — maps the other four, the interaction and multiple-view idioms you reach for when one still image can't carry a task. They are not alternatives to a good encoding but additions to it, and a single design often uses several at once.

All of these belong to the **same block 3** as visual encoding: Munzner's "How?" pairs *visual encoding* with *interaction idiom*, so faceting into multiple views and linking them are block-3 idiom decisions, not production concerns. The suite splits the block into two skills: `viz-encoding` designs the static image first (one still image per task, so the encoding itself has to work before interaction can paper over it), then `viz-idiom` decides which of the idioms below each task needs and writes them to `docs/idioms.md`. The decision is made here; the suite **builds it out later**, once finished charts exist, in [viz-prototype](../../viz-prototype/SKILL.md) and [viz-integrate](../../viz-integrate/SKILL.md). Read this file when a task won't fit one chart and you need to know which lever to pull.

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
  - *Item reduction* — **zoom** (**geometric**: enlarge the same marks; **semantic**: show more detail as you go in, e.g. a cluster expands into its points), **pan** (slide the viewport), **constrain** (lock navigation to the data, so you can't scroll off into empty space).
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

![Facet idioms: juxtapose and coordinate side-by-side views (sharing encoding, data or navigation), partition into views, and superimpose layers](../assets/facet.png)

Juxtapose vs. superimpose is the per-chart facet decision this skill makes in [its facet step](../SKILL.md#3-facet); the linked, coordinated version across a whole page is [views-and-linking §4](../../viz-integrate/references/views-and-linking.md#4-juxtapose-or-superimpose). Linking the facets (a brush in one highlighting the same items in the others) is [views-and-linking §5](../../viz-integrate/references/views-and-linking.md#5-drill-down-and-linking).

## 4. Reduce

Show **fewer items or attributes** so what remains is readable.

- **Filter** — remove items outside a range or category; the staple of drill-down.
- **Aggregate** — replace many items with a summary mark (a mean per month, a bin in a histogram). Then the mark *is* the aggregate, as noted in [viz-encoding step 2](../../viz-encoding/SKILL.md#2-mark); aggregate correctly across granularities (sum quantities, average rates, recompute shares) per [views-and-linking §5](../../viz-integrate/references/views-and-linking.md#5-drill-down-and-linking).
- **Embed** focus and context — keep a detailed focus and a compressed overview in the same view, so the detail doesn't lose its place. The context strip under a zoomed time chart ([views-and-linking §5](../../viz-integrate/references/views-and-linking.md#5-drill-down-and-linking)) is an embed.

## 5. Navigate spatial data

Special navigation idioms for reducing a dimension of 3D or spatial data — volumes, maps, medical scans — where a flat screen can't show every value at once.

- **Slice** — fix one dimension at a value and show the 2D plane there (one depth level of a scan).
- **Cut** — show only the items on one side of a plane, revealing the interior.
- **Project** — drop a dimension entirely, collapsing all its values into one view (a max-intensity projection, a 2D map of 3D terrain).

These rarely apply to the tabular, time-and-category data this suite usually handles; they matter when the data abstraction in `docs/data-abstraction.md` is genuinely spatial.
