# Shared encoding contract: Seattle Weekend Riders

The cross-view agreements every view honours, so the separate question views cohere and can later be linked. Decided before per-task encoding. Colour is **not** here — it lives once in `docs/colors.md`, and this file points to it. Source is **doc**, **assumed** or **user**, as elsewhere.

| | |
|---|---|
| **Date** | 2026-12-17 |
| **Status** | draft |

## Shared attributes

| Attribute | Type | Questions | Channel | Axis / orientation | Scale domain | Source |
|---|---|---|---|---|---|---|
| `month` | ordinal, cyclic | Q1, Q2 | position on x (horizontal), one band per month | left → right, Jan → Dec; labels `Jan`…`Dec`; no wrap (the ride season Apr–Sep sits in the middle, so the wrap at Dec/Jan never splits it) | all 12 months, always, in calendar order, never sorted by value | assumed |
| `year` | ordinal | Q1 (spread), Q2 (timeline designs) | position within a month (dots) or rows; never hue | 2012 → 2015, oldest first (top or left) | 2012–2015 | assumed |
| `good_days` | quantitative | Q1 | position on y (or length) from zero | up = more | 0 – 31 (a month's maximum days), shared by every good-day view | assumed |
| `spell_length` | quantitative | Q2 | position on y or length; binned into four classes for colour | up / right = longer | 1 – max of the data (19 days) | assumed |
| day class (`good`, `wet`) | categorical | Q1, Q2 | hue | — | the three classes | see `docs/colors.md` |

Colour for any shared categorical, ordinal or quantitative attribute: see `docs/colors.md`.

## Linkable dimensions

| Dimension | Role | Carries from → to | Source |
|---|---|---|---|
| `month` | shared selection (click a month band) | Q1 months → Q2's spells of that month, and back | assumed |
| `year` | filter (optional) | either view → both | assumed |

## View overrides

| View | Agreement | What differs | Why |
|---|---|---|---|
| — | — | — | — |

## Open questions

| # | About | Question | Best guess used |
|---|---|---|---|
| O1 | `month` | Should months be ordered from the ride season's start (Apr → Mar) rather than Jan → Dec? | Jan → Dec: the calendar Priya plans on |

## Changes

| Date | What changed | Why (evidence) |
|---|---|---|
| 2026-12-17 | First version, autonomous run (viz-auto) | — |
