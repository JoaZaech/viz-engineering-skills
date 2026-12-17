# Prototype decisions: Q2: When rain cancels a ride, how long does the wet spell last?

**Status:** round 1. static designs.

Five static D3 designs, each a different answer to T2 ("summarize the distribution of wet-spell `length`, separating the short bulk from the long tail"). The record below lets the folder be reused without the conversation. Sources: **doc** (a block doc in `docs/`), **data** (read from the verified spell data), **assumed** (my call where neither docs nor data decide), **user**.

## 1. Domain situation

Stakeholder **Dana**, the volunteer organizer of a ~40-member weekend cycling club, setting the 2027 calendar one December evening at the kitchen table (`docs/domain-situation.md`, persona S1). The question chosen is **Q2** — when a ride is rained off, how long does the wet spell last — because its real need is the recurring pain that started the project: deciding whether to **postpone a day or two or cancel and plan indoors**. Tone: neutral and practical; state quantities, flag thin evidence, don't dramatize.

| # | decision | source |
|---|---|---|
| P1 | Audience is one non-statistical reader who looks for a few seconds, so each design carries a single plain-language message and labels sit on the marks. | doc |

## 2. Data abstraction

NOAA Seattle (SeaTac) daily weather, 2012–2015 (1,461 days). A **wet spell** is a run of consecutive days with measurable rain (`precipitation` > 0); `length` is its day count. 204 spells in the four years. Designs read five derived views of that spell table.

| # | decision | source |
|---|---|---|
| P2 | Wet spell = run of consecutive days with `precipitation` > 0; `length` = number of days. | doc (data abstraction) |
| P3 | Histogram bins one-per-day for length 1–8, then a grouped **"9+"** bar; "9+" = sum of counts for length ≥ 9 = **12** spells (computed from the data; the brief's "11" was a miscount). | data |
| P4 | Key facts quoted on the designs, all computed from the data: **73% of spells last ≤ 3 days** (149 of 204); **mean 3.0 days** (3.05); **longest run 19 days**. | data |
| P5 | Continuation rate for the "Tomorrow" view = spells reaching day k+1 ÷ spells reaching day k; ranges **0.61–0.86** across days 1–8, every point above 0.5 (rain tends to continue). Samples thin past day 6: n = 17 (day 7), 14 (day 8). | data |
| P6 | Intensity = `mmPerDay` per spell (total rain ÷ length), range ~0.3–32 mm/day. Heatmap uses wet-days per month per year (`wetHeatmap`), max 27 (Dec 2012). | data |
| P7 | Four years treated as a typical recent stretch, no trend; averages over the four years, thin samples flagged where they occur. | doc (D4) |

## 3. Task abstraction

**Primary task T2:** *summarize* the *distribution* of wet-spell `length`, separating the short bulk from the long tail (`docs/task-abstraction.md`). Secondary continuations answered by the extra designs: **T4** (the Saturday-morning postpone-or-cancel call — continuation rate) and **T5** (which months need an indoor backup — wet-days heatmap, the mirror of Q1/Q5).

| # | decision | source |
|---|---|---|
| P8 | Designs 1–2 answer T2 directly (how long, and when the long ones fall); design 4 answers T4; design 3 answers T5; design 5 tests whether length predicts intensity (a sub-question of "how bad is a spell"). | doc |
| P9 | Design 1 (Lengths histogram) is the headline — it makes "≈3 in 4 spells last ≤ 3 days" obvious, which is exactly the postpone-vs-cancel read. | doc (encoding, chosen A) |

## 4. Encoding

| # | Design | Marks | Strongest channel | Other channels | Best for | Trade-off | Principles |
|---|---|---|---|---|---|---|---|
| 1 | Lengths | rect bars, one per length bin | count on aligned length (bar height) | x position = length bin; hue (dark blue = short 1–3 days); bracket over bins 1–3 | reading the typical case against the tail | hides *when* in the year spells fall | Effectiveness: counts on aligned length; Weber: equal count gaps read equally off a common baseline; Gestalt proximity: the 1–3 bars group as "the bulk"; pop-out: the tall left bars dominate |
| 2 | Timeline | rect per spell | position x = start day-of-year (Jan→Dec) | width ∝ length; lightness = length (sequential blue); y lane = year; Apr–Aug shaded band | seeing *when* long spells fall (winter) | short spells shrink to slivers | Expressiveness: time on position; Gestalt enclosure: the Apr–Aug band; Stevens: length shown as width; Gestalt similarity: darker = longer |
| 3 | Wet days | heatmap cells, month × year | two position keys (month row, year col) | sequential blue = wet-days count; value labels | which months need a fallback booked (T5) | colour is less precise than length; counts days, not spells | Effectiveness: two categorical keys on position; Stevens: lightness compresses magnitude; pop-out: the dark winter block; similarity: colour groups the wet months |
| 4 | Tomorrow | line + dots | position y = P(next day wet) | x = days already rained; grey + dashed = thin sample (n<20); 0.5 reference rule; n labels | the morning postpone-or-cancel call (T4) | thin samples past day 6 (n = 17, 14) | Effectiveness: probability on aligned position; Gestalt connection: the line ties the trend; pop-out: the greyed thin tail flags uncertainty; reference line as a 50% anchor |
| 5 | Intensity | scatter dots | two position axes (length x, mm/day y) | opacity for overplot; Wet blue | testing whether longer spells rain harder (they don't) | no aggregation; overplot at short lengths | Effectiveness: two quantitatives on position; Gestalt proximity: the flat cloud shows no trend; transparency encodes density; pop-out: the two 30 mm outliers |

Decisions that hold across designs:

| # | decision | source |
|---|---|---|
| P10 | Every colour copied from `docs/colors.md`: `outcome` ordinal scale inlined; the sequential blue `length` ramp (`d3.interpolateBlues`, domain `[0, d3.max]` = `[0,19]`) for the timeline and the heatmap; fixed roles for reference (`#9aa0a6` dashed), context grey (`#c9cccf`), Apr–Aug band (`#f3efe6`), text (`#1c1c1a`). No colour picked on the page. | doc (colors.md) |
| P11 | Length ramp floored at 0.25 of the Blues interpolator so even 1-day spells stay visible on the `#f3efe6` band (0-end of `interpolateBlues` is near-white). | assumed |
| P12 | Heatmap sequential domain `[0, maxWetDays]` = `[0,27]` via `d3.max`; month rows in calendar order Jan→Dec, year cols 2012→2015 (shared-encoding contract). | doc (shared-encoding) |
| P13 | Short bins (length 1–3) get the darkest blue to separate "the bulk" from the longer bins; the bracket label reads "≈3 in 4 spells ≤ 3 days". | assumed |
| P14 | "Tomorrow" flags thin samples as n < 20 (days 7–8) with grey dashed line and italic n labels, and draws a dashed 0.5 "coin flip" reference. (Doc O2 suggests acting to ~day 5; I show all eight days but mark 7–8 as thin.) | assumed |
| P15 | Titles state the design's one message and are checked against the data so none overclaims: "Most wet spells are short" (73% ≤ 3), "Long wet spells cluster in winter" (long spells start Oct–Mar), "Wet days concentrate in winter months" (May–Aug low), "Rain is more likely than not to continue" (all points > 0.5), "Longer spells don't rain harder per day" (no length–intensity trend). | data |

## 5. Build

| P | decision | source |
|---|---|---|
| P16 | Single self-contained `index.html`; D3 v7.9.0 pinned from jsDelivr; no other library, no build step; data inlined (the 204-spell table, histogram, continuation and heatmap arrays). | doc |
| P17 | Font Source Sans 3 via Google Fonts; body `font-family:'Source Sans 3',system-ui,sans-serif`; first draw awaits `document.fonts.ready` so label widths measure in the right font. | doc |
| P18 | Globals `D`, `cur`, `show(i)`; floating pill nav bottom-left (`1 Lengths · 2 Timeline · 3 Wet days · 4 Tomorrow · 5 Intensity · All`); keys `1`–`5` and `0`; `#n` in the URL opens design n; each nav entry and All-grid card carries `data-design="<n>"`. | doc |
| P19 | One `draw(el, small)` per design; redraws on resize; same code fills the full view, the All-grid card and the `?thumb` view; all domains from `d3.max` (length to 19, never clipped); all text ≥ 12px; tooltips on every mark. | doc |
| P20 | Page `<header>` is one slim line with the numbered question; one title per chart, no subtitle, no caption under the chart; bottom-right reserved for the build.py feedback pill; extra bottom padding keeps x-axis labels and the heatmap's Dec row clear of the floating pills. | doc |

## 6. Open (assumed — confirm these)

- [ ] **P3** — "9+" groups all spells of length ≥ 9 into one bar (12 spells). Is the group cutoff at 9 right, or should the tail start elsewhere (e.g. 8+ or 10+)?
- [ ] **P11** — length ramp floored at 0.25 so 1-day spells stay visible; acceptable, or prefer a true 0→max ramp?
- [ ] **P13** — darkening length 1–3 (not 1–2) to mark "the short bulk", matching the ≤3-day headline.
- [ ] **P14** — thin-sample cutoff n < 20 (flags days 7–8). The task-abstraction doc (O2) suggests trusting the rate only to ~day 5; should the flag start earlier?
- [ ] **Apr–Aug band** on the timeline marks the dry season (doy 91–243). Confirm the dry-season boundaries.
- [ ] **Intensity measure** = mean mm/day per spell. Confirm this is the "how hard it rains" measure Dana wants (vs peak day, or total).
- [ ] **Titles** make light claims ("most", "cluster", "don't rain harder"). All check out against the data (P15), but confirm the wording is acceptably neutral for the club audience.

## 7. Feedback

Autonomous rerun: no live user ratings were collected (no user in the loop this run). The winner is the orchestrator's call, standing in for the user, and follows the chosen design in `docs/encoding.md` (design A, Lengths); marked **assumed** so the user can override it with the feedback pill, which is inlined and ready.

| Round | Design | Closeness | Status | Issues |
|---|---|---|---|---|
| 1 | 1 Lengths | ★ (orchestrator pick) | | — |
| 1 | 2 Timeline | — | kept as linked view | short spells become slivers |
| 1 | 3 Wet days | — | | counts days, not spells (answers Q5) |
| 1 | 4 Tomorrow | — | kept as linked view | answers T4 (continuation), secondary |
| 1 | 5 Intensity | — | | a finding, not the summarize task |

## 8. Outcome

| P | decision | source |
|---|---|---|
| P21 | **Chosen: design 1 (Lengths).** The histogram on aligned length is the most accurate way to compare bin counts and makes "≈3 in 4 spells last ≤3 days" obvious — exactly the summarize task T2. The grouped "9+" bar keeps the 19-day tail visible without clipping. | assumed |
| P22 | **Mixed in:** the "≈3 in 4 spells ≤3 days" bracket is the headline message. The timeline (design 2, *when*) and the Tomorrow continuation view (design 4, T4) are carried as the *linked views* brushed from the histogram (round-2/round-3 idioms), not separate headlines. | assumed |
| P23 | **Why the others lost:** 2 Timeline — answers *when* long spells fall (winter), a weakness-cover, and short spells shrink to slivers. 3 Wet days heatmap — answers *which months* need a fallback (Q5), counting days not spells. 4 Tomorrow — the secondary operational T4 call, narrower than the summary. 5 Intensity — a real finding (length ≠ mm/day) but not the "how long" summary task. | assumed |

## 9. Idiom round (round 2)

_(empty until round 2.)_

## 10. Link round (round 3)

_(empty until round 3.)_
