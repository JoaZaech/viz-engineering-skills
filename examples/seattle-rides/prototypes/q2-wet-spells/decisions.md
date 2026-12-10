# Prototype decisions: Q2: When rain cancels a ride, how long does the wet spell last?

| | |
|---|---|
| **Date** | 2026-12-10 |
| **Status** | round 1. 5 designs built autonomously from the block docs; awaiting Dana's ratings. |

The five designs answer the primary task **T2** (summarize the distribution of wet-spell `length`, bulk vs tail) and the secondary same-day call **T4** (how likely the next day is still wet). Design 1 is the encoding doc's chosen design and the lead; designs 2–5 carry *when* spells fall, the per-month wet load, the tomorrow call, and rain intensity.

## 1. Domain situation

| P# | Decision | Source |
|---|---|---|
| P1 | Persona is Dana, deciding — when a ride is rained off — whether to postpone a day or two or cancel and plan indoors; and on the morning, whether to wait for tomorrow. | doc |
| P2 | The one question the prototype answers is Q2 "how long does the wet spell last?", with the morning follow-up Q4 as the secondary task. | doc |
| P3 | Tone is neutral and quantitative: headlines state the share and the odds, not a postpone-or-cancel instruction. | assumed |

## 2. Data abstraction

| P# | Decision | Source |
|---|---|---|
| P4 | A **wet spell** is a maximal run of consecutive days with `precipitation` > 0, walked in date order; its `length` is the run length in days. 204 spells over 2012–2015. | doc |
| P5 | Spell length distribution (count by length): 1→70, 2→52, 3→27, 4→17, 5→14, 6→7, 7→3, 8→2, 9→1, 10→4, 12→2, 13→1, 14→2, 18→1, 19→1; median 2, max 19, share ≤3 days = 73%. | data |
| P6 | **Continuation rate** at day k = (spells reaching day k+1) ÷ (spells reaching day k): day1→2 … day5→6 = 0.66, 0.61, 0.67, 0.69, 0.63; samples thin past day 5 and the rate gets noisy. | data |
| P7 | `rain_per_day` = total spell `precipitation` ÷ `length`; group medians rise with length (1 day ≈ 1.6 mm/day → 7+ days ≈ 9.2 mm/day), so long spells also rain harder. All 17 spells of ≥7 days start Sep–Mar; the longest spell starting Apr–Aug is 6 days. | data |

## 3. Task abstraction

| P# | Decision | Source |
|---|---|---|
| P8 | Main task **T2**: {summarize, the distribution of wet-spell `length`, separating the short bulk from the long tail}. The five designs are judged against this. | doc |
| P9 | Secondary task **T4** (morning call): {identify, the dependency of "next day wet" on how many days it has already rained}. Carried by design 4, per the idiom doc. | doc |
| P10 | The timeline (when) and wet-days heatmap (which months) answer the T2 weakness "a histogram hides when the long spells fall" and the backup-planning mirror; carried as designs 2 and 3. | doc |

## 4. Encoding

| # | Design | Marks | Strongest channel | Other channels | Best for | Trade-off | Principles |
|---|---|---|---|---|---|---|---|
| 1 | Lengths | histogram bars (1-day bins, grouped 7+ tail) | count of spells on aligned length | x = spell length; dark = short (≤3 days); bracket label | Reading the typical case against the tail — "3 in 4 spells last ≤3 days" (T2, the chosen design). | Hides when in the year the long spells fall, and the day-by-day postpone call. | Effectiveness: counts on aligned length; Pop-out: the short bulk dominates by height; Gestalt proximity: the grouped tail reads as one sparse region. |
| 2 | Timeline | one rect per spell | start day-of-year (horizontal position) | width = length; lightness = length group; shaded Apr–Aug band | Showing when spells fall — every long one lands Sep–Mar, none in the riding window (T2 weakness). | Short spells become thin slivers; overlap within a year is possible. | Expressiveness: time on position, length on an ordered lightness ramp; Gestalt enclosure: the Apr–Aug band frames the riding window; Pop-out: dark long bars against the band gap. |
| 3 | Wet days | heatmap cells (month × year) | month and year as two position axes | sequential blue = wet-day count; value label per cell | Reading the per-month wet load and planning backups (which months, which years). | Colour is less precise than length; it counts wet days, not spells. | Expressiveness: a sequential blue ramp for an amount; Effectiveness: two position axes for the month×year keys; Stevens: lightness for magnitude, with printed values as a backstop. |
| 4 | Tomorrow | line + dots, by day-in-spell | continuation rate on aligned position | x = days already wet; hollow dashed past day 5 (thin samples) | The morning call — after each wet day, ~2-in-3 chance of another (T4). | A derived rate on small samples past day 5; needs the caveat shown. | Effectiveness: probability on position; Expressiveness: uncertainty shown by de-emphasis (hollow/dashed) past day 5; Gestalt connection: the line reads as one trend. |
| 5 | Intensity | scatter (one dot per spell) + group-median line | `rain_per_day` on aligned position | x = spell length; hue = length group; dashed median trend | Showing that long spells rain harder per day, not just longer. | Discrete lengths need jitter; dots overplot at short lengths. | Effectiveness: both magnitudes on position; Expressiveness: length group by hue; Gestalt continuity: the median line carries the rising trend through the cloud. |

Decisions across designs:

| P# | Decision | Source |
|---|---|---|
| P11 | Colours come only from `docs/colors.md`: the categorical `outcome` is not used here; spells and amounts use the blue length ramp — grouped swatch (1 `#c6d9ec`, 2–3 `#8fb4d6`, 4–6 `#4f86bd`, 7+ `#1f4e79`) for the timeline/intensity, and `interpolateBlues` sequential for the heatmap. | doc |
| P12 | The histogram bins one-per-day up to 6 then a grouped **7+** tail, so the short bulk stays legible and the 19-day tail never clips; the bracket over bins 1–3 labels the 73% share. | doc |
| P13 | The Apr–Aug riding window is a shaded band (`#f3efe6`) behind the timeline; it is context, not a mark. | doc |
| P14 | Every scale domain is computed from the data (`d3.max`), never hard-coded (e.g. the 19-day tail, the 35 mm/day intensity top). | assumed |

## 5. Build

| P# | Decision | Source |
|---|---|---|
| P15 | One self-contained HTML, D3 v7.9.0 pinned, IBM Plex Sans; RAW inlined (1,461 rows), spells + metrics derived once and reused by every `draw(el, small)`. | assumed |
| P16 | Layout: fixed header with the question, one title per design, floating pill nav (keys 1–5, 0 for All, `#n` deep-links), an "All" grid of cards; `?thumb` mode for compare.html. | assumed |
| P17 | Tooltips on every mark; light gridlines, no chart borders; axis labels and annotations dropped in the small grid cards to avoid clipping. | assumed |

## 6. Open

- [ ] P3 Keep the headlines neutral (state the share/odds), rather than making the postpone-or-cancel call for Dana?
- [ ] P6 How far to trust the continuation rate — the idiom doc says to ~day 5; is the dashed "thin sample" cut-off at day 5 right?
- [ ] Design 1 vs 2 as the lead: the histogram answers "how long", the timeline answers "when" — does Dana need both up front?
- [ ] Is the intensity view (design 5) a useful fifth read, or a tangent to the postpone-vs-cancel decision?

## 7. Feedback

| Round | Design | Closeness | Status | Issues |
|---|---|---|---|---|

## 8. Outcome

_Pending Dana's ratings._
