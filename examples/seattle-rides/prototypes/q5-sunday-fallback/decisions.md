# Prototype decisions: Q5: If Saturday is rained out, how often is Sunday good?

| | |
|---|---|
| **Status** | round 1. Run unattended (viz-auto): every call that no block doc or data decides is **assumed**; nobody has rated these designs yet. |

## 1. Domain situation

**Read-back** (written after reading `docs/domain-situation.md`, `data-abstraction.md`, `task-abstraction.md`, `encoding.md`, `colors.md`, `shared-encoding.md`, before any design):

- **Persona and moment of use:** Dana, 46, a hospital nurse who volunteers as coordinator of a ~60-member cycling club. She reads simple bar and line charts and a calendar, nothing statistical. Two moments: the evening after a Saturday ride was cancelled, deciding whether "we ride Sunday instead" is a promise she can make; and at a laptop, writing the rain-out rule for the season.
- **Real need behind the question:** decide whether to promise a Sunday fallback, and in which season. (The domain doc says "per month"; the task doc moved it to seasons because five months have 3 or fewer cases and July has none.)
- **Conclusion the chart must let her reach:** after a rained-out Saturday, Sunday is good only about 26 % of the time overall (16 of 61); in Dec–Feb it is 9 % (2 of 23), so the promise is poor in winter; the summer figure (4 of 6) rests on just 6 cases and must not look as solid as the others.
- **Charts she cannot read:** box plots, ECDFs, violins, radial charts, interval charts and error bars, and anything that needs statistics vocabulary. Counts in her own words ("2 of 23") are fine.
- **Primary task as {action, target}:** T5b: identify, then compare, the conditional share (good Sundays among rained-out Saturdays) per season, each read with the count behind it. Discover (verify), lookup, query identify then compare.

| # | Decision | Source |
|---|---|---|
| P1 | Main question is Q5 and the primary task is T5b (identify the overall share, then compare four seasons with the counts). | doc |
| P2 | Persona is Dana (S1); Sam (S2) only reads the published numbers, which are printed on the marks. | doc |
| P3 | The page headline is the question as written in the domain doc, numbered Q5, on one slim line; each design has one title built from numbers computed in the page script. | doc |
| P4 | Tone: neutral quantities, no judging words ("good Sunday" is the domain's defined term, not an opinion). | assumed |

## 2. Data abstraction

Key numbers shown by the designs, all computed from `data.csv` (script in the scratchpad, and recomputed by the page itself from the 61 inlined weekends):

| Season (Saturday's month) | Rained-out Saturdays (n) | Good Sundays (k) | Share |
|---|---|---|---|
| Dec–Feb | 23 | 2 | 9 % |
| Mar–May | 16 | 4 | 25 % |
| Jun–Aug | 6 | 4 | 67 % |
| Sep–Nov | 16 | 6 | 38 % |
| All | 61 | 16 | 26 % |

Of 208 weekends (Saturday paired with the next day), 61 have a rained-out Saturday (precipitation of 1 mm or more). Shares are rounded to whole percent (37.5 % shows as 38 %, 66.7 % as 67 %, 26.2 % as 26 %).

| # | Decision | Source |
|---|---|---|
| P5 | Items: the 61 weekends whose Saturday was rained out (`sat_rained_out`), grouped by `season` of the Saturday's month; the base of every share is rained-out Saturdays, never all weekends. | doc |
| P6 | "Sunday good" is the full good-day definition (precipitation under 1 mm, `temp_max` of 10 °C or more, wind under 6 m/s), giving 16 of 61 = 26 %. The looser "Sunday not rained out" reading (22 of 61, 36 %) is not drawn. | doc |
| P7 | Season mapping Dec–Feb, Mar–May, Jun–Aug, Sep–Nov, in that order; December joins the following January and February. | doc |
| P8 | The numbers on the page were checked against the docs: 61 and 16 overall, 2/23, 4/16, 4/6, 6/16 by season, 208 weekends. They match `data-abstraction.md` section 4 and `encoding.md`. | data |
| P9 | The page's legend and axis text spell out the good-day rule in plain words ("dry, 10 °C or more, calm") so Dana does not read "good" as "not raining". | assumed |

## 3. Task abstraction

- **Main task (T5b):** identify the overall share, then compare the four seasonal shares, with each count (`k of n`) in view. Verify "if Saturday's out, Sunday usually saves it".
- **Secondary:** judge how solid each share is (the thin summer bar). The task doc tests it as "only the winter figure is clearly low and the summer one rests on 6 cases".
- **Derived attributes:** `sun_good_share` per season and `season` itself, both already defined in the docs; nothing new added.

| # | Decision | Source |
|---|---|---|
| P10 | Every design must show, together: the overall 26 % (16 of 61), the four seasonal shares, `k of n` per season, and the thin-evidence flag on Jun–Aug. | doc |
| P11 | No month-level view and no per-year view: the task doc moved Q5 from months to seasons because of the case counts. | doc |

## 4. Encoding

| # | Design | Marks | Strongest channel | Other channels | Best for | Trade-off | Principles |
|---|---|---|---|---|---|---|---|
| 1 | Bars: one bar per season, `k of n` under it, overall line | aggregate bar, plus one dashed reference line | length from a zero baseline on the fixed 0–100 % scale | season → x position; n → printed text and a hatch + dashed outline under 10 cases; overall share → dashed line | comparing the four shares against the overall 26 % (identify, then compare); the shape most like the month view of Q1 | n is only text, so a 67 % bar still looks tall and solid even though it is hatched | Effectiveness: share on aligned length from zero; Accuracy: values printed on the marks; Pop-out: the hatched bar is the odd one out, which is the intent; Gestalt proximity: each `k of n` sits under its bar; Gestalt continuity: the dashed line reads across all four bars |
| 2 | Squares: one square per rained-out Saturday, good Sundays filled from the bottom | one square per item (unit chart / waffle) | count of filled squares in an aligned stack of 4 columns | season → block position; n → stack height and printed text; flag → dashed frame; share → printed % above the stack | showing how few weekends stand behind a share (the winter claim "2 of 23" and the summer "4 of 6" are countable by eye) | comparing shares across stacks of different height is the hard part: the fill fraction is the share, not a length on a shared scale | Expressiveness: one mark per weekend, so n is the number of marks; Weber: the 2-high summer stack is visibly small next to the 6-high winter stack; Gestalt proximity and similarity: good squares group at the base, same fill; Stevens: counting squares avoids judging area; Gestalt enclosure: the dashed frame marks thin evidence |
| 3 | Cells: a fixed 0–100 % column per season, cut into one cell per rained-out Saturday, good cells filled from the bottom | aggregate column made of unit cells, plus a dashed reference line | length from a zero baseline on the fixed 0–100 % scale (the filled part) | season → x position; n → number and thickness of cells, plus printed text; flag → dashed frame; overall share → dashed line | reading the share on the same scale as Q1 and seeing from the cell size how few cases a bar rests on (the 6-case column has 6 chunky cells, the 23-case column 23 thin ones) | the empty 100 % remainder is drawn too, so the columns are all full height and the eye must find the fill line; cell size is a weaker cue to n than a stack height | Effectiveness: share as length of the filled part on a common 0–100 % baseline; Expressiveness: cell count equals n; Weber: cell thickness changes visibly between 6 and 23; Gestalt similarity: filled cells share one hue and outline; Pop-out: the chunky dashed-frame column stands out |

**Upstream-fit** (domain, persona, task, data), per design:

- **Design 1, Bars.** Domain: yes, it shows the promise per season against the overall 26 %. Persona: yes, a bar chart with numbers printed, the form she reads. Task: yes, identify (the line) then compare (four aligned bars). Data: yes, all 61 cases, shares of rained-out Saturdays, `k of n` and the hatch on the 6-case season.
- **Design 2, Squares.** Domain: yes, "2 of 23" is the winter answer shown as 2 green squares in a block of 23. Persona: yes, she can count squares; no statistical vocabulary. Task: partly, identify and the weight of evidence are strong, comparing shares across stacks of different height is weaker, which the printed % above each stack covers. Data: yes, one square per real Saturday, 61 in all.
- **Design 3, Cells.** Domain: yes, the same promise per season, with the case count visible. Persona: yes, it is a bar chart whose bars are cut into countable cells. Task: yes, the fill height is the share on the shared 0–100 % scale (compare), the overall line is the identify. Data: yes, cells equal rained-out Saturdays; fill height is exactly `k / n`.

Decisions that hold across designs:

| # | Decision | Source |
|---|---|---|
| P12 | Seasons are the x position in the shared order Dec–Feb, Mar–May, Jun–Aug, Sep–Nov; never re-sorted by value. | doc |
| P13 | Share is length from zero on a fixed 0–100 % scale in designs 1 and 3, with gridlines at 25 % steps. Design 2 carries the share as the filled fraction of a block and prints the percent; it does not claim a common length scale (its weakness, listed above). | doc |
| P14 | n is printed text `k of n` under each season (never hue or size); fewer than 10 cases adds a flag (hatch and dashed outline in design 1, dashed frame in designs 2 and 3) plus the words "only 6 cases". | doc |
| P15 | Colours come only from `docs/colors.md`: bars and good cells use `Good` (area `#7CC9A4` with a 1.5 px main-hex outline); "Sunday not good" uses `Neutral` (area `#DDE1E6`, outline `#6B7480`); the overall line is the Reference line role (dashed `4 3`, `#6B7480`); text uses the Axis and Secondary text roles. No season colours: season is position and text. Hue means status only. | doc |
| P16 | The thin-evidence flag stays in the `Good` hue (hatch lines and dashed outline in `#2E9E6B`), following the doc's T5 view override ("hatched with a dashed outline in the same Good hue"), not the grey hatch of the generic Missing role. | assumed |
| P17 | The overall-share line (26 %, "16 of 61") is drawn in designs 1 and 3; in design 2 the overall is a printed line of text, because a stack has no shared scale to draw a line on. | assumed |
| P18 | Labels on the marks instead of a legend wherever they fit; design 2 keeps a one-line legend (good / not good) because its marks are unlabelled squares. | assumed |
| P19 | The dot plot with dot area = n (sketch C in `encoding.md`) is not built: it reads the share exactly as design 1 does (position instead of length), shows n only through dot area (the least accurate channel), and design 2 shows n better; its §8 row would read "weaker than 1 on accuracy and weaker than 2 on n". The segmented column (design 3) takes its place as the contender that makes n visible while keeping share as length. | assumed |
| P20 | Percent labels on bars sit above the mark with a white halo so the dashed overall line never strikes through a digit (Mar–May's 25 % sits 1 point under the 26 % line). | assumed |
| P21 | Design 1 is the default view (opens first) because it is `encoding.md`'s chosen design (A); the page order is 1 Bars, 2 Squares, 3 Cells. | doc |

## 5. Build

- One self-contained `index.html`: D3 v7.9.0 from the pinned jsDelivr URL as a plain `<script src>` tag (`build.py` inlines it), the 61 weekends inlined as `[season, sunday_good, saturday_date]`, IBM Plex Sans from Google Fonts with a system sans fallback.
- Page contract held: globals `D` (with `short` names), `cur` (-1 is the All grid) and `show(i)`; a `<header>` with the question; a `<nav>` pill at the bottom left with `data-design` on each design's button and each All-grid card; keys `1`–`3` and `0` for All; `#n` opens design n; `?thumb` shows the chart and title only (the header, nav and pill are hidden by `feedback.js`; in thumb mode the title shrinks to 16 px).
- One `draw(el, small)` function per design; the same code renders the full view, the All-grid card and the thumbnail, and redraws on window resize. The All grid draws only after every card exists, so each card is measured at its final width.
- Text is 12 px or larger everywhere (axis ticks 12–14 px, `k of n` 12–15 px, thin-evidence flag 12 px bold). Scale domains are 0–1 by contract; stack and cell geometry is computed from the data counts.
- Screenshots (headless Brave through `shot.py`, fonts awaited) were taken and looked at for each design at 1000×620, for the All grid at 1000×620 and 1300×1000, and for each design as a `?thumb` at 520×360. Fixed on the way: the All grid measured the first card before the grid had its columns (bars spilled out of the card); the overall-line label collided with the share label of the last column in design 3; the squares' top note collided with the tallest stack in the thumbnail. **Not checked:** `compare.html` and the hub thumbnails (they exist only after `build.py`, the conductor's step); other browsers; viewports under 520 px wide.
- A page-level observation, not a decision: at the narrowest thumbnail size, design 3's "25 %" label sits within 2 px of the Jun–Aug dashed frame; it does not overlap.

## 6. Open

Every **assumed** call, for the user to confirm (each is also meant for `docs/questions-for-user.md`, keyed `prototype q5-sunday-fallback P<n>`; the subagent may not write there):

- [ ] P4 neutral tone, no judging words in titles or labels
- [ ] P9 the legend and axis spell out the good-day rule ("dry, 10 °C or more, calm") on the page
- [ ] P16 thin-evidence flag in the Good hue (hatch plus dashed outline) rather than grey
- [ ] P17 design 2 prints the overall share as text only, with no reference line
- [ ] P18 design 2 keeps a legend; designs 1 and 3 have none
- [ ] P19 the dot plot of `encoding.md` (C) was dropped before building, and replaced by the segmented column (design 3)
- [ ] P20 halo behind percent labels so the overall line does not cross them
- [ ] P21 Design 1 (bars per season) chosen in the user's place: its "Best for" matches the main task (identify the overall share, compare four seasons); runner-up design 3 (cells), whose cell-count cue to n could be folded in

Observations on the block docs (left unchanged):

- `docs/colors.md` gives the thin-evidence hatch two ways: the generic Missing role hatches with grey `#6B7480` lines, the T5 view override says hatch and dashed outline "in the same Good hue". P16 follows the override. `viz-iterate` could make the two agree.
- `docs/domain-situation.md` Q5 says "per month"; the task and encoding docs moved it to seasons. The designs follow the task doc; the domain doc was left as written.
- `docs/encoding.md` lists design B (unit chart) as a "composition" with share compared "across stacks of different height" poorly; the build confirms this (design 2 needs printed percents). Not a doc error.
- `docs/shared-encoding.md` says the 26 % reference line and `k of n` text apply to Q5; both are followed. Its "only T5 shows the flag" is true here.

## 7. Feedback

| Round | Design | Closeness | Status | Issues |
|---|---|---|---|---|

## 8. Outcome

**Chosen: design 1, Bars: one bar per season, `k of n` under each, overall line** (**assumed**, chosen by the conductor in the user's place: nobody rated the set).

- **Why it was picked.** The main task is to identify the overall share, then compare the four seasonal shares with each count in view (section 3). Design 1's "Best for" is exactly that: four aligned bars against the dashed overall 26 %, `k of n` printed under each, the thin Jun–Aug bar hatched. It is also the same mark and 0–100 % scale as Q1's columns, so the two read as one family in the app.
- **Runner-up: design 3, Cells.** The same share on the same scale, and cell size shows how few cases stand behind a bar, but every column is drawn full height so the eye must find the fill line. A close second; its cell-count cue could be folded into design 1 in a later round.
- **Lost: design 2, Squares.** The best view of "how few weekends are behind this number", but comparing shares across stacks of different height is its weak point (it needs printed percentages), and the task is the comparison.
- **Mixed in:** nothing yet.

**Upstream-fit of design 1** (all **assumed**): Domain: yes, it answers whether "we ride Sunday instead" is a promise worth making, per season. Persona: yes, a bar chart with the numbers printed. Task: yes, identify (overall line) then compare (four aligned bars). Data: yes, all 61 rained-out Saturdays, `k of n` printed, Jun–Aug flagged as resting on 6 cases.

## 9. Idiom round (round 2)

| | |
|---|---|
| **Status** | round 2 built, unattended (viz-auto): `interactive.html`, design 1 (Bars) made interactive with exactly the idioms `docs/idioms.md` names for T5. Nobody has tried it yet; every row is **assumed** unless it says **doc** or **data**. |
| **Idioms source** | `docs/idioms.md` section T5 (written for design 1, the design chosen in section 8), the Cross-view linking section and D3, D6, D9, D12, D14. |
| **Not built, on purpose** | filter, zoom, small multiples, re-aggregation (idioms.md: "not needed"), multi-select, per-month switch, any browser storage. The selection hides nothing here; the other views (T1, T3) do not exist on this page. |

| # | Idiom → what it does | Source |
|---|---|---|
| P22 | **change: Bars \| One cell per weekend** → a two-button switch above the chart, default Bars. Cells draws each season's column 0–100 % tall, cut into one cell per rained-out Saturday (23, 16, 6, 16), the good-Sunday cells filled from the bottom, so the fill height is still the share on the same scale. The overall 26 % line, `k of n`, the dashed frame and "only 6 cases" stay. The switch survives selecting and clearing a season. | doc (idioms.md T5 row 1, D6, D12) |
| P23 | **select (details on demand): hover or keyboard focus** → on a bar: the season, `k of n`, the percent (and "Only 6 cases: not as solid as the other bars" for Jun–Aug); on a cell: the Saturday's full date (e.g. "Saturday 21 January 2012 (rained out)") and the Sunday's outcome, "Sunday good: dry, 10 °C or more, calm" or "Sunday not good: rained out and cold (under 10 °C)". A hovered or focused cell gets an ink ring. The same text goes to an `aria-live` region for screen readers. | doc (idioms.md T5 row 2, D9), data |
| P24 | **select (link): click a bar or a cell** → selects that season: an ink 2 px outline around the bar (or the whole column in Cells mode) and a bold season label and `k of n`; the mark keeps its hue, the three other bars and the 26 % line stay as they are, nothing is hidden, dimmed or rescaled (idioms.md D3, "embed focus+context"). Held in memory only. | doc (idioms.md T5 row 3, row "embed focus+context", D3, D14) |
| P25 | **clear** → the same season again, **Esc**, or the **All seasons** button (disabled while nothing is selected). A one-line status next to the buttons says what is selected ("Jun–Aug selected: 4 of 6") or how to select. | doc (idioms.md T5 row 3), assumed (the status line) |
| P26 | **keyboard and touch** → every control is a real `<button>`; each bar is a focusable `role=button` (Enter or Space selects); in Cells mode each season's column is one tab stop and the arrow keys move between its cells (Up/Down) and between seasons (Left/Right), Enter selects the season. A tap is a click, and tap also shows the detail, so no fact depends on hover. | doc (idioms.md Responsiveness), assumed (the arrow-key model) |

**Weaknesses (what each idiom does badly):**

| # | Weakness |
|---|---|
| P22 | The switch is the only way to see the thin evidence as shape, and Dana has to know to press it: the default view still shows the 67 % bar looking as solid as the others except for the hatch and the words "only 6 cases". In Cells mode the empty 100 % remainder is drawn too, so the eye must find the fill line (design 3's weakness, unchanged). The 23 cells of Dec–Feb are about 17 px tall at 680 px window height, and thinner on a shorter screen. |
| P23 | The Saturday is only reachable by hovering one thin cell (or by arrowing to it): on a cell about 17 px tall the target is small, and a touch user needs a precise tap. The hover tip appears above the pointer and can cover the neighbouring bar's label while it is open. The Sunday's own date is not printed (it is the day after the Saturday). |
| P24 | A selection here changes nothing but an outline until round 3 links it: on its own page it has no consequence, so a user may ask "what did that do?". The outline reads as "selected" only to someone who has seen it before; the bold label is a small change (500 to 700). |
| P25 | Esc and a second click are hidden affordances; the status line and the **All seasons** button carry them, but the status line is 13 px muted text. |
| P26 | The cells' tab stop is the first (bottom) cell of each season, so a keyboard user who tabs through gets four stops and has to know about the arrows (the hint line does not say so). Screen readers read 61 buttons. |

**Assumed calls made while building** (all **assumed**; each is also meant for `docs/questions-for-user.md`, keyed `prototype q5-sunday-fallback P<n>`):

| # | Decision | Source |
|---|---|---|
| P27 | "Why not good" is derived from `data.csv` for the Sunday of each of the 61 weekends, listing every condition of the good-day rule it fails: rained out (1 mm or more), cold (max under 10 °C), windy (6 m/s or more). Counts over the 45 not-good Sundays: rained out only 17, rained and cold 13, cold only 5, rained and windy 5, rained, cold and windy 4, cold and windy 1; no Sunday fails on wind alone. The season and good/not-good of all 61 equal section 2 (checked in the page: 2/23, 4/16, 4/6, 6/16, 16/61). | data, assumed |
| P28 | In Cells mode the cells of a season are ordered good Sundays first (bottom), then not-good ones, each group in date order; the position of a cell inside the column carries no meaning beyond that, and hovering is the only way to tell two cells apart. | assumed |
| P29 | The selection is an outline offset 3 px outside the mark (ink `#1F2933`, 2 px, the highlight role of `docs/colors.md`); on the thin Jun–Aug column in Cells mode it sits inside the dashed Good-hue frame (offset 7 px), so both read. | assumed |
| P30 | Linking API (for round 3), all globals: `state = {season: null \| 'Dec–Feb' \| 'Mar–May' \| 'Jun–Aug' \| 'Sep–Nov', t5: {cells: boolean}}` (the T5 slice of idioms.md's `state`; read it, change it only through the calls below); `selectSeason(season \| null)` selects, and clicking the same season again clears (what a click does); `setSeasonExact(season \| null)` sets without toggling (what the other views call when they select); `setCells(boolean)`; `onChange(fn)` with `fn(state, 'season' \| 'cells')` after every change, whoever made it. | assumed |
| P31 | The tooltip sits centred above a bar and its value label, and follows the pointer over cells. The custom tip replaces the browser's `<title>` tooltip that design 1 had. | assumed |
| P32 | The page background is plain white (`docs/colors.md` Background) and the control buttons use ink and the grid grey only, so the page adds no colour that file lacks; design 1's off-white page tint was dropped. | assumed |
| P33 | The title does not change with the switch or the selection: "After a rained-out Saturday, Sunday is good 26% of the time" (computed in the page from the 61 weekends). | assumed |
| P34 | Redrawing on resize keeps keyboard focus on the same mark; the font-load redraw of design 1 was removed because changing a label to bold loaded a new font weight and the redraw dropped focus. | assumed |

**Open** (assumed, for the user): P25 the status line and **All seasons** button as the visible way to clear; P26 the arrow-key model in Cells mode; P27 listing every failed condition, not one cause; P30 the API shape (toggle on `selectSeason`, set on `setSeasonExact`); P32 white page background.

**Checked by behaviour** (headless Brave, 1100×680 and 760×560, fonts awaited; screenshots looked at): default Bars; Cells; a bar hover; a cell hover with the Saturday and Sunday text; Jun–Aug selected in Bars and in Cells (the outline over the dashed frame); keyboard Tab, Enter on a bar, Esc and **All seasons**; arrow keys across cells and seasons; `selectSeason('Jun–Aug')` and `setCells(true)` by script; `?thumb`. Numbers on the page: 2 of 23, 4 of 16, 4 of 6, 6 of 16, 16 of 61. **Not checked:** touch devices, other browsers, a screen reader, viewports under 700 px wide, the feedback pill (inlined later by `build.py`).

**Reaction:** none yet; the user has not tried the page. When they have, write their verdict here and revise `interactive.html` in place.

## 10. Link round (round 3)

| | |
|---|---|
| **Status** | round 3 built, unattended (viz-auto): `prototypes/link.html` (top level), one plain D3 page with the three chosen designs as three cards (Q1 across the top, Q3 and Q5 below) driven by ONE `state` object (`window.state`, `window.setState(patch)`; in memory only, no storage, no URL hash). Nobody has tried it yet; every row below is **assumed** unless it says **doc** or **data**. |
| **Questions linked** | Q1 (months by good share, design 1 in calendar order), Q3 (rain length: histogram plus two share bars, with the season filter and ghost, the Saturday chip and the split switch) and Q5 (Sunday after a rained-out Saturday: bars per season, with the cells switch). Q5 is the card this file's design 1 became. |
| **Shared dimension** | `season`, with `month` nested in it (`docs/shared-encoding.md`, linkable dimensions). The selection grain is the season; a month, a bracket or a Sunday bar is only the handle (idioms.md D1). The second dimension is the rained-out Saturday: the 61 Saturdays T5 counts are 61 of the 137 cancelled days T3 counts, reached with T3's **Saturday** chip. |
| **How the views coordinate** | a click on a month (or its bracket) in Q1, or on a bar (or a cell) in Q5, selects its season; clicking the same season again, pressing **Esc** or **All seasons** clears it. Q1: the season's three columns get the 2 px ink outline and bold month labels, the bracket prints the season's pooled share (`Mar–May: 65 of 106 weekend days good · 61%`); nothing is dimmed or hidden. Q5: the season's bar gets the ink outline and bold label, the other three bars and the 26 % line stay. Q3: filtered to that season's cancelled days (51 / 35 / 12 / 39), count axis fixed at 60, dashed ghost of the all-seasons columns, dashed ticks at 40 % and 36 %, readout `Dec–Feb: 51 cancelled days (of 137)`. T3's **Saturday** chip reduces Q3 to the 61 cancelled Saturdays (23 / 16 / 6 / 16 with a season) and its readout names the join; Q5 does not change with it. Split, cells and the chip are view settings that a selection survives. |
| **Source of the coordination** | `docs/idioms.md` "Cross-view linking" (the event × view table and the `state` object) and `docs/shared-encoding.md` linkable dimensions; nothing is added to what they specify. Colours and encodings are the contract's: Good hue for Q1 and Q5 bars, Rained-out hue for Q3's columns, the ink outline for the selection, the dashed Reference-line role for the ghost and ticks. |

| # | Decision (this view's part of the link, and what was assumed while building it) | Source |
|---|---|---|
| P35 | Q5 is a source and a target. Clicking a bar (or a cell column in Cells mode; Enter or Space on a focused one) selects that season; the bar gets the ink outline and bold label and `k of n`, the other three bars and the 26 % line stay as they are, nothing is hidden or recoloured. The same season again, Esc or **All seasons** clears. | doc (idioms.md T5 select and focus rows, D3) |
| P36 | Q5 has no filter and does not react to Q3's weekday chip: it is always the 61 rained-out Saturdays, which is exactly what the chip reduces Q3 to. The join is named only in Q3's readout. | doc (idioms.md event × view table, D5) |
| P37 | Round 2's hint line is replaced by a readout beside the switch: `Mar–May: 4 of 16 rained-out Saturdays` for the selected season, `All seasons: 61 rained-out Saturdays` otherwise, so the card names its base the way Q3's does. | assumed |
| P38 | Cells mode keeps one tab stop per season (the bottom cell) with Enter or Space selecting the season; round 2's arrow-key movement between cells (P26) is not rebuilt, so on the link page a single cell's date and reason are reachable by hover only. | assumed |
| P39 | Q5 is the narrowest card (about 480 px at 1280 × 720): bars at most 96 px wide, the `all seasons 26 %, 16 of 61` label in a 96 px right margin, season label, `k of n` and `only 6 cases` stacked under the bars; in Cells mode the columns are 20–60 px wide with the percent printed beside them. | assumed |

**Weakness of the linking (for this view):**

- The selection outline is the only change in Q5, and on the bar you just clicked; the other three bars keep their height and hue, so the card reads as unchanged while Q3 reacts. That is the intended "highlight, never hide", but it makes Q5 the weakest signal that the link exists.
- The T3 ↔ T5 join is invisible from this side: nothing in Q5 shows that Q3's Saturday numbers are these 61 cases (the thin Jun–Aug bar, `4 of 6`, and Q3's six-day, hatched share bars are the same 6 weekends only by matching the numbers).
- Selecting a season from the Sunday bars selects the season for the calendar too: someone reading only Q5 can be surprised that Q1's three columns are outlined; the cards sit one row apart, so the eye has to travel.
- In Cells mode a single cell cannot be reached by keyboard on this page (P38), and the 61 cells are 6–10 px tall at 1280 × 720.

**Checked by behaviour** (headless Brave via playwright, 1440 × 900 and 1280 × 720, fonts awaited, screenshots looked at: default, a month clicked in Q1, a Sunday bar clicked in Q5, the Saturday chip on, cleared with Esc, Split and Cells on with a selection, Jun–Aug with the Saturday chip, and the page with the feedback pill inlined by `build.py` on a scratch copy; no page errors): all three cards fit without scrolling at both sizes. Mar–May reads 65 of 106 weekend days good (61 %) in Q1, 35 cancelled days with 12 of 35 over by tomorrow (34 %) and 19 of 35 next week good (54 %) in Q3, and 4 of 16 (25 %) in Q5; Dec–Feb reads 18 of 101, 51 days, 17 of 51 (33 %), 7 of 50 (14 %) and 2 of 23 (9 %); with the Saturday chip Q3's n per season is 23 / 16 / 6 / 16 and Jun–Aug's two share bars take the hatch and `fewer than 10 days`; clicking the same season, Esc and **All seasons** each clear; a month in another season replaces the selection; keyboard Enter on a Q1 column or a Q5 bar selects and keeps focus on the same mark after the redraw; `?thumb` shows the three cards only.

**Feedback on the linked page:** none yet (nobody rated it; `prototypes/feedback-link.md` does not exist). When the user has tried it, write their verdict here and revise `link.html` in place.
