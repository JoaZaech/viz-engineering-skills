# Prototype decisions: Q1: Which months give the most good riding days?

**Status:** round 1. static designs

Five static D3 designs, each a different answer to T1 (compare the distribution of `good_days` across the twelve months and find the peak). The persona is Dana, a volunteer ride organizer, picking the 2027 season in one December sitting. Numbers are 4-year (2012–2015) averages per month, computed from `data.csv`, inlined into `index.html`.

## 1. Domain situation

| P | decision | source |
|---|---|---|
| P1 | Persona: Dana, volunteer organizer of a ~40-member weekend cycling club, setting next year's calendar in one ~30-minute December sitting. | doc |
| P2 | Main question: Q1 "Which months give the most good riding days?" — the core task; the whole calendar sits inside the season choice. | doc |
| P3 | Real need the design serves: put the long rides into the reliable months (season pick). | doc |
| P4 | Tone: neutral and quantitative — Dana reads one chart, no stats background; headlines state quantities, not verdicts. | doc |

## 2. Data abstraction

| P | decision | source |
|---|---|---|
| P5 | Window: NOAA Seattle (SeaTac) daily weather, 2012–2015 (1,461 days); treated as a typical recent stretch, no climate trend. | doc |
| P6 | Unit / measure: `good_days` per month = average per year (total good days ÷ 4). Good day = dry (precip = 0) and `temp_max` 15–30 °C. | doc |
| P7 | Grouping: by `month` (12 levels), calendar order Jan→Dec; design 3 is per calendar day, design 4 keeps `good_days` split per `year`. | doc |
| P8 | `outcome` (Good / Wet / Too cold / Too hot) derived per day from `precipitation` + `temp_max`; drives designs 2 and 3. | doc |
| P9 | Missing values: none in the window; thin good-day counts in Nov–Feb are real zeros, not gaps. | data |
| P10 | Key numbers shown: peak Jul 22.5 good days/yr; reliable season May–Sep (May 21.25, Jun 18.75, Jul 22.5, Aug 21.5, Sep 20.25, each ≥ 18.75); Apr 10.5, Oct 11.0 shoulder; Dec 0, Jan 0.5, Nov 0.5, Feb 1.25 — effectively unrideable. Per-year spread: May–Aug steady, Sep swings 15–26, Oct swings 6–16. | data |

## 3. Task abstraction

| P | decision | source |
|---|---|---|
| P11 | Primary task T1: **compare** the distribution of `good_days` across the twelve months and **identify** the peak months. Analyze: discover; search: lookup; query: compare. | doc |
| P12 | Secondary task T3 (reliability): compare per-year `good_days` within each month and identify the months with a wide spread — answered by design 4. | doc |
| P13 | Secondary read Q5 (plan fallbacks): the wettest months — connected by design 5 (good up / wet down), which pairs the season with the fallback need. | doc |
| P14 | Derived attributes needed: `good_days`/month (all designs), `good_days`/month/year (design 4), `outcome` split/month and per day (designs 2, 3). | doc |

## 4. Encoding

| # | Design | Marks | Strongest channel | Other channels | Best for | Trade-off | Principles |
|---|---|---|---|---|---|---|---|
| 1 | Months | vertical bars (one per month) | `good_days` on aligned length | x position = month (calendar order); dashed rule at 20 | ranking months and reading the May–Sep season at a glance — the headline | says which months are good, not why the rest fail or whether they are steady | Effectiveness: magnitude on aligned length, the most accurate channel; Gestalt proximity: summer bars read as one block; pop-out: the dashed 20-day rule makes the season jump out; Stevens: length judged near-linearly |
| 2 | Why not | normalized 100% stacked bars | `outcome` share on length (bottom-aligned) | hue = `outcome`; direct segment labels | showing why a month fails — rain vs cold vs heat | only the bottom (Good) layer is aligned; equal 100% bar heights hide the absolute count | Weber: only the baseline-aligned layer is compared precisely; expressiveness: hue carries the categorical `outcome`; Gestalt similarity: same hue = same outcome across months; Gestalt enclosure: each stack reads as one month |
| 3 | Calendar | one rect per day, day-of-year × year | day position (horizontal) + hue = `outcome` | y = year (4 rows) | runs of good days and year-to-year consistency of the summer block | counting exact totals by eye is hard; dense | Gestalt continuity: consecutive good days form visible green runs; similarity: outcome by hue; expressiveness: two position axes map date and year without distortion |
| 4 | Years | one line per year + grey min–max context band | `good_days` on aligned position (y) | x = month; lightness ramp (one neutral), newest darkest; grey band = spread | reliability (T3): which months hold steady vs swing year to year | four overlaid lines can tangle at crossings; reads the spread, not a single ranking | Effectiveness: magnitude on aligned position; Gestalt connection: a line ties one year's months together; luminance ordering: dark = recent encodes year order without stealing the `outcome` hues; the band makes spread pop |
| 5 | Good vs Wet | paired diverging bars from a zero axis | `good_days` (up) and `wet_days` (down) on aligned length | hue: Good green up, Wet blue down; shared x = month | connecting the season to the fallback need (Q5): good and wet in one read | two magnitudes compete for attention; neither axis half is as clean as design 1 alone | Effectiveness: both counts on aligned length about a common baseline; expressiveness: diverging layout maps the good/wet opposition to up/down; pop-out: summer's green-heavy vs winter's blue-heavy halves |

Decisions that hold across designs:

| P | decision | source |
|---|---|---|
| P15 | Months stay in calendar order Jan→Dec, never sorted by value, so the shape of the year is preserved (shared-encoding + encoding D1). | doc |
| P16 | Colours copied from `docs/colors.md`: `outcome` hues (Good `#3f9a5b`, Wet `#3b6ea5`, Too cold `#8aa7bd`, Too hot `#e08a2e`); reference line `#9aa0a6` dashed; context grey `#c9cccf`; text `#1c1c1a`; chart `#ffffff` on page `#faf9f7`. | doc |
| P17 | Design 1 override: one neutral Good-green series, no `outcome` hue — position carries the single good-day count, and the bars *are* good days (colors.md Q1 design-1 override). | doc |
| P18 | Design 4 override: a lightness ramp of ONE neutral grey (newest year darkest), not `outcome` hues — the split is by year, so the outcome hues stay free of meaning here (colors.md Q1 design-4 override). | doc |
| P19 | "Rideable month" dashed reference at 20 good days/yr, to read the season off at a glance. | assumed |
| P20 | Design 5 chosen as the fifth design (good up / wet down) to link the season to the Q5 fallback need, rather than a fifth restyle of the ranking. | assumed |
| P21 | Design 4 arrangement: overlay the four years + a grey min–max spread band, rather than small multiples — overlay makes the per-month spread directly comparable; overlay-vs-facet is a `viz-idiom` question (O2). | assumed |
| P22 | Design 2 stack order: Good at the bottom (baseline-aligned) so the readable comparison is the good share; failure modes stack above. | assumed |
| P23 | Every value ≥ 12px; domains from `d3.max` (good max = 22.5), never hard-coded; tooltips on every mark; direct labels (values, month names, series) preferred over legends where they fit. | doc |

## 5. Build

| P | decision | source |
|---|---|---|
| P24 | Single self-contained `index.html`; D3 v7.9.0 pinned from jsDelivr; no other library, no build step; data inlined as JS objects. | doc |
| P25 | Font Source Sans 3 via Google Fonts; body `font-family:'Source Sans 3',system-ui,sans-serif`; first draw awaits `document.fonts.ready`. | doc |
| P26 | Globals `D`, `cur`, `show(i)`; floating pill nav bottom-left (`1 Months · 2 Why not · 3 Calendar · 4 Years · 5 Good vs Wet · All`); keys `1`–`5` and `0`; `#n` in the URL opens design n; each nav entry and All-grid card carries `data-design="<n>"`. | doc |
| P27 | One `draw(el, small)` per design; redraws on resize; same code fills the full view, the All-grid card and the `?thumb` view. In `small` mode ticks thin out and value/segment labels drop to avoid overlap, text staying ≥ 12px. | doc |
| P28 | Page `<header>` is one slim line with the numbered question; one title per chart, no subtitle, no caption under the chart; bottom-right reserved for the build.py feedback pill. View padding keeps axis labels clear of the bottom-left pill. | doc |

## 6. Open — assumed calls to confirm

- [ ] P19: Is the "rideable month" line at 20 good days/yr right, or should it be weekends-only (encoding O1)?
- [ ] P20: Keep design 5 (Good vs Wet) as the fifth design, or drop it for a fifth ranking variant? It leans on Q5.
- [ ] P21: Design 4 as overlaid year lines + spread band, or small multiples (one mini-chart per year)? Settle in `viz-idiom` (O2).
- [ ] P22: Design 2 stack order — Good at the bottom (chosen) vs a fixed failure-first order?
- [ ] P18/P16: The specific neutral greys for the year ramp (`#b9bdc1`→`#1c1c1a`) read as a clean newest-darkest ramp — confirm the exact lightness steps.
- [ ] Titles: "Why each month falls short", "Every day by outcome, 2012–2015", "Is each month steady year to year?", "Good days up, wet days down" — confirm wording (design 1 "Good riding days per month" is the headline).
- [ ] Calendar month boundaries use non-leap day-of-year starts for the gridlines/labels (a ~1-day shift in leap-year 2012); acceptable for month ticks?

## 7. Feedback

Autonomous rerun: no live user ratings were collected (there is no user in the loop this run). The winner is the orchestrator's call, standing in for the user, and follows the chosen design in `docs/encoding.md` (design A, Months); it is marked **assumed** so the user can override it with the feedback pill later. The pill is inlined and ready — a real user reacts by rating closeness and tagging issues, which `viz-iterate` would then read from `feedback.md`.

| Round | Design | Closeness | Status | Issues |
|---|---|---|---|---|
| 1 | 1 Months | ★ (orchestrator pick) | | — |
| 1 | 2 Why not | — | kept as detail | answers *why*, not *which* |
| 1 | 3 Calendar | — | | counting by eye is hard |
| 1 | 4 Years | — | kept as detail | answers T3 (reliability), secondary |
| 1 | 5 Good vs Wet | — | | splits attention over two magnitudes |

## 8. Outcome

| P | decision | source |
|---|---|---|
| P29 | **Chosen: design 1 (Months).** Vertical good-days bars in calendar order with the dashed "rideable ≈ 20" rule answer T1 — compare one magnitude across twelve known months and find the peak — on aligned length, the most accurate channel; Dana reads the May–Sep season in one glance. | assumed |
| P30 | **Mixed in:** the outcome split from design 2 and the per-year spread from design 4 are carried as the *linked detail* shown when a month is selected (the round-2 idiom), not as separate headlines. | assumed |
| P31 | **Why the others lost:** 2 Why not — only the bottom stack layer is aligned, so month heights don't compare; it answers *why a month fails*, a drill-down, not the season pick. 3 Calendar — runs and year-consistency read well but counting good days by eye is imprecise. 4 Years — answers the secondary reliability task T3, not the primary compare; becomes the detail. 5 Good vs Wet — elegant and it previews the Q5 fallback need, but asking the eye to read two opposed magnitudes at once is slower than the single clean ranking. | assumed |

## 9. Idiom round (round 2)

_(empty — filled in step 7)_

## 10. Link round (round 3)

_(empty — filled in step 8)_
