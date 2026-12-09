# Prototype decisions: Q2: When rain cancels a ride, how long does the wet spell last?

| | |
|---|---|
| **Folder** | `prototypes/q2-wet-spells/` |
| **Question** | Q2 — When rain cancels a ride, how long does the wet spell last? |
| **Primary task** | T2 — summarize the distribution of wet-spell `length`, short bulk vs long tail |
| **Persona** | Dana, the volunteer ride organizer (domain doc S1) |
| **Data** | `data.csv`, Seattle daily weather 2012-01-01…2015-12-31 (1,461 days), inlined |
| **Date** | 2026-12-09 |

Status: round 1. Five D3 designs built from the complete block docs; awaiting the user's feedback-pill ratings before a direction is chosen.

Inputs read: `docs/domain-situation.md`, `docs/data-abstraction.md`, `docs/task-abstraction.md`, `docs/encoding.md` and `docs/colors.md` ALL exist and were read — so the tasks, attribute types, encoding and colours here are **doc**-sourced, not assumed. Only the choices the docs leave open (spell/wet definitions used, group thresholds, the two extra views, jitter seed) are **assumed**; the headline numbers are **data** (computed from `data.csv`).

Source legend: **doc** = settled by a block doc · **data** = read from `data.csv` by the profiling script · **assumed** = my judgement call where neither docs nor data decide · **user** = the user said so.

## 1. Domain situation (stakeholder, question, tone)

| | decision | source |
|---|---|---|
| P1 | Stakeholder is Dana, the volunteer ride organizer, deciding the 2027 calendar at a kitchen laptop, alone, in December | doc |
| P2 | Chosen question Q2 "how long does the wet spell last", so Dana can decide whether to postpone a few days or cancel and plan indoors | doc |
| P3 | Tone: practical, plain, newsletter-ready; headlines say what a rider can expect, no jargon | doc |

## 2. Data abstraction (windows, unit, groupings, derived, key numbers)

| | decision | source |
|---|---|---|
| P4 | Full four-year archive 2012–2015, no filtering; all 1,461 days inlined as `[date, precipitation]` | doc |
| P5 | Wet day = `precipitation` > 0 mm (any rain; a day with a dry morning still counts wet — no hourly data) | assumed |
| P6 | Wet spell = a run of consecutive wet days, ending on the first dry (0 mm) day; keyed by start date | doc |
| P7 | Per spell derive `length` (days), `total` (mm), `rain_per_day = total/length` | doc |
| P8 | Length groups for colour/x: 1 / 2–3 / 4–6 / 7+ days | assumed |
| P9 | **204** wet spells over the period | data |
| P10 | Spell-length counts 1d:70, 2d:52, 3d:27, 4d:17, 5d:14, 6d:7, 7d:3, 8d:2, 9d:1, 10d:4, 12d:2, 13d:1, 14d:2, 18d:1, 19d:1; longest = 19 days (from 2012-12-09) | data |
| P11 | 1–3 day spells = **149 of 204 = 73 %**; the x-domain max (19) is taken from the data with `d3.max`, never hard-coded | data |
| P12 | Of the 17 spells lasting 7+ days, **16 start between October and March**; the one exception is 2013-09-27 (7 days) | data |
| P13 | Wet-days-per-month four-year averages Jan 16, Feb 18, Mar 18, Apr 15, May 8, Jun 9, Jul 3, Aug 6, Sep 9, Oct 15, Nov 18, Dec 20 | data |
| P14 | Continuation rate (next day wet given day k) day1 66 %, day2 61 %, day3 67 %, day4 69 %, day5 63 %, day6 71 %, day7 82 % | data |
| P15 | Mean `rain_per_day` by group 1d 3.7, 2–3d 5.5, 4–6d 7.6, 7+d 9.1 mm; correlation length vs mm/day ≈ 0.30 | data |

## 3. Task abstraction (main task, secondary, derived)

| | decision | source |
|---|---|---|
| P16 | Main task T2: **summarize** the **distribution** of wet-spell `length`, separating the short bulk from the long tail (analyze: discover; search: lookup; query: summarize) | doc |
| P17 | Secondary T4: identify the dependency of "next day wet" on day-in-spell (continuation rate) — design 4 | doc |
| P18 | Secondary read: do longer spells rain harder (`rain_per_day` vs group) — design 5, the prototype's extra intensity view | assumed |
| P19 | Secondary: when in the year the long spells fall, and wet days per month — designs 2 and 3, encoding's alternatives B and C | doc |
| P20 | Derived attributes needed: spell `length`, continuation rate, `rain_per_day`, wet days per month per year | doc |

## 4. Encoding (one row per design, then cross-design choices)

| # | Design | Marks | Strongest channel | Other channels | Best for | Trade-off | Principles |
|---|---|---|---|---|---|---|---|
| 1 | Lengths | bars (one per spell length) | count on aligned length (bar height) | x position = length bin; hue darkens the 1–3-day bulk | T2 — the typical case against the tail; "73 %" obvious | hides *when* in the year spells fall | Effectiveness: count on aligned length; Stevens: length judged accurately; Pop-out: dark short bulk; Gestalt proximity: sparse long tail reads as one region |
| 2 | Timeline | rects (one per spell) | spell start day-of-year on horizontal position | width = length; lightness = length group; row = year; enclosure = dry-season band | *when* long spells happen (Oct–March) | short spells become slivers | Expressiveness: time on position; Gestalt enclosure: dry-season band; Gestalt similarity: colour groups; Weber: thin slivers are hard to compare |
| 3 | Wet days | heatmap cells | month × year on two position axes | colour = wet-day count (interpolateBlues); cell labels; enclosure = outlined avg column | per-month wetness, planning fallbacks | colour is less precise than length; counts days not spells | Effectiveness: identity on position, magnitude on colour; Gestalt enclosure: avg column; Pop-out: dark Dec vs pale Jul–Aug |
| 4 | Tomorrow | line + points | continuation rate on aligned position (y) | x = day-in-spell; dashed 50 % reference; enclosure = small-sample band | T4 — the Saturday-morning postpone call | small samples beyond day 5 | Effectiveness: probability on aligned position; Gestalt connection: the line; Gestalt enclosure: small-sample band; Pop-out: reference line |
| 5 | Intensity | dots (seeded jitter) | `rain_per_day` on aligned position (y) | x = length group; lightness = group; mean tick per group | does a longer spell also rain harder | overplotting; correlation only ≈ 0.30 | Effectiveness: magnitude on aligned position; Weber: mean tick anchors each group; Gestalt similarity: colour groups; Pop-out: mean ticks |

Cross-design choices:
| | decision | source |
|---|---|---|
| P21 | One colour system from `docs/colors.md`: grouped length legend 1 `#c6d9ec` / 2–3 `#8fb4d6` / 4–6 `#4f86bd` / 7+ `#1f4e79`; heatmap uses `d3.interpolateBlues`; reference lines `#9aa0a6` dashed; dry-season band `#f3efe6`; text `#1c1c1a`; background `#faf9f7` | doc |
| P22 | Design 1 deliberately inverts the ramp (dark = short 1–3 days) to pop the bulk the headline is about — a recorded view override, per encoding alt A ("dark = short") | doc |
| P23 | Every scale domain is computed from the data (`d3.max`): length to 19, rain_per_day, wet-day counts — nothing hard-coded | data |
| P24 | IBM Plex Sans web font; all text ≥ 12px; quiet `#faf9f7` surface, light gridlines, no chart borders; tooltips on every mark; direct labels on marks where they fit | doc |
| P25 | Jitter in design 5 uses a fixed seed (mulberry32, 20120101) so dots are stable across redraws | assumed |

## 5. Build

| | decision | source |
|---|---|---|
| P26 | D3 v7.9.0, pinned from jsDelivr; no other library, no build step; single self-contained `index.html` with all 1,461 rows inlined | doc |
| P27 | One `draw(el, small)` per design renders the full view, the All-grid card and the `?thumb` thumbnail; redraws on resize | doc |
| P28 | Page globals `D` (designs array, each with `.short`), `cur` (current index) and `show(i)`, as the feedback pill requires | doc |
| P29 | Layout: `<header>` h1 question; one title per design above the chart; `<nav>` pill bottom-left (`1 Lengths · 2 Timeline · 3 Wet days · 4 Tomorrow · 5 Intensity · All`), keys 1–5 and 0, `#n` opens design n; bottom-right left free for the feedback pill | doc |
| P30 | `?thumb` hides header/nav and, with `#n`, shows only design n in the compact layout filling the frame | doc |
| P31 | All view = a 3×2 grid of cards (each `data-design="<n>"`); clicking a card opens that design | doc |
| P32 | Charts lifted ~74px off the bottom so the floating nav pill never covers an axis label | assumed |

## 6. Open: to confirm

- [ ] P5 — a day with any precipitation (> 0 mm, incl. a < 1 mm trace) counts as wet, even if the morning was dry (no hourly data). Matches domain O1 / data O1.
- [ ] P8 — the length groups 1 / 2–3 / 4–6 / 7+ are the right buckets for colour and the intensity x-axis.
- [ ] P18 — the intensity view (do longer spells rain harder?) is worth keeping as a prototype extra, or drop it.
- [ ] P14/P17 — trust the continuation rate only to day 5 and flag small samples after (task O1); designs show days 1–7 with a shaded small-sample zone.
- [ ] P22 — design 1's dark-is-short colouring (opposite of the darker-is-longer ramp) reads correctly rather than confusingly.
- [ ] Histogram bins are one-bar-per-day out to 19 (showing the real tail) rather than a single grouped "7+" bar — confirm that reads better than the grouped tail.
- [ ] Dry-season shaded band is Apr–Aug ("roughly"); confirm the boundary.

## 7. Feedback

| Round | Design | Rating | Tags |
|---|---|---|---|

## 8. Outcome

_Not chosen yet._ Fill after the user rates the designs with the feedback pill (or answers in chat): the chosen design, what was mixed in from the others, and why each rejected design lost.
