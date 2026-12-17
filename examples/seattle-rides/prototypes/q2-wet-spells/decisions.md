# Prototype decisions: Q2: When rain cancels a ride, how long does it last?

**Status:** round 1. static designs

Five static D3 designs, each a different answer to the primary task T2 — *summarize the distribution of wet-spell lengths by month*, and in particular the two shares the postponement decision rests on: the spells that are over after **1 day** and the spells that last a **week or more**. This record lets the folder be reused without the conversation. Sources: **doc** (a block doc in `docs/`), **data** (read from the verified spell data in `q2_data.js`), **assumed** (my call where neither docs nor data decide), **user** (none yet — autonomous run).

## 1. Domain situation

Stakeholder **Priya**, the volunteer ride coordinator of a ~40-member Seattle cycling club (`docs/domain-situation.md`, persona S1). The question chosen is **Q2** — when a ride is rained out, how long does the wet spell last — because its real need is the recurring same-evening decision: postpone a rained-out Saturday by a **day** or by a **week**, and how many spare dates to hold per month. Tone: neutral and practical; state quantities, flag the thin monthly samples, don't dramatize.

| P | decision | source |
|---|---|---|
| P1 | Audience is one non-statistical reader (Priya) deciding in a few minutes; each design carries a single plain-language message, labels sit on the marks, no legend where a direct label fits. | doc |
| P2 | Tone neutral and practical: print the whole-count `n` so small months are not read as certain, flag the thin tails. | assumed |

## 2. Data abstraction

NOAA Seattle daily weather, 2012–2015 (1,461 days). A **wet spell** is a run of consecutive days with measured rain (`precipitation` > 0); its `length` is the day count. 204 spells over the four years; each spell is assigned to the month of its start date.

| P | decision | source |
|---|---|---|
| P3 | Wet spell = run of consecutive days with `precipitation` > 0; `length` = number of days (raw 1–19). | doc (data abstraction) |
| P4 | A spell belongs to the month of its `spell_start` (15 of 204 cross a month boundary, none a year). | doc (data abstraction I7) |
| P5 | 204 spells; monthly shares (designs 1, 4) computed from `spellTable` counts and from `spells`, never hard-coded. | data |
| P6 | Length binned into four ordinal classes: 1 / 2–3 / 4–6 / 7+ days — the thresholds of the "day vs week" decision. | doc (encoding.md) |
| P7 | Key facts quoted or encoded, all from the data: July **78%** of spells over after 1 day and **0%** reach a week; November **24%** last 7+ days; longest runs 19 d (Dec 2012), 18 d (Feb 2014), 14 d (Mar 2012, Nov 2015). | data |

## 3. Task abstraction

**Primary task T2:** *summarize* the *distribution* of wet-spell `length` by `month`, surfacing the share over after 1 day and the share lasting a week or more (`docs/task-abstraction.md`). The five designs are five different answers to that one task, spanning the encoding families the task widens into (composition, distribution, tables, change-over-time).

| P | decision | source |
|---|---|---|
| P8 | T2 is answered by putting the two decision shares (over-in-1-day, 7+-days) where they can be read directly, by month. | doc (task abstraction) |
| P9 | Design 1 (100% stacked shares) is the chosen headline design — it puts both decision shares on the aligned ends of each bar; the other four are alternative answers for comparison, not restyles. | doc (encoding, chosen A) |

## 4. Encoding

| # | Design | Marks | Strongest channel | Other channels | Best for | Trade-off | Principles |
|---|---|---|---|---|---|---|---|
| 1 | 100% stacked bars of spell-length classes | stacked bar segments (area) per (month, class) | aligned length — the two decision shares on each bar's ends | luminance (class, sequential blues); position x (month) | reading the over-in-1-day share (bottom) against the 7+-days share (top), per month | the middle two classes share no baseline, and a small month (n=9) looks as certain as a big one | Effectiveness: both decision shares on aligned length; Weber: only the bottom and top layers share a baseline; Expressiveness: sequential blues encode the ordered length classes; Gestalt proximity: one bar per month |
| 2 | Strip plot of every spell | one point per spell (204) | position y (spell length) | position x (month band); seeded jitter to split ties | showing every spell and the long outliers (19, 18, 14 days) in context | the shares must be estimated by eye, not read | Expressiveness: length on position y; Pop-out: the tall outliers are seen before any search; Gestalt proximity: a month's points share a band |
| 3 | Heat table month × length class | cell per (month, class) with the count printed | text — the exact count | luminance (sequential blues by count) | the honest small monthly totals, cell by cell | comparing shares across months (rows of different totals) is hard; close counts are weak on luminance | Effectiveness: the exact value as text, not estimated from colour; Stevens: luminance only ranks, so the number is printed; Expressiveness: sequential blues for the ordered counts |
| 4 | Survival curves per season | one line per season (4) | position — share on y against day on x | hue/luminance (season, ordered blues); direct end labels | answering "after how many days is a spell usually over", by season | the four years give thin tails, so the long-day end rests on few spells | Effectiveness: share and day both on position; Gestalt continuity: each season reads as one curve; Gestalt connection: the line binds a season's points |
| 5 | Timeline of spells across four years | one horizontal bar per spell on a date axis | position x (calendar time) | length (duration); luminance (length class); position y (month band) | marking where the long spells sat in real time (Dec 2012 = 19 days) | short spells are thin ticks; counts and shares cannot be read off | Expressiveness: real time on a continuous position axis; Pop-out: the long dark bars stand out; Gestalt proximity: a month's spells share a row |

Cross-design decisions:

| P | decision | source |
|---|---|---|
| P10 | All colours from `docs/colors.md`: spell-length classes use the ordinal blues (#C6DBEF, #6BAED6, #2171B5, #08306B); single-series spell marks (strip points, timeline bars) use the wet blue #0072B2; heat-table cells use `d3.interpolateBlues` on 0–max count. No colour invented. | doc (colors.md) |
| P11 | `month` on x in calendar order Jan → Dec, never sorted by value (shared contract across Q1/Q2). | doc (shared-encoding.md) |
| P12 | Length classes 1 / 2–3 / 4–6 / 7+ days, stacked bottom → top short → long (1 day at the bottom, 7+ at the top). | doc (encoding.md) |
| P13 | The whole-count `n` is printed above each 100% bar (design 1), so the differing month totals are not hidden. | doc (encoding.md) |
| P14 | Seasons for the survival curves: Winter Dec–Feb, Spring Mar–May, Summer Jun–Aug, Autumn Sep–Nov. | assumed |
| P15 | Strip-plot points use a seeded (deterministic) jitter within each month band to separate ties at 1–2 days. | assumed |
| P16 | Survival share = fraction of a season's spells with `length` ≥ k (100% at day 1, decaying), computed from `DATA.spells` per season. | assumed |
| P17 | Timeline uses the month band for y and a continuous 2012–2015 date axis for x; bars coloured by length class so longer = darker. | assumed |
| P18 | All text ≥ 12px at full size and in the All grid; every chart fills most of the viewport and resizes with the window. | doc (build rules) |

## 5. Build

| P | decision | source |
|---|---|---|
| P19 | D3 v7.9.0 only, as a pinned jsDelivr script tag that `build.py --vendor` swaps for the vendored offline copy; no other library. | doc |
| P20 | One self-contained `index.html`: `const D` of five `{short,title,draw}`, `let cur`, `window.show(i)`; hash routing (`#n` opens design n, `#all` the grid), keys 1–5 switch and 0 opens the grid; each nav button and All-grid card carries `data-design` for the feedback pill. | doc (page contract) |
| P21 | IBM Plex Sans; quiet #FAFAF9 background, light gridlines, no chart borders; tooltips on marks; first render inside `document.fonts.ready`. | doc |
| P22 | Scale domains read from the data via `d3.max`/`d3.extent`: spell-length axis 1 → 19, count scale 0 → 11, timeline 2012-01-01 → 2015-12-31. | doc / data |

## 6. Open

Assumed calls for the user to confirm:

- [ ] P2: tone — print `n` and flag thin tails rather than smoothing the small months.
- [ ] P14: the season grouping (Winter Dec–Feb, Spring Mar–May, Summer Jun–Aug, Autumn Sep–Nov) for the survival curves.
- [ ] P15: a seeded jitter within each month band in the strip plot to separate ties.
- [ ] P16: survival defined as the share of a season's spells still going (`length` ≥ k) after n days.
- [ ] P17: the timeline's month-band y-axis and length-class colouring (vs a single stacked lane).
- [ ] P23: **the chosen winner — design 1 (100% stacked shares)** — is the orchestrator's pick, not a user rating; confirm it, or rate the five designs with the feedback pill to change it

## 7. Feedback

Autonomous round — no user ratings yet; the feedback pill writes `feedback.md`, whose rows are copied here with the round number once the user reacts.

| Round | Design | Closeness | Status | Issues |
|---|---|---|---|---|
| 1 | 1 Stacked shares | — | | — |
| 1 | 2 Strip plot | — | | — |
| 1 | 3 Heat table | — | | — |
| 1 | 4 Survival curves | — | | — |
| 1 | 5 Timeline | — | | — |

## 8. Outcome

No user ratings this run (viz-auto), so the winner is the orchestrator's pick standing in for the user: the design `viz-integrate` would select — the one whose **Best for** matches T2 most directly (`docs/encoding.md` chose the same design A). Marked **assumed**; the user can override it with the feedback pill.

| P | decision | source |
|---|---|---|
| P23 | **Chosen: design 1 (100% stacked shares).** The postponement decision is binary at two thresholds — move a ride a day or a week — so the encoding puts exactly those two shares on the aligned ends of each month's bar: Priya reads "in July 78% of spells are over after one day and none last a week; in November about a quarter last a week or more". The `n` above each bar warns where a share rests on few spells. | assumed |
| P24 | **Runner-up: design 4 (Survival curves by season).** It answers "after how many days is a spell usually over" directly and is steadier (40–58 spells per season vs 9–26 per month), but it drops the month — the planning unit — to a season, so it reads as the coarser on-demand view, not the headline. | assumed |
| P25 | **Mixed in (carried as round-2 idioms, per `docs/idioms.md`):** the season roll-up that design 4 shows (aggregate-on-demand Month·Season switch, to steady the small months — design 1's stated weakness) and the actual spells behind a bar that designs 2/5 show (details-on-demand list, longest first). Not extra static designs. | assumed |
| P26 | **Why the others lost:** 2 Strip plot — shows every one of the 204 spells and the long outliers, but the planner must estimate the decision shares by eye. 3 Heat table — honest about the small monthly counts but makes the cross-month *share* comparison (rows of different totals) hard. 5 Timeline — locates the long spells in real time (Dec 2012 = 19 days) but doesn't summarise the per-month distribution the decision needs; it becomes on-demand context. | assumed |

## 9. Idiom round (round 2)

Interactive prototype of the chosen design 1 (100% stacked shares), in `interactive.html`. It adds exactly the three idioms `docs/idioms.md` §T2 calls for — select, aggregate-on-demand, details-on-demand — and nothing idioms.md marks "not needed" (no filter, no zoom, no re-sort). The base chart is design 1's `draw` unchanged: one full-height bar per month (Jan→Dec), segments the four length classes as share summing to 100%, stacked short→long bottom→top, sequential blues, `n` above each bar, class labels direct on the last bar.

| P | idiom → what it does | source |
|---|---|---|
| P27 | **select** — click a month bar → that month becomes the shared selection, shown with a `#1C1C1A` outline around the whole bar (not a new hue); click it again or click empty space to clear. Hover a segment → tooltip with the class, the count and the share (e.g. "7+ days · 4 spells · 24%"). | doc (idioms §T2) |
| P28 | **aggregate on demand** — a Month · Season segmented toggle. In Season mode the 12 month bars become 4 (Winter Dec–Feb, Spring Mar–May, Summer Jun–Aug, Autumn Sep–Nov, kept in calendar order); class counts are **summed per season** and shares recomputed as class-count / season-total (never a mean of monthly shares); `n` above each bar is the season's spell total (53/58/40/53). This steadies design 1's weakness — shares resting on 9–26 spells per month. | doc (idioms §T2) |
| P29 | **details on demand** — a side panel lists the selected month's (or season's) spells from `DATA.spells`: start date, length in days, total mm, sorted **longest first** (e.g. Dec → Dec 9 2012, 19 days, 117.6 mm). Clears to a hint when nothing is selected. Gives the real cases behind a "7+ days" share before the planner trusts it. | doc (idioms §T2) |

**Idiom weakness:** the season switch changes the x-axis from 12 months to 4 seasons, so the shared month order with T1 breaks while Season mode is on. A month selection therefore maps to its season on the switch (and is kept as the canonical month so it survives the switch back), and the detail panel follows — screenshot-checked: Dec selected → Winter outlined, panel re-lists Winter's 53 spells longest first.

No user reaction this run (viz-auto): the three idioms' behaviour was screenshot-checked by the orchestrator (base, month-selected + spell list, season mode with the selection mapped to its season), not rated by the user — marked **assumed**.

## 10. Link round (round 3)

One throwaway prototype (`../link.html`) of the cross-view coordination between this question's chosen design (design 1, 100% stacked spell-length bars) and Q1's chosen design (design 1, range dot plot) — so the connection can be seen before it is productionised. Not the shipped dashboard: no live data, no app states. The story runs Q1 → Q2: Priya picks a good riding month in the top chart, then reads how long rain lasts in that month in this one below. Both draws are reused unchanged; the only addition is the link. No round-2 idioms are carried in (no Month·Season toggle, no spell list) — this page is only about the shared `month` link.

| P | decision | source |
|---|---|---|
| P30 | Questions linked: **Q2 (how long wet spells last) ↔ Q1 (good riding months)**, stacked vertically (Q1 top, Q2 below) so both month x-axes run Jan → Dec in alignment. | doc (idioms.md Facet→coordinate; shared-encoding.md) |
| P31 | Shared dimension = **`month`** (shared selection: click a month bar in either chart). This is the linkable dimension the shared-encoding contract names. | doc (shared-encoding.md Linkable dimensions) |
| P32 | Coordination = one global `selectedMonth` + **linked highlighting both ways**: selecting a month in either chart emphasises that same month in BOTH (a `#1C1C1A` outline + faint wash, drawn identically in each) and fades the other eleven to context grey `#D3D3CE`; cleared by clicking it again, clicking empty space, or Escape. | doc (idioms.md) / assumed (the de-emphasis treatment) |
| P33 | A single shared month x-scale — same left/right margin, same band padding in both charts — is the alignment contract that makes the link legible (the 12 bands sit at the same x top and bottom). | doc (shared-encoding.md shared `month` encoding) |
| P34 | A quiet shared caption appears on selection, factual only (e.g. "July — 28.3 good days/yr · most wet spells over in a day"), computed from Q1's `goodTable.mean` and this month's largest `spellTable` class; no verdict words. | assumed |
| P35 | No user reaction this run (viz-auto): the orchestrator screenshot-checked the link — base, Jul selected (outlined in both charts, others faded, caption set), and cleared — confirmed the month bands are vertically aligned across both charts and the selection fires both ways, with no console errors. | assumed |
