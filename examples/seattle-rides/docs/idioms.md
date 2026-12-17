# Interaction idioms: 2027 ride calendar for Seattle Weekend Riders

Terms are defined in the `viz-idiom` skill's [handling-complexity.md](../../../skills/viz-idiom/references/handling-complexity.md). Tasks come from `docs/task-abstraction.md`; the static design each idiom is added to comes from `docs/encoding.md`; the linkable dimension comes from `docs/shared-encoding.md`. `viz-integrate` builds what this doc decides.

| | |
|---|---|
| **Date** | 2026-12-17 |
| **Status** | confirmed by user (autonomous rerun): 1 open question |
| **Scope** | Interaction and multiple-view idioms only. The static encoding is in docs/encoding.md; the build is in viz-integrate. |

> Decided for the two primary tasks (T1, T2). The static charts already answer the core of each task; the idioms here cover only each design's named weakness and the secondary tasks the prototypes carry as extra designs.

## T1: compare the distribution of `good_days` across the twelve months, and identify the peak months

**Static design (from docs/encoding.md):** design A — one bar per month in calendar order, dashed "rideable" rule at 20 good days · **its weakness:** it shows *which* months are good, not *why* the others fail (needs the outcome split, design B), and not whether a month is steady year to year (T3).

**Idioms needed:** select → linked detail. The 12-bar headline answers the compare-and-find-the-peak task on its own — no idiom needed to read the season. Interaction only serves the weakness (why a month fails) and the secondary reliability task T3.

| Family | Idiom | Decision | Why the task needs it |
|---|---|---|---|
| **Manipulate** | change | not needed | Calendar order is fixed (encoding D1: re-sorting by value would destroy the seasonal shape the task reads). No log/linear switch — one linear count. |
| **Manipulate** | select | select a month | Clicking/hovering a month drives the detail view below: its `outcome` split (why it fails, design B) and its four per-year values (T3, reliability). Covers the static weakness without a second headline chart. On the `month` linkable dimension (shared-encoding). |
| **Manipulate** | navigate | not needed | 12 months fit at full size; nothing to zoom or pan. |
| **Facet** | superimpose or juxtapose | one headline view + linked detail | The headline stays a single bar chart. The outcome split (B) and the per-year spread (C/T3) are the *detail*, shown on select, not crammed into the bars. |
| **Facet** | coordinate | overview + detail (shared selection) | Select a month in the bar chart → the detail panel shows that month's outcome breakdown and its per-year dots. Same-data, same-ish encoding on a subset = overview+detail per the coordination matrix. |
| **Reduce** | filter | not needed for the headline | All 12 months always shown; filtering would hide the shape of the year. |
| **Reduce** | aggregate on demand | fixed | The bar is already the mean good-days-per-month aggregate (encoding step 2). Month is the natural grain; the per-year detail is reached by select, not a granularity switch. |
| **Reduce** | embed focus+context | not needed | 12 bars need no overview strip. |
| **Navigate** | slice / cut / project | not needed | Data is tabular time-and-category, not spatial (data-abstraction). |

## T2: summarize the distribution of wet-spell `length`, separating the short bulk from the long tail

**Static design (from docs/encoding.md):** design A — histogram of spell length (one bin per day up to ~8, then a grouped tail), bracket over the 1–3-day bins · **its weakness:** it hides *when* in the year the long spells fall (all but one start Oct–Mar; design B's timeline covers that).

**Idioms needed:** select/brush → linked views (multiform). The histogram answers "how long do spells typically last" on its own ("73 % last ≤3 days" is obvious). Interaction links it to the two secondary views the prototypes carry as extra designs: the timeline (*when*, T2 weakness) and the continuation-rate "Tomorrow" view (T4).

| Family | Idiom | Decision | Why the task needs it |
|---|---|---|---|
| **Manipulate** | change | not needed | Bins are fixed (encoding D2). One linear count scale. |
| **Manipulate** | select | brush a length range | Brushing length bins in the histogram highlights those spells in the timeline (B) — connects "how long" to "when in the year". |
| **Manipulate** | navigate | not needed | ~8 bins plus a grouped tail fit at full size. |
| **Facet** | superimpose or juxtapose | separate linked views (juxtapose) | The histogram (how long), the timeline (when), and the Tomorrow continuation-rate view (T4) are different encodings of the same spells — juxtaposed, not overlaid. The histogram itself is a single distribution, so there is no multi-series overlay-vs-small-multiples choice *within* it. |
| **Facet** | coordinate | multiform, shared selection | Same spell data, different encodings = multiform. Brushing a length range in the histogram lights up the same spells in the timeline (linked highlighting). |
| **Reduce** | filter | optional: by season | The timeline (B) shades Apr–Aug; letting the user filter to a season is a nice-to-have, not required for the summarize task. Mark **O1**. |
| **Reduce** | aggregate on demand | fixed | Bins are the aggregate; no granularity switch (day-level spell length is the natural grain). |
| **Reduce** | embed focus+context | not needed | The grouped 7+ tail keeps the long spells visible without a separate overview. |
| **Navigate** | slice / cut / project | not needed | Tabular data, not spatial. |

## Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | T1 | Carry "why a month fails" (B) and reliability (T3) as idioms or separate headlines? | Idioms: select a month → linked detail panel. | One bar-chart headline; B and C/T3 become the detail view, matching how the prototype keeps them as designs 2–3. |
| D2 | T2 | Carry "when" (B) and "tomorrow" (T4) as idioms or separate headlines? | Multiform linked views brushed from the histogram. | Histogram stays the headline; B and the Tomorrow view link to it, matching prototype designs 2 and 4. |
| D3 | both | Does either primary task need its headline chart to be interactive to be read? | No. | Both static charts answer their core task; idioms only extend to the weaknesses and secondary tasks. |

## Open questions

| # | About | Question | Best guess used |
|---|---|---|---|
| O1 | T2 | Should the user be able to filter the timeline to a season (Apr–Aug vs winter)? | Not in v1 — the shaded band already shows the seasonality; add a filter only if users ask to isolate a season. |

## Changes

| Date | What changed | Why (evidence) |
|---|---|---|
| 2026-12-17 | Decided as part of the full-pipeline rerun (block 3, interaction half), reading the regenerated `docs/encoding.md` and `docs/shared-encoding.md`. | user asked to rerun the whole workflow with the new skills |
