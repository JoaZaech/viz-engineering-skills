# Shared encoding contract: Seattle weekend rides

The cross-view agreements every view honours, so the separate question views cohere and can later be linked. Decided before per-task encoding. Colour is **not** here: it lives once in `docs/colors.md`.

| | |
|---|---|
| **Status** | draft (run unattended; every row is assumed) |

## Shared attributes

| Attribute | Type | Questions | Channel | Axis / orientation | Scale domain | Source |
|---|---|---|---|---|---|---|
| `month` | ordinal, cyclic | Q1 (the x region), Q4 (the selection that filters) | spatial region in calendar order | left → right, Jan → Dec | 12 levels | assumed |
| `season` | categorical | Q1 (a bracket under the axis), Q4 (the two series) | hue from `docs/colors.md` | Apr–Oct riding first, Nov–Mar off second | 2 levels | assumed |
| share of days (percent) | quantitative | Q1 (good days of a month), Q4 (rained-out days of a season) | position and length on a common baseline | 0 at the baseline, growing upward (columns) or rightward (bars) | per view: Q1 0–100 %, Q4 0–60 % | assumed |

Why the share domain is per view: the two shares have different bases (days of the month; rained-out days of a season), so one shared 0–100 % would crush Q4 (largest value 52 %) and suggest the two are comparable.

Colour for any shared categorical, ordinal or quantitative attribute: see `docs/colors.md`.

## Linkable dimensions

| Dimension | Role | Carries from → to | Source |
|---|---|---|---|
| `month` | shared selection (click a month) | the Q1 months view → the Q4 wait view: the selected month's own rained-out days are overlaid on the season bars, with its n | assumed |
| `season` | linked highlighting | Q4 season series ↔ the Q1 riding-season bracket (the same two hues) | assumed |

Every design that shows `month` makes it selectable.

## View overrides

| View | Agreement | What differs | Why |
|---|---|---|---|
| Q1 ranked bars (design B), months axis vertical | `month` left → right | rows top → bottom in value order, not calendar order | the design's point is the rank; the sorted order is the re-sort idiom's other state |

## Open questions

| # | About | Question | Best guess used |
|---|---|---|---|
| O1 | `month` → Q4 | When one month is selected, an n of 7 (July) to 72 (December) rained-out days stands behind the overlay; is that enough to show? | show it with its n printed |
