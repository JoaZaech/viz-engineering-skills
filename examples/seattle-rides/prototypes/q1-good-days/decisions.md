# Prototype decisions: Q1: Which months give the most good riding days?

| | |
|---|---|
| **Date** | 2026-12-10 |
| **Status** | round 1. 5 designs built autonomously from the block docs; awaiting Dana's ratings. |

The five designs answer the primary task **T1** (compare the distribution of `good_days` across months and find the peak). Design 1 is the encoding doc's chosen design and the lead; designs 2–5 carry the "why a month fails" split and the year-to-year reliability task **T3** that the encoding and idiom docs keep beside T1.

## 1. Domain situation

| P# | Decision | Source |
|---|---|---|
| P1 | Persona is Dana, the volunteer organizer, setting the 2027 calendar one December evening; the five designs must be read at a glance, no stats background. | doc |
| P2 | The one question the prototype answers is Q1 "which months give the most good riding days?" — Dana's season-picking job, the spine of the calendar. | doc |
| P3 | Tone is neutral and quantitative: headlines state the season and the counts, they don't tell Dana what to do. | assumed |

## 2. Data abstraction

| P# | Decision | Source |
|---|---|---|
| P4 | Window is the full four years 2012–2015 (1,461 days), treated as one typical stretch with no trend; per-month figures are averaged over the four years (÷4). | doc |
| P5 | `outcome` per day = Wet if `precipitation` > 0, else Too cold if `temp_max` < 15 °C, else Too hot if `temp_max` > 30 °C, else Good. Derived once at the top of the page, shared by every design. | doc |
| P6 | A "good day" ignores the `weather` text label (not trusted) and wind; it is purely the rain + temperature rule above. | doc |
| P7 | Key numbers the designs show: good days/month ÷4 Jan–Dec = 0.5, 1.25, 5, 10.5, 21.25, 18.75, 22.5, 21.5, 20.25, 11, 0.5, 0; season May–Sep ≈ 104 good days vs 29 for Oct–Apr; best month July 22.5; per-year spread widest in Sep (15–26) and Oct (6–16). | data |

## 3. Task abstraction

| P# | Decision | Source |
|---|---|---|
| P8 | Main task **T1**: {compare, the distribution of `good_days` across the twelve months and its peak}. The five designs are judged against this. | doc |
| P9 | Secondary task **T3** (reliability): {compare + identify, the per-year `good_days` spread within each month}. Carried by designs 4 and 5 beside T1, per the idiom doc. | doc |
| P10 | Secondary task **T5** (wet months for backups) is the mirror of T1 on the same per-month view; the outcome split in design 2 covers it, so no separate design. | doc |

## 4. Encoding

| # | Design | Marks | Strongest channel | Other channels | Best for | Trade-off | Principles |
|---|---|---|---|---|---|---|---|
| 1 | Months | bars, one per month | `good_days` on aligned length (bar height) | x = month (calendar order); dashed rule at 20 | Ranking the months and reading the May–Sep season in one glance (T1, the chosen design). | Says which months are good, not why the others fail, nor whether a month is steady. | Effectiveness: magnitude on aligned length, the most accurate channel; Pop-out: the dashed rule makes the season jump; Gestalt proximity: summer months read as one block. |
| 2 | Why not | normalized stacked bars | share of each `outcome` on length (bottom-aligned) | hue = `outcome` (4 categories) | Showing why each month fails — rain in winter, heat only in July (T5). | Only the bottom layer sits on a common baseline; equal-height bars hide the day counts. | Weber: only the bottom stack layer is aligned; Expressiveness: hue for the categorical `outcome`; Effectiveness: share on position. |
| 3 | Calendar | one rect per day (day-of-year × year) | day position (horizontal) | hue = `outcome`; year on rows | Seeing the good season as a solid block and checking it repeats every year (texture, T3). | Counting good days by eye is hard; it shows pattern, not precise magnitude. | Gestalt similarity + continuity: runs of one hue read as a season; Expressiveness: identity hue per outcome. |
| 4 | Years | four lines (one per year) | `good_days` per month on aligned position | x = month; lightness ramp = year | Seeing that summer holds every year while Sep/Oct swing (T3, reliability). | Four overlaid lines can tangle in the shoulder months; year is a weak lightness code. | Effectiveness: magnitude on position; Expressiveness: year carried by an ordered lightness ramp, outcome hues kept free; Gestalt connection: each year a connected line. |
| 5 | Spread | min–max range bars + mean dot per month | the 4-year range on aligned length | x = month (calendar order); green mean dot | Ranking months by steadiness — a short bar is dependable, a long one a gamble (T3). | Shows the range, not the shape within it (one lucky year looks like a steady high). | Effectiveness: range on a common scale; Pop-out: Sep/Oct's long bars stand out; Gestalt proximity: dot + bar read as one month. |

Decisions across designs:

| P# | Decision | Source |
|---|---|---|
| P11 | Months stay in calendar order in every design (never sorted by value), so the shape of the year is preserved. | doc |
| P12 | Colours come only from `docs/colors.md`: `outcome` swatch (Good `#3f9a5b`, Wet `#3b6ea5`, Too cold `#8aa7bd`, Too hot `#e08a2e`); the Months bars take the single Good green; the Years lines use a neutral lightness ramp, not outcome hues. | doc |
| P13 | The "rideable month" reference is a dashed rule at 20 good days in design 1. | doc |
| P14 | Every scale domain is computed from the data (`d3.max` / `d3.min`), never a hard-coded limit. | assumed |

## 5. Build

| P# | Decision | Source |
|---|---|---|
| P15 | One self-contained HTML, D3 v7.9.0 pinned, IBM Plex Sans; RAW inlined (1,461 rows), metrics derived once and reused by every `draw(el, small)`. | assumed |
| P16 | Layout: fixed header with the question, one title per design, floating pill nav (keys 1–5, 0 for All, `#n` deep-links), an "All" grid of cards; `?thumb` mode for compare.html. | assumed |
| P17 | Tooltips on every mark; light gridlines, no chart borders; axis labels and annotations dropped in the small grid cards to avoid clipping. | assumed |

## 6. Open

- [ ] P3 Keep the headlines neutral (state the season/counts), rather than recommending months to Dana?
- [ ] P13 Is the "rideable month" line right at 20 good days, or should it count weekends only?
- [ ] Design 4 vs 5 for reliability (T3): overlaid year lines, or the min–max range — which does Dana read faster?
- [ ] Is the day-level calendar (design 3) worth its imprecision, or is it only decoration next to the bars?

## 7. Feedback

| Round | Design | Closeness | Status | Issues |
|---|---|---|---|---|

## 8. Outcome

_Pending Dana's ratings._
