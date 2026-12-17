# Interaction idioms: Seattle Weekend Riders — season planning

Terms are defined in the `viz-idiom` skill's [handling-complexity.md](../../../skills/viz-idiom/references/handling-complexity.md). Tasks come from `docs/task-abstraction.md`; the static design each idiom is added to comes from `docs/encoding.md`. `viz-integrate` builds what this doc decides.

| | |
|---|---|
| **Date** | 2026-12-17 |
| **Status** | draft: 4 open questions, see docs/questions-for-user.md |
| **Scope** | Interaction and multiple-view idioms only. The static encoding is in docs/encoding.md; the build is in viz-integrate. |

## T1: compare + extremes (the top months) and their spread across years + `good_days` per `month`, over `year`

**Static design (from docs/encoding.md):** range dot plot — a point per month × year on a 0–31 good-day scale, a range line and a mean tick per month · **its weakness:** it does not say which year is which, so "was it one lucky year?" (Q3) can't be read off.

**Idioms needed:** two, both to cover the weakness and Q3; the month comparison itself needs none (12 months × 4 points fit in one still image). Derive first: no new attribute removes the need — the question is which *year* an outlier is, which is identity, not a value.

| Family | Idiom | Decision | Why the task needs it |
|---|---|---|---|
| **Manipulate** | select | hover or tap a year point → that year's four-digit label and count; click a year point → the same year is highlighted in every month (linked highlighting within the view), the others fade | Q3 asks whether one lucky year made a month look good: the planner must follow one year across months to see if it is consistently high |
| **Manipulate** | select (month) | click a month band → it becomes the selected month (shared selection, see Coordinate) | the planner picks the months to plan around, then asks how rain behaves in them (Q2) |
| **Manipulate** | change / navigate | not needed | 12 bands fit; no zoom or re-sort (sorting by value would break the shared month order) |
| **Facet** | superimpose or juxtapose | one view; the four years superimposed within each month band | 4 points per month share the scale and are compared at the same x — the superimpose rule; small multiples per year (4 panels) would put the comparison across panels |
| **Facet** | coordinate | shared selection on `month` with T2's view (multiform: different encodings, related data) | the story runs Q1 → Q2: picking a good month should show how long its wet spells last |
| **Reduce** | filter | not needed in this view; the selected month filters T2's view | — |
| **Reduce** | aggregate on demand | not needed | the month is the planning unit; weeks would leave 4 points of 0–7 days each |
| **Reduce** | embed focus+context | details on demand: the selected month opens its days — a strip of that month's days in each of the four years, coloured by day class | the count is abstract; seeing the actual days (are the good days spread out or in one dry fortnight?) is the next question after picking a month |
| **Navigate** | slice / cut / project | not needed (not spatial) | — |

**Idiom weakness:** linked highlighting of a year adds a second reading (follow a year) on top of the first (compare months); with a year selected, the fading makes the other three years' spread harder to judge, so the selection must clear on a second click or Escape.

## T2: summarize + distribution (share of spells over in 1 day, over 2, longer than 7) + `spell_length`, by `month` of `spell_start`

**Static design (from docs/encoding.md):** 100% stacked bars of spell-length classes per month, n printed · **its weakness:** the shares rest on 9–26 spells per month, so one spell moves a share by 4–11 points.

**Idioms needed:** two, both aimed at the weakness: a coarser aggregation on demand and the spells themselves on demand.

| Family | Idiom | Decision | Why the task needs it |
|---|---|---|---|
| **Manipulate** | select | click a month bar → shared selection (with T1); hover a segment → class, count and share | the planner asks about the months chosen in Q1 |
| **Manipulate** | change / navigate | not needed | — |
| **Facet** | superimpose or juxtapose | one view (stacked classes within a bar) | 4 ordinal classes, whose two ends are the decision; no series to overlay |
| **Facet** | coordinate | shared selection on `month` with T1 (multiform) | as T1 |
| **Reduce** | filter | not needed in this view | — |
| **Reduce** | aggregate on demand | granularity switch **Month · Season** (Winter Dec–Feb, Spring Mar–May, Summer Jun–Aug, Autumn Sep–Nov); counts are summed and shares recomputed as class count / season count, never a mean of monthly shares | 40–58 spells per season make the shares steadier than 9–26 per month; the planner can check whether a month's share is noise |
| **Reduce** | embed focus+context | details on demand: the selected month (or season) lists its spells — start date, length in days, total mm — longest first | the planner wants the real cases behind "7+ days" ("Dec 2012, 19 days") before trusting a share |
| **Navigate** | slice / cut / project | not needed (not spatial) | — |

**Idiom weakness:** the season switch changes the x-axis from 12 months to 4 seasons, so the shared month order with T1 breaks while it is on; the month selection must map to its season (and back) so the link survives.

## Decisions

No answers from the user yet (autonomous run): every judgement call is an open question below.

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| — | — | — | — | — |

## Open questions

| # | About | Question | Best guess used |
|---|---|---|---|
| O1 | T1 | Does Priya need to follow one year across months (linked year highlighting), or is the year on hover enough? | both: hover names it, click follows it |
| O2 | T1, T2 | Is month the selection that links the two views? | yes (shared-encoding linkable dimension) |
| O3 | T2 | Are seasons the right coarser grouping (Dec–Feb, Mar–May, Jun–Aug, Sep–Nov)? | yes |
| O4 | T1 | Should the selected month's days be shown (details on demand)? | yes, as a day strip per year |

## Changes

| Date | What changed | Why (evidence) |
|---|---|---|
| 2026-12-17 | First version, autonomous run (viz-auto) | — |
