# Prototype decisions: Q1: Which months give the most good riding days?

| | |
|---|---|
| **Question** | Q1 — Which months give the most good riding days? |
| **Folder** | `prototypes/q1-good-days/` |
| **Primary task** | T1: compare the distribution of `good_days` across the twelve months, and identify the peak months |
| **Persona** | Dana, the volunteer ride organizer (domain doc S1) |
| **Date** | 2026-12-09 |

Status: round 1. Five finished-looking D3 designs built for the user to react to; no ratings yet.

Inputs read: `docs/domain-situation.md`, `docs/data-abstraction.md`, `docs/task-abstraction.md`, `docs/encoding.md` and `docs/colors.md` **all exist and were read**. So the stakeholder/question, the attribute types, the primary task (T1) and the encoding (designs 1–3, the attribute ranking, the reference line, the colours) are **doc**-sourced, not assumed. Only legibility choices and the "reliable month" threshold value remain **assumed**. Key numbers were recomputed from `data.csv` with a profiling script and are **data**.

Source legend: **doc** = settled by a block doc in `docs/`; **data** = read from `data.csv` by the profiling script; **assumed** = my judgement where neither docs nor data decide; **user** = the user said so.

## 1. Domain situation (stakeholder, question, tone)

| # | Decision | Source |
|---|---|---|
| P1 | Persona is Dana, the volunteer who sets the club's ride calendar one December evening at a laptop and shares one chart with ~40 members in the newsletter. | doc |
| P2 | The prototype answers Q1, the core "pick the season" question; every other question in the story sits inside it. | doc |
| P3 | Tone is practical and plain for the newsletter; each headline says what a rider can expect, no jargon, each chart must stand alone. | doc |

## 2. Data abstraction (window, derived attributes, key numbers)

| # | Decision | Source |
|---|---|---|
| P4 | Compare months on the four-year average 2012–2015 (good days ÷ 4), per domain decision D2; all 1,461 days inlined, no sampling. | doc |
| P5 | `outcome` per day: `Wet` if precipitation > 0, else `Too cold` if `temp_max` < 15 °C, else `Too hot` if `temp_max` > 30 °C, else `Good`; rain wins over temperature (D3). | doc |
| P6 | `good_days` per month = count of days with `outcome = Good`; divided by 4 years for the average bar. | doc |
| P7 | Only `date`, `precipitation`, `temp_max` are inlined; `temp_min`, `wind`, `weather` dropped (data card §5); `outcome` is derived in the page. | doc |
| P8 | Average good days per month: Jan 0.5, Feb 1.25, Mar 5, Apr 10.5, May 21.25, Jun 18.75, Jul 22.5, Aug 21.5, Sep 20.25, Oct 11, Nov 0.5, Dec 0. | data |
| P9 | July (124 days over 4 years): Good 90, Too hot 23, Wet 11, Too cold 0 — heat removes more July days than rain does. | data |
| P10 | Year-to-year spread per month: Sep 11 (15–26), Oct 10 (6–16), May 8, Jul 6, all others ≤ 5, Dec 0 every year. | data |
| P11 | Across the four years there are 623 wet days against only 52 too-hot days, so rain is the dominant knockout. | data |

## 3. Task abstraction (primary and secondary tasks)

| # | Decision | Source |
|---|---|---|
| P12 | Primary task T1: **compare** the **distribution** of `good_days` across the twelve months and **identify** the peak months (analyze: discover; search: lookup; query: compare). | doc |
| P13 | Secondary read, served by design 4: compare the per-year `good_days` within each month and identify the months with a wide spread (T3, reliability). | doc |
| P14 | A dashed "reliable month" reference at 20 good days lets the season be read off at a glance; the value 20 is the encoding doc's best guess (its open question O1), not a confirmed line. | assumed |

## 4. Encoding (one row per design)

| # | Design | Marks | Strongest channel | Other channels | Best for | Trade-off | Principles |
|---|---|---|---|---|---|---|---|
| 1 | Months | vertical bars, one per month | aligned length = avg good days | x position = month (calendar order); single Good-green hue; dashed reference rule at 20 | ranking the months and reading the May–Sep season in one glance | says which months are good, not why the others fail | Effectiveness: magnitude on aligned length; Stevens: length is judged near-linearly; Gestalt proximity: adjacent summer bars read as one block; Pop-out: the dashed rule makes the season peak jump out |
| 2 | Why not | 100% normalized stacked bars, one per month | aligned position of the bottom (Good) layer | hue = `outcome`; stack height = share; % labels in large segments | why a month fails — rain vs cold vs heat | only the bottom layer shares a common baseline; equal bar lengths hide absolute counts | Expressiveness: part-to-whole share on a stack; Weber: only the bottom layer is aligned, middle segments need the % labels; Gestalt similarity: one hue per day-type across all months |
| 3 | Calendar | one rect per day, day-of-year × year | horizontal position = day of year | y row = year; hue = `outcome` | runs of good days and whether the season holds every year | counting exact days by eye is hard | Gestalt continuity: adjacent good days merge into one green block; Gestalt similarity: shared outcome hue; Pop-out: sparse orange heat days against the green |
| 4 | Years | lines with points, one per year | position: y = good days, x = month, bound by a line | hue = year (blue lightness ramp); enclosure band over Sep–Oct | comparing the same month across years and spotting the unreliable ones | four overlapping lines crowd the summer peak | Gestalt connection: a line binds a year's twelve months; Gestalt enclosure: the Sep–Oct band flags the gamble; Effectiveness: spread read as the vertical gap between lines |
| 5 | Temperature | jittered dots, one per day | position: y = daily high (°C) | x = month (seeded jitter); hue = `outcome`; enclosure band at 15–30 °C | seeing that rain (blue), not heat (orange), is the real knockout | 1,461 overlapping dots; jitter only approximates density | Pop-out: sparse orange above the band against the mass of blue; Gestalt enclosure: the 15–30 °C riding band; Effectiveness: temperature on aligned position |

Decisions across designs:

| # | Decision | Source |
|---|---|---|
| P15 | Every colour is copied from `docs/colors.md`: `outcome` scale Good `#3f9a5b` / Wet `#3b6ea5` / Too cold `#8aa7bd` / Too hot `#e08a2e`; context grey `#c9cccf`; reference `#9aa0a6` dashed; riding-band fill `#eaf3ec`; text `#1c1c1a`. | doc |
| P16 | Design 1 uses a single neutral Good-green, not the four hues (colors.md view override): the bars are "good days", and position already carries the magnitude. | doc |
| P17 | Design 4 colours the years by a blue lightness ramp (`#c6d9ec`→`#1f4e79`), not `outcome` hues (colors.md view override): the split here is year, so the outcome hues are kept free of meaning. | doc |
| P18 | Months stay in calendar order, never sorted by value (encoding D1), so the shape of the year is preserved and the season reads as a block. | doc |
| P19 | Every scale domain is computed from the data with `d3.max` (no hard-coded month length or temperature cap); the temperature jitter uses a fixed seed so dots do not move between redraws. | assumed |

## 5. Build

- D3 v7 only, pinned `https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js`; web font IBM Plex Sans from Google Fonts; no other library, no build step, no framework.
- One self-contained `index.html`. All 1,461 rows inlined as a compact `[date, precipitation, temp_max]` JS array (`RAW`); `outcome`, year, month and day-of-year derived in the page. Page globals are `D` (the data array), `cur` (current design index) and `show(i)`, as the feedback script requires.
- One `draw(el, small)` per design; the same function renders the full view, the "All" grid card and the `?thumb` view, and redraws on resize.
- Craft: `#faf9f7` surface, no chart borders, light gridlines, all text ≥ 12px (axis ticks, labels, legends included), tooltips on hover, direct labels and compact legends instead of separate legend panels where they fit.
- Layout: question in `<header>` as one slim line; design nav in a bottom-left `<nav>` pill (`1 Months · 2 Why not · 3 Calendar · 4 Years · 5 Temperature · All`) with keys 1–5 and 0 and `#n` URL deep-links; bottom-right is left free for the feedback pill (added later by `build.py`). "All" is a 2-column grid of cards; clicking a card opens that design. `?thumb` hides header, nav and any feedback pill and shows the `#n` design filling the frame.

## 6. Open: to confirm

- [ ] The "reliable month" reference line sits at 20 good days (encoding O1) — confirm, or switch to a weekends-only count.
- [ ] The riding rule stands: any rain (> 0 mm) makes a day wet, and "good" means a daily high of 15–30 °C (domain O1/O2) — confirm with the members.
- [ ] The 2012–2015 archive is treated as a typical year with no trend or climate adjustment; confirm that is safe for planning 2027.
- [ ] The temperature view's jitter seed and dot opacity (0.62) are legibility choices, not from a doc; confirm the density read is acceptable or ask for a different idiom (e.g. hex-bin).

## 7. Feedback

| Round | Design | Rating | Tags |
|---|---|---|---|

## 8. Outcome

_Not chosen yet._ Filled in step 5 once the user rates the designs and picks a direction.
