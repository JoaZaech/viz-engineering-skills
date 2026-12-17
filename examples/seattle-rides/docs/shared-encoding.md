# Shared encoding contract: 2027 ride calendar for Seattle Weekend Riders

The cross-view agreements every view honours, so the two question views (Q1 good days per month, Q2 wet-spell length) cohere and can later be linked. Decided before per-task encoding. Colour is **not** here — it lives once in `docs/colors.md`, and this file points to it. Source is **doc**, **assumed** or **user**, as elsewhere.

| | |
|---|---|
| **Date** | 2026-12-17 |
| **Status** | confirmed by user (autonomous rerun) |

This project has two questions whose views will sit together in one app (the Ride Planner). The two primary charts do **not** share a position axis — Q1's x is `month`, Q2's x is spell `length` — so the contract is mostly colour (one source) plus the one dimension a selection travels on: `month`.

## Shared attributes

Every attribute used by more than one question, with its one agreed encoding. Deviations are View overrides with a reason.

| Attribute | Type | Questions | Channel | Axis / orientation | Scale domain | Source |
|---|---|---|---|---|---|---|
| `month` | ordinal (cyclic) | Q1 (primary x), Q2 (timeline/heatmap secondary views) | position x, calendar order Jan→Dec | left→right, Jan→Dec; never sorted by value | fixed 12-month domain, Jan…Dec | doc (encoding D1) |
| `outcome` | categorical | Q1 (why-a-month-fails split), Q2 (wet vs dry days) | hue (identity) | — | 4 levels | doc → `docs/colors.md` |
| `year` | ordinal | Q1/Q3 (per-year spread), Q2 (heatmap rows) | position / small-multiple facet | 2012→2015, oldest→newest | 4-year domain | assumed |

Colour for any shared categorical, ordinal or quantitative attribute: see `docs/colors.md` (`outcome` hues, the blue `length` ramp, the fixed roles). No view picks a colour on the page.

## Linkable dimensions

The attributes a selection, brush or filter travels on when the views are linked (the link round of `viz-prototype`, then `viz-integrate`). Every design that shows one of these makes it selectable.

| Dimension | Role | Carries from → to | Source |
|---|---|---|---|
| `month` | shared selection (click a month) | Q1 months bar → Q2 wet/good detail for that month; the app's spine | assumed |
| `outcome` | linked highlighting | hovering an outcome lights up that day type across any view that colours by it | assumed |

`length` and spell start are **not** linkable across questions — they are internal to Q2 (brush length → highlight on the timeline), not shared with Q1.

## View overrides

A view that deliberately departs from a shared agreement, so the next agent doesn't "fix" it.

| View | Agreement | What differs | Why |
|---|---|---|---|
| Q1 design 1 (Months bars) | `outcome` on hue | uses no hue; one neutral green (the `Good` hue) | one series (good-day count); position carries it, and the bars *are* good days (see colors.md override) |
| Q2 histogram (length) | `month` on x | x is spell `length`, not month | the summarize task is over length; month appears only in Q2's secondary timeline/heatmap |

## Open questions

| # | About | Question | Best guess used |
|---|---|---|---|
| O1 | link | When the app links Q1 and Q2, does selecting a month filter Q2's spells to those starting that month, or just highlight them? | Highlight in v1 (filtering a single month leaves too few spells to read a distribution); settle in the link round / `viz-integrate`. |

## Changes

| Date | What changed | Why (evidence) |
|---|---|---|
| 2026-12-17 | First version. The prior run predated the shared-encoding contract step; the current skills require it for a multi-question project, so it is written this run from the two questions' encodings. | user asked to rerun the whole workflow with the new skills |
