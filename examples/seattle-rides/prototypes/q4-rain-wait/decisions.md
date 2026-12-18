# Prototype decisions: Q4: When rain cancels a ride, how long until it stops?

| | |
|---|---|
| **Status** | round 1. Run unattended by `viz-auto`: every call is assumed, nobody has rated these yet |
| **Built by** | the conductor itself (no subagent launched: one chart library shared by both questions) |

## 1. Domain situation

**Read-back** (after reading every block doc in `docs/`):
- **Persona and moment of use:** Hannah, the volunteer coordinator, at the January planning meeting: laptop, shared screen, ten minutes, three volunteers watching.
- **Real need:** decide whether the club offers a next-day rain date, waits a weekend, or just cancels; and whether that rule differs by season (Q5 is folded in).
- **Conclusion the chart must let her reach:** "after a rained-out day in April–October tomorrow is dry about half the time, so a next-day rain date can work; in November–March it is dry a third of the time and one in four rained-out days lasts five days or more, so don't promise a rain date".
- **Charts she can't read:** box plot, violin, ECDF, ridgeline, radial; she reads columns, bars, a labelled dot row and a unit grid.
- **Primary task:** {summarize the distribution of days until it stops, compare the two seasons}, over the 506 rained-out days (T4, with T5 as its split).

| # | Decision | Source |
|---|---|---|
| P1 | Question for this folder: Q4, "When rain cancels a ride, how long until it stops?", with Q5 (summer vs winter) folded in because the real-need check showed one yearly number hides the answer | doc |
| P2 | Persona: Hannah, a volunteer coordinator reading everyday charts only | assumed |
| P3 | Tone: neutral quantities; no advice on the chart | assumed |

## 2. Data abstraction

| # | Decision | Source |
|---|---|---|
| P4 | A rained-out day is a day with 1 mm of rain or more (506 of 1,461). At 0.1 mm the share with a dry tomorrow is 33 %, at 2.5 mm 48 % | data |
| P5 | "Until it stops" = days from a rained-out day to the first day under 1 mm; 1 means tomorrow is dry. Counted from every rained-out day, not once per spell (199 spells average 2.5 days; counted per day the planner's question is different) | assumed |
| P6 | Waits are folded into 1, 2, 3, 4 and 5+ days (19 % of waits are 5+; the longest is 15) | data |
| P7 | Seasons: riding Apr–Oct (197 rained-out days), off Nov–Mar (309). The shares are of the season's own rained-out days, not raw counts | assumed |
| P8 | Key numbers: dry by tomorrow 52 % vs 31 %; 5+ days 7 % vs 26 %; the share with tomorrow dry is higher in the riding season in each of the four years (46/28, 49/40, 50/30, 68/29 %) | data |

## 3. Task abstraction

| # | Decision | Source |
|---|---|---|
| P9 | The main task: {summarize + distribution of days_until_dry, compare the two seasons}: analyze: discover (verify), search: explore, query: summarize and compare | doc |
| P10 | Secondary: T5, the season gap, drawn in every design as its own series | doc |
| P11 | Derived: `wet`, `days_until_dry`, `season` (data card §4) | doc |

## 4. Encoding

| # | Design | Marks | Strongest channel | Other channels | Best for | Trade-off | Principles |
|---|---|---|---|---|---|---|---|
| 1 | Grouped columns | column per wait and season | length from zero | wait → x region (ordered), season → hue | seeing both seasons' shapes and the 1-day and 5+ day gap on one baseline | the size of the gap is two bars to subtract by eye | Effectiveness: share on aligned length; Expressiveness: the wait keeps its order, season gets hue; Proximity: the two seasons sit side by side inside each wait |
| 2 | Stacked bars | segment per wait, bar per season | length (share of the whole) | season → row, wait → luminance | "tomorrow is dry" as the aligned first segment, and how long the rest runs | the middle waits are unaligned and hard to compare | Weber: aligned edges at 0 % and 100 %; Expressiveness: an ordered wait on an ordered luminance; Gestalt enclosure: the bar is one whole |
| 3 | Dumbbell per wait | two points joined per wait | position on a common scale | wait → row, season → hue | the size and direction of the gap between the seasons at each wait | the shape of one season's whole distribution is less visible | Effectiveness: position on a common scale; Gestalt connection: the joining line makes the gap the unit; Pop-out: the long gaps at 1 and 5+ days |
| 4 | Waffle | 100 cells per season | cell count (a countable share) | season → grid, wait → luminance | stating the answer to the committee as "52 of 100 vs 31 of 100" | no shared baseline for the middle waits; counts are rounded to whole cells | Expressiveness: one cell = one day in 100; Gestalt similarity: same-shade cells form a block; Stevens: area is under-read, so the numbers are printed |

Upstream-fit, per design (domain · persona · task · data):
- **1:** answers "how long" with the share per wait · columns are everyday · summarizes the distribution and compares seasons on a baseline · 506 days. Yes.
- **2:** same answer as a composition · bars and printed percentages · summarizes, compares the two outer segments · same data. Yes; weak on the middle bins, named.
- **3:** answers the season comparison · a labelled dot row reads at a glance · compare per wait, weaker on the distribution's shape · same data. Yes.
- **4:** answers it as "out of 100" · a unit grid is lay-friendly · summarizes, compares the first block · counts rounded (largest remainder) from 197 and 309 days. Yes; the rounding is stated in the hover.

Across designs: the two seasons use `docs/colors.md` season hues in designs 1 and 3, a sequential blue by wait in 2 and 4 (the wait scale); the axis is 0–60 % for columns and dumbbell (largest value 52 %), 0–100 % for the stacked bar. Every number in a title is computed by `gen_proto.py`, which also asserts that "the gap is widest at 1 day and 5+ days" holds.

Set note: a pie, an ECDF, a box plot and a strip plot were not built (persona gate, or 506 integer values over 15 positions; `docs/encoding.md`).

## 5. Build

| # | Decision | Source |
|---|---|---|
| P12 | D3 v7.9.0 (vendored copy inlined by `build.py`), plain SVG, one `draw(el, small)` per design, redrawn on resize | doc |
| P13 | Web font Public Sans, falls back to the system sans offline | assumed |
| P14 | Waffle cells by largest-remainder rounding to 100 | assumed |
| P15 | Data inlined: the 506 rained-out days with their `days_until_dry` (from `prep.py`) | data |

## 6. Open

- [ ] P4 The 1 mm threshold, which moves the headline from 33 % to 48 % (domain O3)
- [ ] P5 Counting from every rained-out day instead of once per spell (data O4, task O2)
- [ ] P6 The 5+ fold
- [ ] P7 Apr–Oct as the riding season (domain O1)
- [ ] P13 The font choice
- [ ] The design count: four contenders, not five (see the set note in section 4)
- [ ] P16 The chosen design (1 Grouped columns, runner-up 3 Dumbbell per wait): nobody has rated the set

## 7. Feedback

| Round | Design | Closeness | Status | Issues |
|---|---|---|---|---|

## 8. Outcome

Chosen by the conductor, not by a user: no one has rated these designs (section 7 and `feedback.md` stay empty). The rule is `viz-integrate` step 1, rule 3: the design whose "Best for" matches the main task most directly, ties broken by the persona's moment of use.

| # | Decision | Source |
|---|---|---|
| P16 | Chosen design: **1 Grouped columns**. The main task is to summarize the distribution and compare two seasons; "Best for" is exactly both shapes plus the 1-day and 5+ day gap on one baseline | assumed |
| P17 | Runner-up: **3 Dumbbell per wait**, which draws the gap itself; the grouped columns print the values instead and keep the shape of each season, which the committee needs to see | assumed |
| P18 | Design 2 lost: it makes "tomorrow is dry" a clean first segment, but the middle waits (2, 3, 4 days) are unaligned and the distribution reads less well | assumed |
| P19 | Design 4 lost: it states the answer as "52 of 100 vs 31 of 100" for a presentation, but has no baseline for the middle waits and rounds the counts; it stays a candidate if the committee wants a presentation slide | assumed |
| P20 | Mixed in from others: nothing; the printed percentages cover the size of the gap (design 3's strength) | assumed |

## 9. Idiom round (round 2)

Built `interactive.html` from design 1 with the idioms `docs/idioms.md` names for T4. Checked by script and screenshot (hover counts, the month overlay, the thin-n warning); no user has reacted, so the verdict stays open.

| # | Idiom → what it does | Source |
|---|---|---|
| P21 | Details on demand → hovering a column prints its count ("Apr–Oct: 103 of 197 rained-out days end after 1 day (52 %)") | doc |
| P22 | Coordinate (receives a selection) → a month picker stands in for the month chosen in Q1; that month's own share per wait is drawn as a tick over the season columns, with its n | doc |
| P23 | Focus+context → the selected month (focus) over its season columns (context), one view | doc |
| P24 | A month with fewer than 15 rained-out days (only July, 7) gets the readout "Only 7 days: read it as a note, not a rate" | assumed |
| P25 | Not built, as decided: change, filter, aggregate on demand, a changeable threshold (`docs/idioms.md` O1) | doc |

**Weakness of the idioms:** the month tick spans the whole group of two columns, so it reads as a comparison with both seasons although it belongs to one; and a single month's n (7 to 72) is much smaller than the season's. **Feedback:** none yet (assumed: the behaviour lands).

## 10. Link round (round 3)

Linked in `prototypes/link.html` (Q1 months → Q4 rain waits) on `month`: this question receives the selection. Checked by script and screenshot. **Feedback:** none yet.

| # | Decision | Source |
|---|---|---|
| P26 | Receives `month` from Q1: the same overlay as the interactive page, driven by a click on a Q1 column | doc |
| P27 | The two views keep their own scales, as the contract says | doc |
