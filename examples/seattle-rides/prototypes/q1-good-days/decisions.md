# Prototype decisions: Q1: Which months give the most good riding days?

**Status:** round 1. static designs

Five static D3 designs, each a different answer to T1 (compare months by typical good-day count and judge how sure each month is), for Priya to react to. Values are inlined verbatim from `q1_data.js` (`DATA.goodTable`), never recomputed on the page. Colours, month order and scale domains come from the block docs in `examples/seattle-rides/docs/`.

## 1. Domain situation

| P | decision | source |
|---|---|---|
| P1 | User is Priya, volunteer ride coordinator of a ~40-member Seattle cycling club, planning the season's long weekend rides in one ~30-minute January sitting; no stats background, reads a calendar and a simple chart | doc |
| P2 | The season calendar is built on this question, so the page must let her compare months and find the top ones at a glance | doc |
| P3 | Tone: a calm planning aid in calendar order; no urgency or alarm marks, no "pick this" prompt | doc |

## 2. Data abstraction

| P | decision | source |
|---|---|---|
| P4 | Window 2012–2015 (4 years); the unit is the month × year cell, 48 in all; `good_days` = count of good days per (year, month) | doc |
| P5 | A good riding day = dry (0 mm precip) and daytime high ≥ 10 °C | doc |
| P6 | Counts and means are taken verbatim from `DATA.goodTable` (e.g. Jul mean 28.25), not recomputed in the browser | data |
| P7 | `good_days` ranges 0–31; the axis max is read from the data via `d3.max` (= 31), never hard-coded | data |
| P8 | The raw 1,461 days (`DATA.days`, class good/cold/wet) feed only the calendar heatmap (design 5) | doc |

## 3. Task abstraction

| P | decision | source |
|---|---|---|
| P9 | Primary task T1 = compare + extremes: compare months by typical `good_days` and their spread across the 4 years, and find the top months | doc |
| P10 | Folded-in secondary (Q3): locate the odd year per month (e.g. Dec 2014 = 9 while the other three years are 0) | doc |
| P11 | Which year is which is a secondary detail, left to interaction (viz-idiom), not shown as a channel in the static views | doc |

## 4. Encoding

| # | Design | Marks | Strongest channel | Other channels | Best for | Trade-off | Principles |
|---|---|---|---|---|---|---|---|
| 1 | Range dot plot (chosen) | 4 points + a min–max range line + a mean tick per month | position y on a common 0–31 scale | month → x band; year → horizontal offset within the band; range → line length | seeing the typical month and its worst year together on one aligned scale (Jul worst year 24 still beats Jun's typical 20.75) | does not say which year is which | Effectiveness: the compared count is on aligned position; Expressiveness: ordered good_days on an ordered channel; Gestalt proximity: a month's points share one band; Gestalt connection: the range line ties a month's four years |
| 2 | Mean bars with year points | one mean bar per month + 4 year points overlaid | length from 0 (mean) | month → x band; year → position of the overlaid points | "how much of the month is rideable" — the zero-based bar gives the share of ~30 days | the bar dominates; the spread reads second | Effectiveness: mean on length from a common baseline; Weber: zero baseline keeps every bar comparison small; Gestalt similarity: all marks in the good-day hue; Stevens: magnitude on length, not area |
| 3 | Heat table month × year | one cell per (month, year) with the count printed | luminance (sequential orange) + the printed number | month → x; year → y | reading the exact count and locating the odd year (Dec 2014 = 9) at a glance | comparing two similar months is a weak luminance judgement | Expressiveness: ordered count on an ordered luminance ramp; Pop-out: the darkest cells draw the eye to the best months; Gestalt similarity: a row/column reads as one year/month; Effectiveness: the printed number rescues luminance's low accuracy |
| 4 | Cycle plot | a 4-point line (2012→2015) + a month-mean reference line, per month panel | position y on a shared 0–31 scale | month → panel order on x; year → position within the panel | each month's year-to-year trend and whether it is climbing or steady | 12 small panels give little room to compare non-adjacent months | Expressiveness: time on an ordered within-panel axis; Gestalt continuity: the line reads the 2012→2015 path; Gestalt proximity: each panel is one month; Effectiveness: values on a shared position scale |
| 5 | Calendar heatmap | one cell per day, coloured by class | hue (good / cold / wet) | year → row; day-of-year → x | the actual runs of good days behind the counts, and where wet spells sit | precise counts must be eyeballed from density | Expressiveness: categorical day-class on hue (identity channel); Gestalt similarity: same hue = same kind of day; Pop-out: orange runs stand out against blue; Gestalt proximity: a year is one row |

| P | decision | source |
|---|---|---|
| P12 | Colours copied from docs/colors.md; single-series good-day marks (designs 1, 2, 4) use the good-day orange `#E69F00`, mean/reference lines use `ref` grey `#6B6B66` | doc |
| P13 | The calendar (design 5) uses the three day-class hues: good `#E69F00`, cold `#C9CED6`, wet `#0072B2` | doc |
| P14 | The heat table (design 3) uses the `good_days` sequential orange scale `interpolateRgb("#FFF4DD","#B36F00")`, domain [0, 31] | doc |
| P15 | Month on x runs Jan → Dec, all 12 months, calendar order, never sorted by value | doc |
| P16 | The `good_days` axis runs 0 → `d3.max` (31), computed from the data, never hard-coded | doc |
| P17 | All text ≥ 12px everywhere, including the compact All-grid cards and the `?thumb` thumbnail | doc |
| P18 | A small horizontal offset per year separates tied points in designs 1 and 2 (e.g. Apr 2014/2015 both 17) | assumed |
| P19 | The year points on the mean bar (design 2) are filled the darker ramp orange `#B36F00` so they read on the `#E69F00` bar | assumed |
| P20 | Designs 1 and 2 carry direct mean-value number labels, placed above the top year point so they never overlap a mark | assumed |
| P21 | Heat-table cell text is white when the count is above half the max, else dark ink, for contrast on the orange ramp | assumed |
| P22 | Inline mini-keys ("one year", "4-year mean", "2012 → 2015", "month mean") are used instead of separate legend blocks | assumed |
| P23 | The calendar places each day by its real day-of-year; month boundary lines and labels use the non-leap cumulative day counts | assumed |
| P24 | No "rideable ≈ N days" reference band or line is drawn — it would pre-empt the choice the chart is for | doc |

## 5. Build

| P | decision | source |
|---|---|---|
| P25 | D3 v7.9.0 only, loaded from a pinned jsDelivr tag (build.py vendors it offline); no other library, no bundler | doc |
| P26 | IBM Plex Sans via Google Fonts; the first render runs inside `document.fonts.ready` so text measures correctly | doc |
| P27 | One-page framework: `D` = [{short, title, draw}], `cur`, `window.show(i)`; nav buttons and All-grid cards carry `data-design` (1-based); keys 1–5 switch, 0 shows All; `#n` / `#all` route via the hash | doc |
| P28 | One `draw(el, small)` per design, re-run on resize; `small=true` renders the compact All-grid card and the thumbnail (ticks/labels thinned, text kept ≥ 12px) | doc |
| P29 | Tooltips on marks (a floating div); light gridlines; the chart sits transparent on the `#FAFAF9` page, no chart borders | doc |
| P30 | `DATA` is inlined verbatim from `q1_data.js`; feedback.js is inlined so the pill sits bottom-right while the nav pill sits bottom-left | doc |

## 6. Open

- [ ] P18: horizontal offset per year to separate tied points (designs 1, 2)
- [ ] P19: year points on the mean bar drawn in the darker ramp orange `#B36F00`
- [ ] P20: direct mean-value labels on designs 1 and 2, placed above the top point
- [ ] P21: heat-table text goes white above half the max count
- [ ] P22: inline mini-keys instead of legend blocks
- [ ] P23: calendar day position by real day-of-year, month labels from non-leap day counts
- [ ] P31: **the chosen winner — design 1 (Range dot plot)** — is the orchestrator's pick, not a user rating; confirm it, or rate the five designs with the feedback pill to change it

## 7. Feedback

Autonomous run (viz-auto): no user ratings yet. Closeness is the user's call, left blank below; the feedback pill writes `feedback.md`, which gets copied here with the round number. No winner is marked here.

| Round | Design | Closeness | Status | Issues |
|---|---|---|---|---|
| 1 | 1 Range dots | — | | — |
| 1 | 2 Mean bars | — | | — |
| 1 | 3 Heat table | — | | — |
| 1 | 4 Cycle plot | — | | — |
| 1 | 5 Calendar | — | | — |

## 8. Outcome

No user ratings this run (viz-auto), so the winner is the orchestrator's pick standing in for the user: the design `viz-integrate` would select — the one whose **Best for** matches T1 most directly (`docs/encoding.md` chose the same design A). Marked **assumed**; the user can override it with the feedback pill, and `viz-iterate` would re-read it.

| P | decision | source |
|---|---|---|
| P31 | **Chosen: design 1 (Range dot plot).** It answers T1 directly — compare months *and* judge how sure each month is — by putting the 4-year points, the min→max range and the mean tick on one aligned 0–31 position scale, the most accurate magnitude channel. Priya reads "July is the peak (mean 28.2) and even its worst year, 24, beats June's typical 20.75" straight off the picture. | assumed |
| P32 | **Runner-up: design 2 (Mean bars with year points).** It answers the "how many" half on zero-based length, but pushes the year-to-year spread into second place; the dot plot carries both at once. | assumed |
| P33 | **Mixed in (carried as round-2 linked detail, not a separate headline):** year *identity* on hover/select (design 1's stated weakness — it doesn't say which year is which), the odd-year read that design 3's heat table shows well (e.g. Dec 2014 = 9), and the day strip behind a month's count (design 5's raw days). These become the idioms in `docs/idioms.md`, not extra static designs. | assumed |
| P34 | **Why the others lost:** 3 Heat table — finds the odd year but turns the month comparison into a luminance judgement, which is weak for "which months are best". 4 Cycle plot — shows each month's year-to-year trend well but reads the ranking across months less directly than one aligned dot row. 5 Calendar heatmap — shows the real runs of good days but counting a month's total by eye is imprecise; it becomes the on-demand detail. | assumed |

## 9. Idiom round (round 2)

One interactive prototype of the chosen design (`interactive.html`), implementing exactly the four idioms `docs/idioms.md` T1 lists — nothing added (no zoom, re-sort or separate year filter, which T1 marks "not needed"). Hover names a year; click follows one year across all 12 months (linked highlighting); click a month to select it (shared selection, the dimension that will link to T2's view); the selected month opens its days as a 4-year strip (details on demand). State is held in two variables (`selYear`, `selMonth`) and the whole view re-renders on each change, so the idioms compose.

| P | idiom → what it does | source |
|---|---|---|
| P35 | select (hover a year point) → floating tooltip with the 4-digit year and its good-day count for that month | doc |
| P36 | select (click a year point) → linked highlighting within the view: that year is emphasised in every month (full orange + a select-outline ring + an orange path connecting it across the 12 months), the other three years fade to context grey `#D3D3CE` (range line & mean tick fade too); a second click, a click on empty space, or Escape clears it | doc |
| P37 | select (click a month band) → shared selection on `month`: a subtle dashed band/outline behind the month using `COLORS.select #1C1C1A` (an outline, no new hue); clicking the month again or Escape deselects | doc |
| P38 | details on demand (the selected month opens its days) → a strip below the chart, one row per year (4 rows, labelled 2012–2015), each day a cell coloured by day class (good `#E69F00` / cold `#C9CED6` / wet `#0072B2`), from `DATA.days` filtered to the month; clears when the month is deselected | doc |

**Idiom weakness:** linked highlighting of a year adds a second reading (follow one year) on top of the first (compare months), and while a year is selected the three faded years make the spread harder to judge — so clearing is made easy and obvious (second click, click empty space, or Escape, with a persistent status line naming what is selected and how to clear it).

No user reaction this run (viz-auto): the four interactions were screenshot-checked by the orchestrator (base, year-selected, month-detail, cleared — all render with no console errors), marked **assumed**; the user can react with the feedback pill.

## 10. Link round (round 3)

One throwaway prototype (`../link.html`) of the cross-view coordination between this question's chosen design (design 1, range dot plot) and Q2's chosen design (design 1, 100% stacked spell-length bars) — so the connection can be seen before it is productionised. Not the shipped dashboard: no live data, no app states. The story runs Q1 → Q2: Priya picks a good riding month here, then reads how long rain lasts in that month below. The two draws are reused unchanged; the only addition is the link. No round-2 idioms are carried in (no year-follow, no day strip) — this page is only about the shared `month` link.

| P | decision | source |
|---|---|---|
| P39 | Questions linked: **Q1 (good riding months) ↔ Q2 (how long wet spells last)**, stacked vertically (Q1 top, Q2 below) so both month x-axes run Jan → Dec in alignment. | doc (idioms.md Facet→coordinate; shared-encoding.md) |
| P40 | Shared dimension = **`month`** (shared selection: click a month band in either chart). This is the linkable dimension the shared-encoding contract names. | doc (shared-encoding.md Linkable dimensions) |
| P41 | Coordination = one global `selectedMonth` + **linked highlighting both ways**: selecting a month in either chart emphasises that same month in BOTH (a `#1C1C1A` outline + faint wash, drawn identically in each) and fades the other eleven to context grey `#D3D3CE`; cleared by clicking it again, clicking empty space, or Escape. | doc (idioms.md) / assumed (the de-emphasis treatment) |
| P42 | A single shared month x-scale — same left/right margin, same band padding in both charts — is the alignment contract that makes the link legible (the 12 bands sit at the same x top and bottom). | doc (shared-encoding.md shared `month` encoding) |
| P43 | A quiet shared caption appears on selection, factual only (e.g. "July — 28.3 good days/yr · most wet spells over in a day"), computed from `goodTable.mean` and the month's largest `spellTable` class; no verdict words. | assumed |
| P44 | No user reaction this run (viz-auto): the orchestrator screenshot-checked the link — base, Jul selected (outlined in both charts, others faded, caption set), and cleared — confirmed the month bands are vertically aligned across both charts and the selection fires both ways, with no console errors. | assumed |
