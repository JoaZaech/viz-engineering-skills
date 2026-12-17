# Shared encoding contract: <project>

The cross-view agreements every view honours, so the separate question views cohere and can later be linked. Decided before per-task encoding. Colour is **not** here — it lives once in `docs/colors.md`, and this file points to it. Source is **doc**, **assumed** or **user**, as elsewhere.

| | |
|---|---|
| **Date** | <date> |
| **Status** | <draft / confirmed by user> |

## Shared attributes

Every attribute used by more than one question, with its one agreed encoding. Deviations are View overrides with a reason.

| Attribute | Type | Questions | Channel | Axis / orientation | Scale domain | Source |
|---|---|---|---|---|---|---|
| <time> | ordinal / quantitative | Q1, Q2 | position x | left→right, oldest→newest | shared, or "per view" with why | assumed |

Colour for any shared categorical, ordinal or quantitative attribute: see `docs/colors.md`.

## Linkable dimensions

The attributes a selection, brush or filter travels on when the views are linked (the link round of `viz-prototype`, then `viz-integrate`). Every design that shows one of these makes it selectable.

| Dimension | Role | Carries from → to | Source |
|---|---|---|---|
| <time> | shared selection / brush | overview → detail | assumed |

## View overrides

A view that deliberately departs from a shared agreement, so the next agent doesn't "fix" it.

| View | Agreement | What differs | Why |
|---|---|---|---|

## Open questions

| # | About | Question | Best guess used |
|---|---|---|---|

## Changes

| Date | What changed | Why (evidence) |
|---|---|---|
