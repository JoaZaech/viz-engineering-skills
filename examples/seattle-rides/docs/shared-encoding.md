# Shared encoding contract: Weekend rides in Seattle

The cross-view agreements every view honours, so the separate question views cohere and can later be linked. Decided before per-task encoding, for the three primary questions: **Q1** (months ranked on the share of good weekend days, task T1), **Q3** (days of rain still to come on a cancelled day, then "over by tomorrow" against "next week good", T3) and **Q5** (Sunday good after a rained-out Saturday, by season, T5). Colour is **not** here: it lives once in `docs/colors.md`. Source is **doc**, **assumed** or **user**.

| | |
|---|---|
| **Status** | draft: 3 open questions, see docs/questions-for-user.md. Written in an unattended run; every agreement below is **assumed**. |

## Shared attributes

Every attribute that appears in more than one of the three views, with its one agreed encoding. "Value axis" means the axis that carries the measured quantity; "key axis" the one that separates the categories.

| Attribute | Type | Questions | Channel | Axis / orientation | Scale domain | Source |
|---|---|---|---|---|---|---|
| `month` | ordinal, cyclic | Q1 (and Q2, Q4, Q6 later) | position on a band scale: one column (or one table row) per month, three-letter names | key axis horizontal, left → right: **Dec, Jan, Feb, Mar, … Nov** (the cycle rotated to start in December, so each season is three neighbouring months and the winter block is not cut at the year end); never re-sorted by value in the default view (a ranked order is an idiom the planner switches to) | all 12 levels always drawn, even with n = 0 | assumed |
| `season` | ordinal, cyclic | Q5 (and Q4, Q6 later), shown as a bracket under the months in Q1 | position on a band scale, labels exactly as the data card writes them | same direction and same rotation: **Dec–Feb, Mar–May, Jun–Aug, Sep–Nov**; in a month view, a bracket under its three months | 4 levels always drawn | assumed |
| share (`good_share`, `sun_good_share`, a share of cancelled days) | quantitative | Q1, Q3 (the two shares), Q5 | **length from a zero baseline** for bars (position on the same scale for dots); value axis vertical, up = more; percent labels printed on the marks | **0 % to 100 % in every view**, never cut or rescaled to the data (so 50 % has the same height on every screen); one scale per panel, never two independent y axes in one panel | 0–1 | assumed |
| outcome (`is_good_day`, `is_rained_out`, `next_week_good`, `sun_good`) | categorical | Q1, Q3, Q5 | colour hue only (Good, Rained out, Neutral) | n/a | see `docs/colors.md` | assumed |
| `n_items` (the days, weekends or cases behind an aggregate) | quantitative | Q1, Q3, Q5 | **printed text**, never hue or size: `n 35` under a month, `k of n` under or beside a share (for example `2 of 23`); an aggregate with fewer than 10 items also gets the thin-evidence flag (hatched fill, dashed outline) | text sits directly under or beside its mark | n/a | assumed |
| `wet_days_left` | quantitative (integer) | Q3 (and Q4 later) | position along an ordered key axis, 1 to 6 then **7+**, left → right; the count of cancelled days is the bar length | the value axis is the count, from 0 | counts from 0 to a round number above the largest bar | assumed |
| `year` | ordinal | Q1 (and Q2, Q6 later) | position inside the key band: four slots, left → right = 2012 → 2015; never hue | follows the key axis direction | 4 levels | assumed |

Colour for any shared categorical, ordinal or quantitative attribute: see `docs/colors.md`.

## Linkable dimensions

The attributes a selection, brush or filter travels on when the views are linked. Every design that shows one of these makes it selectable.

| Dimension | Role | Carries from → to | Source |
|---|---|---|---|
| `season` (with `month` nested in it) | shared selection | a season in T5 or a month group in T1 → the same months in T1, the same season's column in T5, the rained-out weekend days of that season in T3 | assumed |
| rained-out weekend day (Saturday rows) | shared filter | the 61 rained-out Saturdays (T5) are 61 of the 137 cancelled days (T3): choosing "Saturday" in T3 shows the days T5 counts | assumed |

## View overrides

| View | Agreement | What differs | Why |
|---|---|---|---|
| none yet | | | The three chosen designs follow every agreement. The unchosen alternatives that use rows (T1 B, T5 C) turn the key axis vertical; they are sketches only and would be recorded here if chosen. |

## Open questions

| # | About | Question | Best guess used |
|---|---|---|---|
| O1 | `month`, `season` | Should the month axis start in December (winter as one block) or in January like a calendar? | December: it keeps the three worst months together and makes the seasons three neighbouring months, so one axis order serves months and seasons. The cost is that the first column is not January. |
| O2 | `n_items` | Is "fewer than 10 items" the right line for thin evidence, and is printed text enough elsewhere? | Yes: the smallest group the tasks read is 6 (Jun–Aug rained-out Saturdays); every month in T1 has 32 or more weekend days, so only T5 shows the flag. |
| O3 | linkable dimensions | Is season (with its months) the dimension you would select on, and are rained-out Saturdays the filter that joins T3 and T5? | Yes: the rain-out rule and the calendar are both read by season, and the Saturday rule is the first branch of the rule. |
