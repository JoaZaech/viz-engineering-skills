# Prototype decisions: Q1: Which months give the most good riding days?

| | |
|---|---|
| **Status** | round 1. Run unattended (viz-auto): every call that no doc or data settles is assumed; nobody has rated these designs yet |

## 1. Domain situation

**Read-back** (written after reading `docs/domain-situation.md`, `data-abstraction.md`, `task-abstraction.md`, `encoding.md`, `colors.md`, `shared-encoding.md`, before any design):

- **Persona and moment of use:** Dana, 46, a hospital nurse who volunteers as the coordinator of a ~60-member cycling club. A Sunday evening in February at a laptop, 20–30 minutes, filling in next season's calendar.
- **Real need behind the question:** pick which months get weekend rides and how many each, thin out or drop the worst months, and know how far to trust the ranking (domain Q1 and, by the real-need check, a taste of Q2).
- **Conclusion the chart must let her reach:** which months are full-schedule (May–Sep: Jul, Aug, Jun, Sep, May), which are "maybe" (Apr, Oct, Mar) and which to thin out (Feb, Nov, Jan, Dec), with the number of weekend days behind each share.
- **Charts she can't read:** box plots, ECDFs, violins, parallel coordinates, radial or nightingale charts, cycle plots, anything with statistics vocabulary. She reads bar and line charts, tables and a calendar.
- **Primary task as {action, target}:** T1b = {compare + rank all 12 months, then locate the break points and read each level; target: extremes and trend} on `good_share`, pooled over 2012–2015, with `n_items` beside it.

| # | Decision | Source |
|---|---|---|
| P1 | Stakeholder is Dana (S1), the volunteer ride coordinator; the chart answers Q1 for the season calendar | assumed |
| P2 | Main question is Q1 (domain D2, the user's own question); the real need (how many rides per month, where to drop) outranks "name the top three" | doc |
| P3 | Tone: plain, neutral, in Dana's words ("weekend days", "good", "full schedule", "maybe", "thin out"); no statistics terms | assumed |

## 2. Data abstraction

Weekend days only (Saturday and Sunday), 417 days; good day = precipitation < 1 mm, `temp_max` ≥ 10 °C, wind < 6 m/s (231 of the 417). Pooled over 2012–2015: 12 months, 32–38 weekend days each; month × year cells have 8–10 weekend days (48 cells).

| # | Decision | Source |
|---|---|---|
| P4 | Good-day definition and weekend-days-only scope as in the data card (231 good of 417 weekend days) | doc |
| P5 | The measure is the share (good ÷ weekend days), not the raw count (months hold 32–38 weekend days) | doc |
| P6 | Inlined data are the 48 month × year cells (`g` good, `n` weekend days), computed from `data.csv` by a script; the pooled values, tiers and every number on the page are derived from those cells in the page | data |
| P7 | Months are pooled over the four years; a weekend day belongs to the month of its own date (no weekend pairs are used in Q1) | data |
| P8 | Printed percentages round to whole percent (Math.round): Aug 32 of 37 = 86.5 % prints as 86 % (the task doc writes 0.87, the encoding doc's table 0.86) | assumed |
| P9 | Full / maybe / thin groups by two break lines at 70 % and 40 %, the middle of the two widest gaps between the sorted months (Apr 57.6 % → May 80.0 %, gap 22.4 points; Feb 28.1 % → Mar 47.4 %, gap 19.2; the next largest gap is 10.3). A share equal to a line counts in the higher group (Mar 2013 = 7 of 10 = 70 % is full) | assumed |
| P10 | Resulting groups: full May–Sep, 150 of 176 weekend days good (85 %); maybe Mar, Apr, Oct, 54 of 104 (52 %); thin Nov–Feb, 27 of 137 (20 %) | data |
| P11 | "Years in same group" (design 3) = how many of the four yearly shares fall in the same group as the pooled month: Jan, Jul and Aug 4 of 4; May 2 of 4; Mar and Apr 1 of 4; the other six (Dec, Feb, Jun, Sep, Oct, Nov) 3 of 4 | data |

## 3. Task abstraction

Main task: T1b, compare and rank all 12 months on `good_share`, find the two break points and read each month's level (discover/verify, browse, compare then identify; extremes and trend). Secondary (not primary, but the real need asks for it): judge whether a month's group survives the four years (T2b), served by the year marks in every design. No derived attribute beyond the data card's `good_share` and `n_items`; "years in same group" in design 3 is a count of yearly values per group (derived on the page from the same cells).

| # | Decision | Source |
|---|---|---|
| P12 | Designs answer T1b; the yearly spread is shown beside the pooled value so Dana can judge trust without a second view | doc |
| P13 | T2 (trust) is shown as marks and one plain count ("3 of 4 years"), never as odds or a statistic (four years cannot give odds, domain O11) | doc |

## 4. Encoding

Three contenders from three atlas families (change-over-time, ranking, tables-values): the chosen design and the two sketched alternatives of `docs/encoding.md`, each redrawn at full size. The other kept candidates were dropped by that doc and by the persona gate (cycle plot, box plot, violin, radial) or are the same answer as design 1 (sorted column, lollipop: the same mark and channel, a re-sort idiom for round 2).

| # | Design | Marks | Strongest channel | Other channels | Best for | Trade-off | Principles |
|---|---|---|---|---|---|---|---|
| 1 | Columns in calendar order (Dec → Nov), year dots, break lines, season brackets | bar per month (aggregate) + one dot per year | length from a zero baseline, fixed 0–100 % | month = x position (Dec → Nov), year = dot slot left → right, n = text, season = bracket, group = dashed break line and a name in the margin | reading each level in proportion and the seasonal hill in the order she fills the calendar | near-tied ranks (Jun 83 %, Sep 83 %, Aug 86 %) are not read from the picture; break lines are drawn by assumption | Effectiveness: share on aligned length from one baseline; Gestalt proximity: year dots sit inside their month's bar; Gestalt enclosure: season brackets under three neighbouring months; Expressiveness: n and year never ride on hue |
| 2 | Ranked dot plot, grouped into the three groups | dot per month (pooled) + range bar from the lowest to the highest year + one small dot per year | position on a common 0–100 % scale | row order = rank (descending), year = vertical slot inside the row (top → bottom 2012 → 2015), n = text, group = header row and the dashed break lines | rank and the size of the gaps; seeing which month sits on which side of a break line, including the yearly range | the calendar shape is lost (Mar and Oct sit together, as do Jun and Sep); the key axis is vertical rows, a view override of the shared month axis | Effectiveness: share on position along a common scale; Gestalt similarity and enclosure: same mark per month, group headers; Gestalt continuity: the range bar joins the four yearly dots; Pop-out: nothing highlighted, the gaps in the sorted order do the work |
| 3 | Heat table: month × year cells plus a pooled column with a bar | cell per month-year (area) + bar per month (pooled) | colour luminance for each yearly cell (6th–7th ranked channel), length from zero for the pooled bar | month = row (Dec → Nov), year = column (2012 → 2015), values printed as `63%` and `5 of 8`, n = text, group and "years in same group" as text, season = bracket | the exact value of every year, and which months change group from year to year (trust) | levels and ranks are read from numbers and one bar column, not from the picture; the key axis is vertical rows | Effectiveness: luminance is weak, so every cell prints its value and the pooled share rides on bar length; Gestalt proximity: the four year cells sit beside the month label; Gestalt enclosure: season brackets; Stevens: luminance steps are a poor magnitude cue, hence the printed numbers |

**Upstream-fit** (assumed):

- **Design 1:** domain yes (all 12 levels and the groups, not only the top three, for the calendar and the drop line); persona yes (columns and a line, her own month order and words); task yes (compare and rank on aligned length, find the two breaks as the dashed lines, read levels from the labels); data yes (pooled share with n 32–38 printed, per-year values as dots, fixed 0–100 % scale, one hue).
- **Design 2:** domain yes (the order and the three groups she needs, each month's weekend days printed); persona yes (dots on a scale with a printed value; no statistics vocabulary, the range bar is "lowest to highest year"); task yes (rank and the break points are the whole picture); data yes (same 12 pooled shares, 48 yearly values, fixed 0–100 % scale).
- **Design 3:** domain yes (answers "how far can I trust it" with her own words, "3 of 4 years"); persona yes (a table with numbers she can read, plus a bar column; no chart she cannot read); task yes for the verify half (year by year) and partly for rank (the pooled bar shows level, the order is the calendar's); data yes (all 48 cells with `k of n` printed, n 8–10).

Decisions that hold across designs:

| # | Decision | Source |
|---|---|---|
| P14 | Colours only from `docs/colors.md` (the project's D3 snippet is copied into the page): bars and pooled dots = `Good` (area hex + 1.5 px main outline for fills, main hex for dots), pooled bar in the table likewise, the range bar and "not good" context = `Neutral` area, break lines and muted text = reference/secondary roles, heat cells = the `goodShare` sequential scale on a fixed 0–1 domain with white text where lab L < 58, year dots = white with an ink outline (year is a position slot, never a hue) | doc |
| P15 | Shared contract: months rotated Dec → Nov, never re-sorted in design 1 and 3 (design 2 sorts by value by definition, as its rank is its point); share as length (design 1, 3 pooled bar) or position (design 2) on a fixed 0–100 %; n as printed text `n 35`; season as a bracket (designs 1 and 3; design 2 drops it because the order is by rank) | doc |
| P16 | Designs 2 and 3 turn the month key axis vertical (rows). The contract's two sketch overrides (shared-encoding "View overrides") anticipated this; it would be recorded there if either is chosen | doc |
| P17 | Break lines at 70 % and 40 % are drawn in all three designs and named full schedule / maybe / thin out (design 1 in the right margin, design 2 as group headers, design 3 in a Group column) | assumed |
| P18 | The thin-evidence flag (hatch, dashed outline) is not drawn: the pooled marks have n ≥ 32, and the yearly marks rest on 8–10 weekend days (39 of the 48 cells are under 10), so a flag would mark almost every year mark and tell her nothing. The page prints `k of n` in the table cells, and designs 1 and 2 give the yearly dots' meaning in the key ("one year") with n in the tooltip | assumed |
| P19 | Titles are one line each, quoting only numbers computed in the page: design 1 "May to Sep: at least 80 % of weekend days are good" (min share of the full group = 28 of 35 = 80 %); design 2 "Two big gaps split the 12 months into three groups" (gaps 22.4 and 19.2 points, the next largest 10.3); design 3 "Only Jan, Jul and Aug keep their group in all four years" (P11) | data |
| P20 | A hover tooltip on every month (pooled good days of weekend days and the four yearly values); no other interaction (round 2 owns idioms) | assumed |
| P21 | Design 3 drops the Group and "Years in same group" columns below a chart width of 760 px and the n column below 560 px (the All-grid card), keeping year cells, the pooled bar and the break lines | assumed |
| P22 | The All grid draws each design at the card's own pixel size with the same code (`draw(el, small)`), so text stays 12 px or larger | assumed |

## 5. Build

- D3 v7.9.0 from the pinned jsDelivr URL as a plain `<script src>`; IBM Plex Sans from Google Fonts with a system-sans fallback; data inlined (48 cells); no build step.
- Page contract: globals `D` (3 designs with `short`), `cur`, `show(i)`; `<header>` with the page's one question line, `<nav>` pill bottom left with `data-design` 1–3 and `All`, keys `1`–`3` and `0`/`a`, `#1`–`#3` and `#all`; the All grid cards carry `data-design`. Each design has one title above the chart and no caption.
- Each design is one `draw(el, small)` function that fills `el` at its pixel size and redraws on resize and after web fonts load.
- Checked visually in a headless Brave (Playwright) at 1440 × 900 and 1000 × 620 for each design, and at 1440 × 1300 for the All grid; no clipped or overlapping labels were left; text is 12 px or larger throughout. Not checked: the `?thumb` view and `compare.html` (they exist only after `build.py`), and the feedback pill (inlined by `build.py`). The screenshots were taken with the Google Fonts link reachable or not (the run did not check which); label widths are never measured in script, so either font renders without clipping.

## 6. Open

- [ ] P1 Dana is the persona for this question (domain O1)
- [ ] P3 Tone and vocabulary: "full schedule / maybe / thin out"
- [ ] P8 Whole-percent rounding (Aug prints 86 %, the task doc says 0.87)
- [ ] P9 Break lines at 70 % and 40 %, and ties go to the higher group (encoding O1)
- [ ] P17 Group names drawn on the charts (they are claims built on the assumed break lines)
- [ ] P18 No thin-evidence flag on yearly marks (n 8–10) while the contract says "fewer than 10": the contract (shared-encoding O2) names only T5 as flagged, but 39 of the 48 yearly cells are under 10
- [ ] P20 Tooltip on hover
- [ ] P21 Which columns design 3 drops when narrow
- [ ] P22 The All grid uses the same code at card size
- [ ] P23 Design 1 (calendar-order columns) chosen in the user's place: a tie with design 2 on the task, broken by Dana's moment of use (filling the calendar in order); runner-up design 2, whose sort-by-share becomes a round-2 idiom

Notes on the block docs (left alone, for `viz-iterate`):

- `docs/task-abstraction.md` and `docs/data-abstraction.md` print Aug as 0.87; 32 ÷ 37 = 0.8649, which `docs/encoding.md`'s table writes 0.86 and the sketch 86.5 %. Page prints 86 %.
- `docs/shared-encoding.md` O2 says only T5 shows the thin-evidence flag because "every month in T1 has 32 or more weekend days"; the yearly dots and cells of T1/T2 rest on 8–10 days (P18).
- `docs/colors.md` says T1's dots are "ink with a white fill"; used as written. It lists no colour for the range bar of design 2; the `Neutral` area hex was used (no new colour).

## 7. Feedback

| Round | Design | Closeness | Status | Issues |
|---|---|---|---|---|

## 8. Outcome

**Chosen: design 1, Columns in calendar order (Dec → Nov)** (**assumed**, chosen by the conductor in the user's place: nobody rated the set).

- **Why it was picked.** The main task is to compare and rank all 12 months on `good_share`, find the two break points and read each level (section 3). Designs 1 and 2 both serve it: 2 shows rank and the gaps most directly, 1 shows each level in proportion with the break lines and group names drawn on it. That is a tie on the task, so the persona's moment of use breaks it: Dana fills in next season's calendar month by month, in calendar order, which is design 1's axis. Design 1 also follows the shared month axis with no override, so it sits beside Q5's bars in one application without exception.
- **Runner-up: design 2, Ranked dots.** It reads rank and gaps best but loses the calendar shape and overrides the shared axis (vertical rows). Its sort-by-share is kept as a round-2 idiom on design 1 (a "sort by share" toggle).
- **Lost: design 3, Heat table.** The best view of the year-to-year trust question (exact value per year, "years in same group"), but levels and ranks are read from numbers and one bar column, not from the picture, so it is weaker than design 1 at the main task. Its per-year numbers belong in a hover or drill-down.
- **Mixed in:** nothing yet.

**Upstream-fit of design 1** (all **assumed**, the outer docs are drafts): Domain: yes, it names the months to schedule, to thin out, and the "maybe" ones. Persona: yes, a column chart in calendar order with numbers on the marks is what Dana reads. Task: yes, compare (aligned bars on one scale) then identify the break points (dashed lines). Data: yes, 417 weekend days, `n` per month under each column, the yearly dots show the spread.

## 9. Idiom round (round 2)

`interactive.html` is design 1 (section 8) with exactly the idioms `docs/idioms.md` names for T1, built unattended (nobody rated it yet; its ratings go to `feedback-interactive.md`). The selection is a **season** held in memory (months are only the handle); nothing is stored in the browser or the URL. Idioms the doc rules out are not built: filter, zoom/pan, small multiples, re-aggregation, multi-select. Source is **assumed** wherever the idiom comes from `docs/idioms.md`, because that doc was itself written unattended; **doc** only where the doc cites a doc (D1).

| # | Idiom → what it does (and its own weakness) | Source |
|---|---|---|
| P24 | **Change: re-sort.** A two-word switch above the chart, Calendar order / Best to worst (default Calendar). Best to worst moves the 12 columns by printed whole percent, highest first, in a 300 ms animated move that keeps each column's identity; a `rank n` line prints under `n`, and months with the same whole percent share one number (Jun and Sep: rank 3, then May is 5). The season brackets fade out in this order. *Weakness:* the ranked order breaks the shared Dec → Nov axis and loses the seasonal hill and the brackets, and a selected season is then shown by the outline alone (idioms O7); ties are decided on the rounded figure, so a month 0.3 points ahead of another can print the same rank. | assumed |
| P25 | **Change: move the break lines.** The 70 % and 40 % dashed lines are dragged (a grip at the right end, or anywhere on the line) or moved by 1 point with the arrow keys once focused; they snap to whole percents, the left labels, the group names and the `k months` counts follow, and a **Reset lines** button (enabled only after a change) restores 70 / 40. *Weakness:* a drag is the one gesture Dana does not otherwise need (the arrow keys and the reset are the safety net); the line hit area overlaps whatever bar or dot sits on it (Mar 2013, exactly 70 %, is under the 70 % line, so its dot is easier to hover at another height); and the group names stay claims built on a line the user can move to anywhere. | assumed |
| P26 | **Select a season.** Click a column, its month label, a year dot or a season bracket selects that season (Enter or Space on a focused column does the same); click it again, press Esc, or press **All seasons** to clear. One season at a time. The controls bar prints `Season: Mar–May`. *Weakness:* the click grain is three months, so a click on Apr cannot select Apr alone (by design, idioms D1); nothing on the page tells a first-time user a column is clickable except the pointer, the hint line and the tooltip's last line. | doc |
| P27 | **Details on demand: column tooltip.** Hover or keyboard focus on a column shows month, `k of n` weekend days good, the pooled whole percent and the four yearly values each labelled with its year (`2012: 3 of 9`), then `Click to select Mar–May`. Focus puts it beside the bar, so no fact is hover-only. *Weakness:* it lists numbers where the picture shows dots, so reading which year was bad still means reading four lines; it covers the neighbouring bars while open. | assumed |
| P28 | **Details on demand: year-dot label.** Hovering one dot enlarges it and prints that dot's `year: k of n` beside it on the chart. *Weakness:* mouse only (the keyboard gets the same facts from P27's list); dots 3.8 px wide are small targets; a dot lying on a break line can lose the hover to the line. | assumed |
| P29 | **Focus layer on the linked selection.** A selected season's three bars get a 2 px ink outline (the bar keeps its Good hue and its own outline, nothing is dimmed or recoloured, no column is hidden), their month and percent labels turn bold, and in calendar order the bracket turns ink and prints the season's pooled figure (`Mar–May: 65 of 106 weekend days good · 61%`; the other three print 18 of 101, 93 of 106, 55 of 104 on selection). *Weakness:* an outline is a quiet cue next to nine unselected full-colour bars, and in Best to worst order the figure is not printed at all (the bracket is gone). | assumed |
| P30 | **Reading aids around the idioms.** One muted hint line (`Click a month to pick its season · drag a dashed line to move it`) and keyboard access for every control (real buttons, tab-focusable columns and line handles with `role=slider`, visible focus rings). *Weakness:* the hint is one more line of text on a page that otherwise carries none; it is the only discovery cue for the drag. | assumed |
| P31 | **Groups follow the printed percent.** With movable lines the group of a month is decided on its whole percent as printed (a month printing 70 % is on the 70 % line's upper side), the same rounding as the ranks. At 70 / 40 nothing differs from round 1 (counts 5 / 3 / 4). *Weakness:* a true 69.6 % prints 70 % and sits in the upper group. | assumed |
| P32 | **Lines keep apart.** The lines stay at least 10 points from each other and from 0 and 100 %, so the three group names never overlap and the 100 % label is never covered. *Weakness:* it forbids the line at 95 % that would show Jul alone. | assumed |
| P33 | **Title does not move.** The title stays `May to Sep: at least 80% of weekend days are good` (computed from the months at or above the default 70 % line), because it states a fact about the data and not about wherever the lines are. *Weakness:* after a drag the margin group names (`Full schedule`) can disagree with the title. | assumed |
| P34 | **State exposed for linking** (idioms.md "Cross-view linking"): `window.state = { season, weekday, t1:{sort, breaks}, t3:{split}, t5:{cells} }` (only `season`, `t1.sort`, `t1.breaks` are used here), `window.setState(patch, {silent})`, `window.onState(fn)` (returns an unsubscribe function), `window.refresh()` after a host edits `state` directly, and a `viz:state` event on `window`. A month name passed as `season` becomes its season. *Weakness:* shared by convention only, no validation beyond the four season names. | doc (object shape), assumed (functions) |

Checked by behaviour in headless Brave at 1440 × 900 and 1000 × 620 (screenshots of the default, the sort switch on, a season selected in each order, a tooltip, a dot label, a dragged line, a keyboard-moved line, keyboard focus on a column and on a line): the tooltip for Mar reads 18 of 38 (47 %) with 2012 3 of 9, 2013 7 of 10, 2014 3 of 10, 2015 5 of 9; the four bracket figures print 18 of 101, 65 of 106, 93 of 106, 55 of 104, equal to the reference table in `docs/idioms.md`; all 48 cells were recomputed from `data.csv`. Not checked: touch input, and any browser other than Chromium.

**Feedback on the interactive prototype:** none yet (nobody rated it; `feedback-interactive.md` does not exist).

## 10. Link round (round 3)

| | |
|---|---|
| **Status** | round 3 built, unattended (viz-auto): `prototypes/link.html` (top level), one plain D3 page with the three chosen designs as three cards (Q1 across the top, Q3 and Q5 below) driven by ONE `state` object (`window.state`, `window.setState(patch)`; in memory only, no storage, no URL hash). Nobody has tried it yet; every row below is **assumed** unless it says **doc** or **data**. |
| **Questions linked** | Q1 (months by good share, design 1 in calendar order), Q3 (rain length: histogram plus two share bars, with the season filter and ghost, the Saturday chip and the split switch) and Q5 (Sunday after a rained-out Saturday: bars per season, with the cells switch). Q1 is the card this file's design 1 became. |
| **Shared dimension** | `season`, with `month` nested in it (`docs/shared-encoding.md`, linkable dimensions). The selection grain is the season; a month, a bracket or a Sunday bar is only the handle (idioms.md D1). The second dimension is the rained-out Saturday: the 61 Saturdays T5 counts are 61 of the 137 cancelled days T3 counts, reached with T3's **Saturday** chip. |
| **How the views coordinate** | a click on a month (or its bracket) in Q1, or on a bar (or a cell) in Q5, selects its season; clicking the same season again, pressing **Esc** or **All seasons** clears it. Q1: the season's three columns get the 2 px ink outline and bold month labels, the bracket prints the season's pooled share (`Mar–May: 65 of 106 weekend days good · 61%`); nothing is dimmed or hidden. Q5: the season's bar gets the ink outline and bold label, the other three bars and the 26 % line stay. Q3: filtered to that season's cancelled days (51 / 35 / 12 / 39), count axis fixed at 60, dashed ghost of the all-seasons columns, dashed ticks at 40 % and 36 %, readout `Dec–Feb: 51 cancelled days (of 137)`. T3's **Saturday** chip reduces Q3 to the 61 cancelled Saturdays (23 / 16 / 6 / 16 with a season) and its readout names the join; Q5 does not change with it. Split, cells and the chip are view settings that a selection survives. |
| **Source of the coordination** | `docs/idioms.md` "Cross-view linking" (the event × view table and the `state` object) and `docs/shared-encoding.md` linkable dimensions; nothing is added to what they specify. Colours and encodings are the contract's: Good hue for Q1 and Q5 bars, Rained-out hue for Q3's columns, the ink outline for the selection, the dashed Reference-line role for the ghost and ticks. |

| # | Decision (this view's part of the link, and what was assumed while building it) | Source |
|---|---|---|
| P35 | Q1 is a source and a target. Clicking a column, its month label or a season bracket (Enter or Space on a focused column) calls the one `setState({season})`, so the same click selects the season in Q3 and Q5; Q1 itself only gains the outline, the bold month labels and the bracket readout. It never filters, hides or dims a column. | doc (idioms.md event × view table, D1, D3, D13) |
| P36 | Q1 on the link page is design 1 in calendar order with the 70 % and 40 % break lines drawn as static dashed lines with their group names and month counts. Round 2's re-sort switch and draggable lines (P24, P25, P31, P32) are not rebuilt: they are view settings that do not touch the link, and leaving the re-sort out keeps the season brackets, the selection handle, always visible. `state.t1` keeps its defaults. | assumed |
| P37 | Round 2's year-dot hover labels (P28) are not carried over; the column tooltip (hover or focus) still lists the four years, each labelled, and the card's key says `one year, left to right 2012 → 2015`. | assumed |
| P38 | Layout: Q1 spans the full width of the top row (twelve columns plus the group names need about 1000 px), about 230 px tall at 1280 × 720 and 290 px at 1440 × 900; the card title is the question and the page has no claim headline of its own. The shared "All seasons" button, the Esc hint and the `Season: …` readout sit once above all three cards. | assumed |
| P39 | Every state change redraws all three cards; if keyboard focus was on a Q1 column it is put back on the same month (only when the focus ring was showing, so a mouse click leaves no stray tooltip). | assumed |

**Weakness of the linking (for this view):**

- The highlight in Q1 is an outline on three of twelve columns and a bold label, with nothing dimmed (the contract forbids recolouring a Good bar). Next to Q3, which visibly changes shape, Q1 can read as "nothing happened" to someone looking at the wrong card; the bracket readout under the chart is the only print of the season's own share and is easy to miss.
- The three cards count different things for the same season: Q1 weekend days (Mar–May 65 of 106), Q3 cancelled weekend days (35), Q5 rained-out Saturdays (16). Each base is printed, but a reader can still expect them to add up or to be one population.
- The grain is the season, so clicking April selects March and May as well; the tooltip says `Click to select Mar–May` but nothing on the click itself says that three columns are about to light up.
- Clearing is by clicking the same season, Esc or **All seasons**; the first two are hidden affordances, the button and the hint line carry them.

**Checked by behaviour** (headless Brave via playwright, 1440 × 900 and 1280 × 720, fonts awaited, screenshots looked at: default, a month clicked in Q1, a Sunday bar clicked in Q5, the Saturday chip on, cleared with Esc, Split and Cells on with a selection, Jun–Aug with the Saturday chip, and the page with the feedback pill inlined by `build.py` on a scratch copy; no page errors): all three cards fit without scrolling at both sizes. Mar–May reads 65 of 106 weekend days good (61 %) in Q1, 35 cancelled days with 12 of 35 over by tomorrow (34 %) and 19 of 35 next week good (54 %) in Q3, and 4 of 16 (25 %) in Q5; Dec–Feb reads 18 of 101, 51 days, 17 of 51 (33 %), 7 of 50 (14 %) and 2 of 23 (9 %); with the Saturday chip Q3's n per season is 23 / 16 / 6 / 16 and Jun–Aug's two share bars take the hatch and `fewer than 10 days`; clicking the same season, Esc and **All seasons** each clear; a month in another season replaces the selection; keyboard Enter on a Q1 column or a Q5 bar selects and keeps focus on the same mark after the redraw; `?thumb` shows the three cards only.

**Feedback on the linked page:** none yet (nobody rated it; `prototypes/feedback-link.md` does not exist). When the user has tried it, write their verdict here and revise `link.html` in place.
