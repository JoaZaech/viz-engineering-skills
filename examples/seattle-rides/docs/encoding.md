# Visual encoding: 2027 ride calendar for Seattle Weekend Riders

Terms are defined in the `viz-encoding` skill's marks-channels.md. Tasks come from `docs/task-abstraction.md`, attribute types from `docs/data-abstraction.md`, colours from `docs/colors.md`, cross-view agreements from `docs/shared-encoding.md`. Sketches: [encoding-sketches.html](encoding-sketches.html).

| | |
|---|---|
| **Date** | 2026-12-17 |
| **Status** | confirmed by user (autonomous rerun) |
| **Scope** | Static: one still image per task. Interaction (tooltips, filtering, linked views, arrangement across views) is deferred to `viz-idiom` and `viz-integrate`. |

## T1: compare the distribution of `good_days` across the twelve months, and identify the peak months

### Attributes and channels

| Rank | Attribute | Type | Levels / range | Channel | Reason |
|---|---|---|---|---|---|
| 1 | `good_days` per month | quantitative | 0 – 22.5 days | position / length on a common scale (bar height) | the magnitude being compared → most effective channel |
| 2 | `month` | ordinal (cyclic) | 12 levels | position on the x axis, calendar order | keeps the seasonal order; comparison reads left to right (shared-encoding contract) |
| 3 | `outcome` | categorical | 4 levels | hue (only in alternative B, to show *why* a month fails) | identity channel for categories, from `docs/colors.md` |

**Mark(s):** one mark = one aggregate (a month's average good-day count); type: rect (bar), or one rect per day in alternative C.

**Reference marks and layout:** a dashed rule at 20 good days (≈ a rideable month) to read the season off at a glance; months kept in calendar order, not sorted by value, so the shape of the year stays.

**Effectiveness checklist:** accuracy — magnitude on aligned length, the most accurate channel ✓; discriminability — 12 bars, well within what the eye separates ✓; separability — height and x position are separable ✓; popout — the dashed rule makes the peak season pop ✓; grouping — adjacent summer months form one block by proximity ✓.

### Alternatives

| # | Design | Mark | Channel of the top attribute | Other channels | Shows well | Shows badly |
|---|---|---|---|---|---|---|
| A | Months | bars (one per month) | `good_days` on aligned length | dashed rule at 20 | ranking the months; the season at a glance | hides *why* a month fails |
| B | Why not | normalized stacked bars | share of each `outcome` (bottom aligned) | hue = `outcome` | the reason each month fails (rain / cold / heat) | only the bottom layer is aligned; equal-looking month lengths |
| C | Calendar | one rect per day, day-of-year × year | day position (horizontal) | hue = `outcome` | runs of good days; year-to-year consistency | counting by eye is hard |

**Real-value sample** (all 12 months, good days ÷ 4 years, from `data.csv`):

| Month | Jan | Feb | Mar | Apr | May | Jun | Jul | Aug | Sep | Oct | Nov | Dec |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Good days | 0.5 | 1.25 | 5 | 10.5 | 21.25 | 18.75 | 22.5 | 21.5 | 20.25 | 11 | 0.5 | 0 |

### Decision

**Chosen: A (Months).** The task is to compare a single magnitude across twelve known categories, and position/length on a common scale is the most accurate channel for exactly that; the dashed rule at 20 lets the organizer read the May–September season off in one glance. B and C add the reasons and the texture but trade away the clean ranking, so they belong as secondary views, not the headline.

**Weakness:** it says *which* months are good but not *why* the others fail — that needs B (the outcome split) — and not whether a month is steady year to year (T3). The prototype keeps B and C as designs 2 and 3; the arrangement of the per-year view (overlay vs small multiples, T3) is a **viz-idiom** question (O2).

## T2: summarize the distribution of wet-spell `length`, separating the short bulk from the long tail

### Attributes and channels

| Rank | Attribute | Type | Levels / range | Channel | Reason |
|---|---|---|---|---|---|
| 1 | spell `length` | quantitative | 1 – 19 days | position on the x axis (bins) | the quantity the distribution is over |
| 2 | count of spells | quantitative | 0 – 70 | position / length (bar height) | the magnitude compared across bins → aligned length |
| 3 | spell start day-of-year | ordinal (cyclic) | 365 | position (only in alternative B) | to show *when* long spells fall |
| 4 | `rain_per_day` | quantitative | 0.4 – 15 mm | left out of the headline | a second magnitude; would clutter the distribution |

**Mark(s):** one mark = one aggregate (a count of spells in a length bin); type: rect (bar). Alternative B: one rect per spell.

**Reference marks and layout:** a bracket/label over the 1–3-day bins ("≈3 in 4 spells"); bins from the data, domain from `d3.max` so the 19-day tail is never clipped.

**Effectiveness checklist:** accuracy — counts on aligned length ✓; discriminability — ~8 visible bins plus a grouped tail ✓; separability — bin position and height separable ✓; popout — the short bulk dominates by height ✓; grouping — the long tail reads as one sparse region ✓.

### Alternatives

| # | Design | Mark | Channel of the top attribute | Other channels | Shows well | Shows badly |
|---|---|---|---|---|---|---|
| A | Lengths | histogram bars | spell `length` on the x axis, count on aligned height | dark = short (1–3 days) | the share of short spells; the typical case | hides *when* in the year spells fall |
| B | Timeline | one rect per spell | start day-of-year (horizontal position) | width = length; lightness = length group; shaded Apr–Aug | *when* long spells happen (winter) | short spells become slivers |
| C | Wet days | heatmap cells (month × year) | month and year as two position axes | sequential blue = wet days | wet days by month and year (plan fallbacks) | colour is less precise; counts days, not spells |

**Real-value sample** (the complete spell-length distribution, 204 spells, from `data.csv`):

| Length (days) | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 12 | 13 | 14 | 18 | 19 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Spells | 70 | 52 | 27 | 17 | 14 | 7 | 3 | 2 | 1 | 4 | 2 | 1 | 2 | 1 | 1 |

### Decision

**Chosen: A (Lengths).** The task is to summarize one distribution and read the typical case against the tail; a histogram on aligned length is the most accurate way to compare the bin counts, and it makes "73 % of spells last three days or less" obvious. The timeline (B) answers *when* and the heatmap (C) answers *which months*, both secondary to the main "how long" summary.

**Weakness:** a histogram hides *when* the long spells fall (all but one start October–March) — B covers that — and the day-by-day postpone call (T4). The prototype keeps B and C as designs 2 and 3 and adds a continuation-rate "Tomorrow" view and an intensity view as 4 and 5.

## Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | T1 | Sort months by value or keep calendar order? | Keep calendar order. | The shape of the year is preserved; the season reads as a block. |
| D2 | T2 | Bin width for the histogram? | One bin per day up to ~8, then a grouped 7+ tail. | The short bulk stays legible and the tail doesn't clip. |
| D3 | both | One colour system across tasks? | Yes, `outcome` hues and the blue length ramp from `docs/colors.md`; month on x in calendar order per `docs/shared-encoding.md`. | A category looks the same in every design and in the app. |

## Open questions

| # | About | Question | Best guess used |
|---|---|---|---|
| O1 | T1 | Is the dashed "rideable" line at 20 good days right, or should it be weekends only? | 20 good days ≈ a reliable month. |
| O2 | T1/T3 | Overlay the four years on each month, or small-multiple them? | Decided in `viz-idiom` (facet). Sketch draws the task's main compare; arrangement settled there. |

**Deferred:** interaction (tooltips, filtering, linked views, drill-down) — to `viz-idiom` and `viz-integrate`.

## Changes

| Date | What changed | Why (evidence) |
|---|---|---|
| 2026-12-17 | Regenerated from zero on the current skills; samples re-pulled from `data.csv` (identical). Cross-view agreements now point to the new `docs/shared-encoding.md` (D3). | user asked to rerun the whole workflow with the new skills |
