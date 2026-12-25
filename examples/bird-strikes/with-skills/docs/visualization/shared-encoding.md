# Shared encoding contract: Wildlife strikes at 50 airports

The few reading rules that hold across [Q1](encoding/q1.md) (which animals cause damage) and [Q2](encoding/q2.md) (when and in which phase of flight strikes happen at an airport). Each question's chart, composition, idioms and layout are its own.

| | |
|---|---|
| **Status** | draft: 4 assumptions, the O rows below. Written unattended, not confirmed |

## Shared attributes

`strikes` is the only attribute both questions show.

| Attribute | Name on the page | Type | Questions | When on an axis | Direction | Unit and scale | Source |
|---|---|---|---|---|---|---|---|
| `strikes` | `Strikes` | quantitative | Q1, Q2 | length from a zero baseline | left→right or bottom→top | strikes, whole numbers with a thousands separator (`3,572`); counts every report, the 24 exact copies included. No common domain: Q1 pools all airports, Q2 shows one | assumed (O1, O2) |

Two related forms are derived from `strikes` and read by one question each: `damaging_strikes` (Q1, the same unit and format) and `strikes_per_year` (Q2, `strikes per year`, one decimal). `damaging_share` (Q1) and `phase_share` (Q2) are different shares with different bases, so each keeps its own name; both are written in whole percent.

Colours: see [colors.md](colors.md).

The builders write this table, the shared control and the colours once into `prototypes/shared.ts`, which every page imports.

## Shared controls

| Control | Options | Default | Source |
|---|---|---|---|
| Show | the 50 airports by name, each with its strike count, in a dropdown with type-to-find | the airport with the most strikes in the loaded rows | assumed (O3) |

Q2 uses it. Q1 pools all airports by default; in the app the same picker offers `All 50 airports` there, shows it until an airport is picked, and then narrows the list. No question needs Period or Interval.

## Linkable dimensions

The app builds the airport link ([application.md](application.md) A6); the animal link is not built.

| Dimension | Role when linked | Carries from → to | Source |
|---|---|---|---|
| `airport` | filter | Q2 → Q1: the damaging animals at the chosen airport. Counts are small: at 28 airports no named animal has 3 or more damaging strikes, at 6 none has any | assumed (O4) |
| `animal` | shared selection | Q1 → Q2: the months and phases of one animal's strikes. Needs a chosen airport, so counts are smaller still | assumed (O4) |

`month`, `year` and `phase` appear only in Q2.

## View overrides

| View | Rule | What differs | Why |
|---|---|---|---|
| Q1 `All strikes` column | name `Strikes`; length on an axis | headed `All strikes`; a number in a text column, no axis | it stands beside `Damaging strikes`; it is looked up as the base of the share, and a second bar would invite comparison with the damaging bar |
| Q2 year-by-month table | length from zero | lightness of the cell, with the number printed | month and year take both positions |
| Q2 phase bars | axis in strikes | the axis is the share of the airport's strikes in %, the count printed at the bar | a selected month is compared with the whole year on one scale; within one airport and one set of bars, length orders phases the same way as the count |

## Assumptions

| # | About | Question | Best guess used |
|---|---|---|---|
| O1 | `strikes` | One word for the count on both pages? | `Strikes`; `All strikes` only where `Damaging strikes` stands beside it |
| O2 | number format | How are counts, averages and shares written? | Whole counts with a thousands separator, per-year averages with one decimal, shares in whole percent |
| O3 | airport picker | Which airport opens first, and how is it picked? | The one with the most strikes (Dallas/Fort Worth, 908, in this file), from a dropdown by name |
| O4 | linking | Should a choice on one page carry to the other? | The airport does, in the app. `animal` is a candidate only; a month or phase selected in Q2 does not narrow Q1 |

## Related

Each question's combination in [encoding/](encoding/); colour in [colors.md](colors.md).
