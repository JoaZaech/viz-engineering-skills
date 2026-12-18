# Interaction idioms: Seattle weekend rides

Terms are defined in [handling-complexity.md](../../../skills/viz-encoding/references/handling-complexity.md). Tasks come from `docs/task-abstraction.md`; the static design each idiom is added to comes from `docs/encoding.md`. `viz-integrate` builds what this doc decides.

| | |
|---|---|
| **Status** | draft (run unattended; every row is assumed) |
| **Scope** | Interaction and multiple-view idioms only. The static encoding is in docs/encoding.md; the build is in viz-integrate. |

## T1: compare the 12 months by share of good days and identify the extremes (with the four-year spread)

**Static design (from docs/encoding.md):** A, columns in calendar order with a dot per year · **its weakness:** the order among the middle months (Apr = Oct 57 %) is hard to read in calendar order.

**Idioms needed:** select, re-sort. 12 months and 4 years fit one view at once, so no filtering and no drill-down: the still image already shows every value.

| Family | Idiom | Decision | Why the task needs it |
|---|---|---|---|
| **Manipulate** | change | re-sort: a toggle between calendar order (default) and ranked by share | covers the weakness: the planner reads the extremes in calendar order, then asks "which month is third?" |
| **Manipulate** | select | click a month to select it; the selection drives the T4 view | the dimension the contract links on; the planner goes from "March is 43 %" to "and how long does rain last in March?" |
| **Manipulate** | navigate | not needed | 12 columns, no zoom |
| **Facet** | superimpose or juxtapose | one view; the 4 years superimposed as dots | 4 groups share the scale and the x position |
| **Facet** | coordinate | shared selection: month → T4; hovering a column prints its four years | one dimension (`month`) carries the link |
| **Reduce** | filter | not needed | 12 levels fit |
| **Reduce** | aggregate on demand | fixed (pooled over years, per month) | no finer grain is asked for |
| **Reduce** | embed focus+context | not needed | no navigation that loses the place |
| **Navigate** | slice / cut / project | not needed (not spatial) | — |

Hover (details on demand): a column's tooltip gives the days counted (e.g. "March: 53 of 124 days") and the four yearly shares.

## T4: summarize the distribution of days_until_dry over the rained-out days, by season

**Static design (from docs/encoding.md):** A, grouped columns · **its weakness:** the size of the gap between the seasons is two bars to subtract by eye.

**Idioms needed:** select (receives T1's month). The printed percentages cover the gap, and 10 columns need no filter.

| Family | Idiom | Decision | Why the task needs it |
|---|---|---|---|
| **Manipulate** | change | not needed | the order (1 → 5+ days) is the key's own |
| **Manipulate** | select | hover a column for its count ("52 % = 103 of 197 days") | the persona can state the n behind a percentage |
| **Manipulate** | navigate | not needed | — |
| **Facet** | superimpose or juxtapose | one view: the two seasons side by side inside each bin | 2 groups, shared scale, compared at the same bin |
| **Facet** | coordinate | receives T1's selected month: that month's own distribution is overlaid as a tick per bin, with its n | the month the planner picked in T1 against the season context; the link on `month` |
| **Reduce** | filter | not needed | 506 days are already aggregated into 10 values |
| **Reduce** | aggregate on demand | fixed at 5 bins (1, 2, 3, 4, 5+) | the tail beyond 5 is one answer: "wait a weekend or cancel" |
| **Reduce** | embed focus+context | the selected month (focus) is overlaid on the season bars (context) | the same overlay as the coordination row |
| **Navigate** | slice / cut / project | not needed | — |

## Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| — | — | none: the run was unattended | — | — |

## Open questions

| # | About | Question | Best guess used |
|---|---|---|---|
| O1 | T4 | Should the wet threshold (1 mm) be changeable by the user, since 33 % to 48 % of rained-out days have a dry tomorrow across 0.1–2.5 mm? | no: a fixed definition the committee agrees once; it is a domain decision (domain O3), not an interaction |
| O2 | T1 | Is a re-sort toggle enough, or does the planner want the ranked bars as the default? | toggle, calendar order default |
