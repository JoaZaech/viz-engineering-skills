# Prototype decisions: Q3: When rain cancels a ride, how long does it last?

| | |
|---|---|
| **Status** | round 1. run unattended (viz-auto): every judgement call is assumed, nobody has rated these four designs yet |

## 1. Domain situation

**Read-back** (written after reading domain-situation, data-abstraction, task-abstraction, encoding, colors and shared-encoding, before any design).

- **Persona and moment of use.** Dana, 46, a hospital nurse who volunteers as ride coordinator of a ~60-member club. She reads bar charts, line charts and a calendar, not box plots, ECDFs or statistics. The moment: the evening after a Saturday ride was cancelled by rain, at a laptop, deciding whether to offer Sunday, next weekend or nothing; and, at a laptop in a planning session, writing the club's rain-out rule.
- **Real need behind the question.** Choose between "ride tomorrow", "ride next weekend" and "no make-up", and tell members how long to hold a free date. The trap: "how long does it last" alone makes next weekend look safer than it is. Rain is over within 6 days on 91% of cancelled weekend days, yet the same weekday a week later is a good riding day on only 36%.
- **Conclusion the chart must let her reach.** Rain ends within 1 to 2 days on 64% of cancelled weekend days (88 of 137) and within 6 on 91% (124 of 137); but next weekend is no safe fallback: good on 49 of 136 (36%). n is shown (137 and 136).
- **Charts she can't read.** Box plot, violin, ECDF/density, strip/beeswarm, radial charts, statistics vocabulary.
- **Primary task as {action, target}.** T3b: *summarize* the *distribution* of `wet_days_left` over the 137 cancelled weekend days; T3c: *compare* two shares of those days, "rain over by tomorrow" (`wet_days_left` = 1) against "next week, same weekday, good" (`next_week_good`). Discover, lookup. Both parts are in every design.

| # | Decision | Source |
|---|---|---|
| P1 | Stakeholder is Dana (S1); the question is Q3 as the domain doc words it; the page header is that question, numbered | doc |
| P2 | "Cancelled" = precipitation of 1 mm or more on a Saturday or Sunday; "good" = under 1 mm, high 10 °C or more, wind under 6 | doc |
| P3 | Tone: neutral. Titles state quantities or name the chart's content; they don't judge ("only", "safe", "risky" are kept off the page) | assumed |

## 2. Data abstraction

| # | Decision | Source |
|---|---|---|
| P4 | Items: the 137 rained-out weekend days (61 Saturdays, 76 Sundays), from the 1,461-day file; 92 separate wet spells; the days are not independent, every count is a count of days | data |
| P5 | `wet_days_left` = days from the cancelled day to the end of its run of consecutive rained-out days (over all 7 weekdays), counting the day itself; values 1–10, 12, 13 (none at 11); binned 1…6 and 7+ (7 to 13) per shared-encoding | doc |
| P6 | `next_week_good` = `is_good_day` on the same weekday 7 days later; no value for 2015-12-27 (no day a week later), so the share is 49 of **136**, not 137; shown as its own "no day a week later" segment in design 2 and in every n | doc |
| P7 | Weighting per cancelled day (not per spell), as the task doc defines it | doc |
| P8 | The data are inlined as the 137 rows (`date`, weekday, `left`, `spell`, `nw`) computed by a script from `data.csv`; every count and percentage on the page is computed in the page from those rows | data |

Key numbers shown (script output, checked against data-abstraction.md and encoding.md):

| Days left | Cancelled days | Share of 137 | Rain over within | Next week good |
|---|---|---|---|---|
| 1 | 55 | 40% | 40% (55) | 23 of 55 (42%) |
| 2 | 33 | 24% | 64% (88) | 12 of 32 (38%; one day has no value) |
| 3 | 13 | 9% | 74% (101) | 5 of 13 (38%) |
| 4 | 5 | 4% | 77% (106) | 2 of 5 (40%) |
| 5 | 11 | 8% | 85% (117) | 5 of 11 (45%) |
| 6 | 7 | 5% | 91% (124; exactly 90.5%) | 1 of 7 (14%) |
| 7+ (7 to 13) | 13 | 9% | 100% (137) | 1 of 13 (8%) |
| All | 137 | | | 49 of 136 (36%) |

Also from the script: 2 or more days left, next week good on 26 of 81 (32%) against 23 of 55 (42%) when 1 day is left.

## 3. Task abstraction

| # | Decision | Source |
|---|---|---|
| P9 | Main task: T3b summarize the distribution of `wet_days_left` (what is typical, how often it is 1, how long the tail is), then T3c compare the share "over by tomorrow" with the share "next week good" (discover; lookup; summarize, then compare) | doc |
| P10 | `wet_days_left` first, `spell_length` not drawn (task O4: total spell length is the idiom-phase alternative key) | doc |
| P11 | Secondary use: Dana quotes exact figures in the rule, so every design prints the values and the `k of n` | assumed |

## 4. Encoding

| # | Design | Marks | Strongest channel | Other channels | Best for | Trade-off | Principles |
|---|---|---|---|---|---|---|---|
| 1 | Histogram + two share bars (atlas: distribution + comparison; encoding.md design A, its chosen design) | aggregate bar: one column per days-left bin (count), then two bars (shares) in a second panel | position on an ordered key axis, count as length from zero; shares as length on 0–100 % | status → hue (Rained out, Good); n → printed text; cumulative share → printed row under the columns | T3b: the whole spread and the tail, then T3c: the two shares side by side on one scale | does not show whether the two events are related; the 7+ column spans 7 values; two panels with two scales (count, percent) to read across | Effectiveness: count and share both on aligned length from zero; Expressiveness: an ordered integer keeps its order on position; Gestalt proximity: the two shares sit in their own panel so they are not read as bins; Gestalt similarity: one hue per status |
| 2 | Stacked histogram (atlas: composition; encoding.md design B) | aggregate bar, stacked: good, not good, no day a week later | position on an ordered key axis, count as length from zero | outcome → hue (Good, Neutral, hatch for no value); `k of n` and % per column as text; dashed outline flags a column under 10 days | T3c's relation: is next week better after a short rain? (42% after a one-day spell, 32% after longer ones) | the two shares to compare (40% and 36%) are not on one scale; only the bottom (good) segment is on the baseline, the rest float on top | Effectiveness: the good segment sits on the baseline, so it is the aligned one; Weber: the upper "not good" segment is read by unaligned length, so it is the neutral grey; Gestalt enclosure: the column is the cancelled days of that length; Popout: green on grey |
| 3 | Table with in-cell bars (atlas: tables-values; encoding.md design C) | one row per bin, a bar in three cells (count, cumulative share, next week good) plus text | row order (key), then in-cell length; the two percent columns share one 0–100 % scale | status → hue; `k of n · %` printed; hatch and dashed outline on `next week good` bars under 10 days | writing the rule: exact figures to quote; the two share columns line up row by row | the shape of the distribution is a column of short bars, not a skyline; three scales in one table (each labelled) | Expressiveness: exact values printed beside the length; Effectiveness: the two share columns share one scale, so the lengths compare across; Gestalt connection: the row ties the three values of one bin together; Gestalt continuity: the eye runs down the aligned bar starts |
| 4 | Rain-over-by-day bars against next week good (atlas: comparison, bar chart on a derived cumulative share) | aggregate bar: one per "rain over within k days" (cumulative share of 137), plus one bar for next week good, with a dashed reference line | length from zero on one 0–100 % scale, a single panel | status → hue; n → printed text under each bar; dashed reference line at the next-week level | T3c: the conclusion in one picture, every "over within k" bar next to the 36% line; the 64% and 91% are bar heights, not a printed row | hides the shape (the cumulative bars only rise, so the 55-day first bin and the tail are implicit); "within k" is a derived running total that can be misread as k separate shares; the 1-day bar is only 4 points above the line | Effectiveness: both quantities on one aligned length scale from zero; Gestalt continuity: the dashed line carries the 36% level across all bars; Gestalt proximity: the next-week bar sits apart, after a gap; Stevens: percent as length is judged almost linearly |

**Upstream-fit** (the four checks, per design):

1. Design 1. *Domain:* gives "how long" (histogram) and the fallback comparison (two bars), the two inputs of the rule. *Persona:* bar charts only; the first column is the tallest, the tail is visible without reading statistics. *Task:* T3b (distribution) then T3c (two shares) in that order, left to right. *Data:* counts from 0, shares on 0–100 %, `k of n` with n 137 and 136, bins 1…6 and 7+.
2. Design 2. *Domain:* answers "does a short rain make next week safer" which the real need (the trap) raises. *Persona:* stacked bars are an ordinary bar chart; the legend is written on the chart. *Task:* serves T3c's relation, T3b's shape; the 36% vs 40% comparison is by the legend total and the printed rows, not on one scale, so T3c is only partly served. *Data:* n per column is printed, columns under 10 days are dashed, the one day with no value has its own segment.
3. Design 3. *Domain:* the rule needs exact numbers to quote. *Persona:* Dana reads tables and bars. *Task:* lookup of any bin's count, cumulative and next-week share; the comparison is row by row. *Data:* all values printed with `k of n`; thin rows hatched.
4. Design 4. *Domain:* puts the trap on one picture: rain is over soon, and next week is still good on only about a third. *Persona:* plain bars; "rain over within N days" is everyday language; no ECDF vocabulary on the page. *Task:* T3c as the main read, T3b only as the running total (the 64% and 91% in the brief are bar heights). *Data:* shares of 137 and 136 on 0–100 %, `k of n` printed per bar, n in the axis caption.

**Decisions that hold across designs**

| # | Decision | Source |
|---|---|---|
| P12 | Colours only from docs/colors.md (its D3 snippet is copied): count of cancelled days and the "rain over" shares = Rained out (area fill + 1.5 px main-hex outline); "next week good" = Good; "not good" and "no value" = Neutral; hatch = no value (design 2) and thin evidence (design 3); gridline, axis and text roles from the Fixed roles table | doc |
| P13 | Shares on length from zero on a fixed 0–100 % scale; counts from zero, value axis top = round number above the largest bar (60, computed from the data) | doc |
| P14 | One web font: IBM Plex Sans (Google Fonts link, system sans fallback); all text 12 px or larger (the smallest is the 12 px table scale ticks); no clipped or overlapping labels at 1440×900 and 1000×620 | doc |
| P15 | Labels on the marks (counts and percentages on or above the bars, direct legend in design 2, annotation for the dashed line in design 4); tooltips on every mark | assumed |
| P16 | The x label for `wet_days_left` is "Rainy days left, counting the cancelled day" (1 = the cancelled day is the last wet day, i.e. over by tomorrow); the 7+ column is labelled "7+ (7–13)", the 13 computed from the data | assumed |
| P17 | The "over by tomorrow" share bar (design 1) uses the Rained-out hue because it is the first bar of the histogram's panel (encoding.md: "the first bar of the same panel"), though its meaning is "rain is over" | doc |
| P18 | 124 of 137 is 90.5%, printed as 91% (the encoding doc's own rounding); the brief's "~90%" is this value | doc |
| P19 | Thin-evidence flag (under 10 items, shared-encoding): applied to shares and `k of n` rows (design 2 columns 4 and 6, design 3 "next week good" bars of rows 4 and 6), not to histogram counts, where the bar's length is the count itself and is printed. In design 2 the flag is a dashed outline only; the hatch stays reserved for the "no day a week later" segment so one pattern does not mean two things | assumed |
| P21 | Design 4 (cumulative bars) is built as a contender although encoding.md dropped the ECDF: it is the printed cumulative row promoted to ordinary bars on the shared 0–100 % scale, captioned in plain words ("rain is over within this many days") | assumed |
| P22 | Design 4's last bar is labelled "13" (rain over within the longest wait in the data), not "7+": a cumulative bar needs a number of days, not an open bin | assumed |
| P23 | Design 2 states T3c's headline figure as the legend total "49 of 136 (36%)" and the per-column rows, because a 36% bar would not sit on the baseline of a stack | assumed |
| P24 | Design 3 has no separate "share of 137" column: the share is printed beside the count bar ("55 · 40%") and the cumulative share is its own bar column, so two columns carry bars on one 0–100 % scale | assumed |
| P20 | Page layout: header line with the numbered question, one title per design, chart filling the viewport, pill nav bottom-left (`1`–`4`, `0` = All), "All" = 2×2 grid of cards; the same `draw(el, small)` renders the full view, the card and the thumbnail (it switches to its compact layout below 760 px wide) | doc |

## 5. Build

- D3 v7.9.0 from the pinned jsDelivr URL as a plain `<script src>`; hand-written SVG with D3 scales and joins; no other library, no build step. `build.py` inlines D3 later.
- Page contract: globals `D` (array of four designs, each with `short`), `cur` (0-based, -1 = All) and `show(i)`; `<header>` with the page title; `<nav>` buttons and All-grid cards carry `data-design="1".."4"`; `#n` opens design n, `#0` the All grid; keys `1`–`4` and `0`.
- Data: the 137 rows are one inlined JSON array; the page derives bins, cumulative shares and shares from it.
- Screenshots taken with `shot.py` (Brave via playwright) on a copy vendored with `build.py --vendor`, at 1440×900 (each design and the All grid), 1000×620 (each design) and a 560×340 thumb-style check; 0 console errors; each looked at and fixed (clipped bottom rows in designs 1 and 2, overlapping caption and values, grid cards drawn before the grid had its final size). **Not checked:** `compare.html` and the hub (build.py has not run); the `?thumb` look with `feedback.js` hiding the chrome (only simulated by hiding header and nav; thumbnails render at 1440×810 and are scaled).
- Compact layout (card or any chart under 760 px wide), re-checked at 1300×760 after the conductor's check: design 2's legend becomes two rows of two over the short columns 3 to 7 (second label shortened to "Not good: 87"); design 3 keeps only the two end ticks (0 and 60, 0% and 100%) in the column headers; design 4 right-aligns the "Same weekday next week is a good day" label to the plot edge so it keeps its margin. Full-size layouts are unchanged.
- At 4x zoom the bar outlines of design 3 show only anti-aliasing at the top edge; no seam in the marks.

## 6. Open

Every call below is **assumed** unless marked otherwise; the conductor should copy them into `docs/questions-for-user.md` as `prototype q3-rain-length P<n>` (this run could only write inside the prototype folder).

- [ ] P3 neutral titles that state quantities, not judgements
- [ ] P11 Dana quotes exact figures in the rule, so every design prints values and `k of n`
- [ ] P15 labels on the marks and tooltips on every mark, no legend except design 2's direct one
- [ ] P16 wording "Rainy days left, counting the cancelled day" for `wet_days_left`, and "7+ (7–13)"
- [ ] P19 thin-evidence flag on shares and per-column shares, not on histogram counts; dashed outline only in design 2
- [ ] P21 Design 4 (cumulative bars) is a contender although encoding.md dropped the ECDF for the persona gate: it is the printed cumulative row promoted to bars, drawn as ordinary bars on the shared 0–100 % scale with the plain-language caption "rain is over within this many days". Dana may still find a running total hard; the row in designs 1 and 3 is the safer reading of the same numbers
- [ ] P22 Design 4's last bar is labelled "13" (rain over within the longest wait in the data), not "7+", because a cumulative bar needs a number of days, not an open bin
- [ ] P23 Design 2's headline figure for T3c is the legend total "49 of 136 (36%)" and the per-column rows, since a 36% bar would not sit on the baseline of a stack
- [ ] P24 Design 3 has no "share of 137" column: the share is printed beside the count bar ("55 · 40%") and the cumulative share is its own bar column, so two columns carry bars on one 0–100 % scale
- [ ] P25 Design 1 (histogram + two share bars) chosen in the user's place: its "Best for" is the main task (T3b then T3c); runner-up design 2 (stacked histogram), whose next-week split is a round-2 idiom candidate

Observations about the block docs (left alone):

- encoding.md says the encoding for "over by tomorrow" is `wet_days_left` = 1 (share of 137); the matching reading "next week good" uses 136; both are printed here. Nothing in the docs is wrong, but the shared bases (137 and 136) mean the two bars of design 1 are not strictly comparable days; the doc notes this as the design's weakness.
- encoding.md writes the cumulative row as "91 %" and the brief rounds it to "about 90 %": the exact value is 90.5%.
- encoding.md lists `wet_days_left` as taking 12 distinct values in 1–13 (none at 11); the script agrees (1–10, 12, 13).

## 7. Feedback

| Round | Design | Closeness | Status | Issues |
|---|---|---|---|---|

## 8. Outcome

**Chosen: design 1, Histogram + two share bars** (**assumed**, chosen by the conductor in the user's place: nobody rated the set).

- **Why it was picked.** The main task is T3b (the distribution of days of rain still to come) and then T3c (compare "over by tomorrow" with "next week good"), in that order (P9). Design 1's "Best for" is that sequence: the whole spread and tail first, then the two shares side by side on one 0–100 % scale. It is also `docs/encoding.md`'s chosen design and the one that keeps the trap in view (40 % over by tomorrow, only 36 % good next week).
- **Runner-up: design 2, Stacked histogram.** It is the only one that shows whether next week is better after a short rain (42 % after a one-day spell, 32 % after longer ones), but the two shares to compare are not on one scale, so T3c is only partly served. The relation it shows is a candidate idiom (colour the histogram by next-week outcome on demand) for round 2.
- **Lost: design 3, Table.** The best source of exact figures for writing the rule, but the shape of the distribution is a column of short bars. Its printed values and `k of n` are already on design 1's marks and tooltips.
- **Lost: design 4, Rain over by day N against next week good.** Puts T3c in one picture but hides the shape of the distribution, and its running totals can be misread as separate shares. It is also the cumulative (ECDF-like) form that `docs/encoding.md` dropped for the persona gate (P21).
- **Mixed in:** nothing yet.

**Upstream-fit of design 1** (all **assumed**): Domain: yes, it gives "how long" and the fallback comparison, the two inputs of the rain-out rule. Persona: yes, bar charts only; the tallest first column and the visible tail need no statistics. Task: yes, T3b then T3c, left to right. Data: yes, counts from 0, shares on 0–100 %, `k of n` printed with n 137 and 136, bins 1…6 and 7+.

## 9. Idiom round (round 2)

`interactive.html` is design 1 (histogram + two share bars, the chosen design) with the T3 idioms of `docs/idioms.md`, and no more. One page, one design, a plain `<header>`, no `1`–`N` nav. All numbers come from the 137 inlined rows of `data.csv`; the page computes them (no number is typed in). Round 2 is a run in the user's place, so nobody has rated it: **assumed** rows are for the user to confirm.

| # | Idiom → what it does, with its own weakness | Source |
|---|---|---|
| P26 | **Change: Plain or Split by next week.** A two-word switch (Columns: Plain / Split by next week, default Plain). Split turns each column into the stack of cancelled days with a good same weekday a week later (Good hue, on the baseline), without (Neutral, on top) and the one day with no day a week later (hatch); under the columns it prints `k of n` and the percent good, a column whose percent rests on fewer than 10 days gets a dashed outline, and the legend sits on the chart. The share panel stays. Unfiltered it gives 23 of 55 (42 %) after a one-day spell. **Weakness:** the columns change meaning (rained-out days become days by next week), only the bottom segment sits on the baseline so the grey top segment is read by unaligned length, and the layout keeps the room of the split rows in Plain too (a blank strip under the cumulative row) so a column has the same height in both modes. | doc |
| P27 | **Details on demand: hover, focus or tap a column or a share bar.** The days-left value, count, share of the shown base, rain over within k days, next week good `k of n`; on **7+** a small table of the seven values it hides (unfiltered 7: 2, 8: 2, 9: 4, 10: 1, 12: 2, 13: 2 days), which follows the filters. Columns and bars are focusable (Tab), the focus ring is an ink outline, a tap pins the box, Esc or a click elsewhere closes it. **Weakness:** it is still hover, focus or tap: the one fact each task needs (the range 7–13) is also printed on the axis and nothing else depends on it; the tooltip box covers part of the neighbouring marks while open. | doc |
| P28 | **Filter: season, with a ghost layer.** Five chips (All seasons, Dec–Feb, Mar–May, Jun–Aug, Sep–Nov), one at a time; clicking the pressed chip, All seasons or Esc clears it. The histogram and both share bars are recomputed for that season's cancelled days; the count axis stays at 60; the all-seasons columns stay behind as a dashed outline (key "All seasons" top right); both share bars get a dashed tick at the all-seasons share (40 %, 36 %) with the label `All seasons 40 %` under the bar; the readout names the base (`Dec–Feb: 51 cancelled days (of 137)`). Checked: 51, 35, 12, 39 days; 17 of 51 / 12 of 35 / 9 of 12 / 17 of 39 over by tomorrow; 7 of 50 / 19 of 35 / 10 of 12 / 13 of 39 next week good. **Weakness:** a small season gives small bars that are hard to read the shape of (Jun–Aug: 12 days, columns of 9, 2, 0, 0, 1, 0, 0); two outlines (ghost and ticks) plus the filled bars is the busiest state of the page; one season at a time, so two seasons cannot be compared at once (the ghost is the only comparison). | doc |
| P29 | **Filter: weekday, Both, Saturday or Sunday.** Default Both; Saturday shows the 61 Saturdays that T5 counts (22 over by tomorrow, 24 of 61 next week good), and with a season n is 23 / 16 / 6 / 16 as T5 prints; Sunday shows 76. The readout names the join (`Saturdays: 61 cancelled days, the Saturdays counted in the Sunday view`). **Weakness:** the chip joins T3 to T5 only by its wording; the T5 selection does not set it (D5); the Sunday readout does not say that a Sunday after a rained-out Saturday is T5's question. | doc |
| P30 | **Thin-evidence flag follows the filter.** A share bar whose base is under 10 days is hatched with a dashed outline and says `fewer than 10 days` (Jun–Aug with Saturday: 6 days; Jun–Aug with Sunday: 6); histogram counts are never flagged in Plain (their length is the count), in Split the flag is the dashed column outline. **Weakness:** the hatch hides most of the hue of a short bar and the title still prints a percent of 6 days (for example 100 %), so the flag is a caption and not a block. | doc |
| P31 | **The state is a global, in memory, for round 3.** `state = { season, weekday, t3: { split } }` on `window` (the shape of idioms.md's `state`, without the T1 and T5 keys), changed by `setState(patch)` or `setSeason(name or null)`, `setWeekday('both' or 'Saturday' or 'Sunday')`, `setSplit(bool)`; `onStateChange(fn)` (returns an unsubscribe) and a `statechange` event on `window` with a copy of the state in `detail` tell a linking page when it changed; `Q3.summary()` returns the shown n, shares and bins. A setter that changes nothing fires nothing, so a link that sets T3 from another view cannot loop. No URL hash, no browser storage (D14). **Weakness:** it is one page's state, not a shared bus: round 3 must wire the three views to it; a reload starts at All seasons. | doc |
| P32 | **Controls sit in a row above the chart, not under the histogram.** idioms.md puts the Plain / Split switch "under the histogram"; here the three groups (Columns, Season, Weekday) are one real-button row (`aria-pressed`) above the readout so the whole row is one Tab sequence and the chart's whole height stays for the marks. **Weakness:** the switch is a little further from the columns it changes. | assumed |
| P33 | **The ghost and the ticks follow the weekday filter.** With a season selected, the all-seasons ghost and ticks are for the same weekday filter (Saturday: ticks at 36 % and 39 %, from 22 and 24 of 61), not the 40 % and 36 % of all 137 days, so a season is compared with the days it is a part of. **Weakness:** the ticks are 40 % and 36 % only with Both; the label says `All seasons` without the weekday (the readout names it). | assumed |
| P34 | **The title is computed from the shown days:** `Rain is over within two days on N % of cancelled days` (64 % unfiltered, 59 % in Dec–Feb, 57 % for Dec–Feb Saturdays), one line, no list of numbers. **Weakness:** it stays a share of however few days are shown (100 % for 6 days), so it needs the readout beside it. | assumed |
| P35 | **Esc clears the season and the open tooltip; there is no click on a mark that selects a season in this page.** The season is chosen only with the chips; round 3's T1 months and T5 bars are the marks that select it. **Weakness:** the chips are far from the marks, and a season stays selected until cleared. | assumed |
| P36 | **Minimum size and layout.** Chart at least 700 × 540 px, the page scrolls below that; the compact layout below 760 px chart width puts `k of n` on two lines and the all-seasons label on two lines. Built for a laptop (1280 × 720 and up); **not** a phone layout. **Weakness:** on a narrow window the page scrolls sideways. | assumed |

**Verified** (Brave via playwright, 1440 × 900, 1366 × 768, 1280 × 720, 1000 × 620, 760 × 600; 0 console errors): default; Split; Split and Dec–Feb; Plain and Dec–Feb; Saturday and Dec–Feb; Saturday only (61); Jun–Aug and Saturday (thin); Sep–Nov and Saturday with the 7+ box open; Sunday and Sep–Nov; keyboard focus on a column, on 7+ and on a share bar; Esc clearing a season. Saturday gives 61 cases and 23 / 16 / 6 / 16 by season; Both gives 51 / 35 / 12 / 39 days and the shares of `docs/idioms.md`'s reference table. Fixed in the pass: the first draw recursed (a `redraw` I had put on `window`), the all-seasons labels under the two bars overlapped at 1000 px, the split rows sat too close to the cumulative row, the tooltip covered the axis labels, and the chart was clipped on a short window. **Not checked:** the `?thumb` look and the feedback pill (they appear only after `build.py` inlines them); a touch device.

**Feedback** on this page goes to `feedback-interactive.md`; nobody has reacted yet.

## 10. Link round (round 3)

| | |
|---|---|
| **Status** | round 3 built, unattended (viz-auto): `prototypes/link.html` (top level), one plain D3 page with the three chosen designs as three cards (Q1 across the top, Q3 and Q5 below) driven by ONE `state` object (`window.state`, `window.setState(patch)`; in memory only, no storage, no URL hash). Nobody has tried it yet; every row below is **assumed** unless it says **doc** or **data**. |
| **Questions linked** | Q1 (months by good share, design 1 in calendar order), Q3 (rain length: histogram plus two share bars, with the season filter and ghost, the Saturday chip and the split switch) and Q5 (Sunday after a rained-out Saturday: bars per season, with the cells switch). Q3 is the card this file's design 1 became. |
| **Shared dimension** | `season`, with `month` nested in it (`docs/shared-encoding.md`, linkable dimensions). The selection grain is the season; a month, a bracket or a Sunday bar is only the handle (idioms.md D1). The second dimension is the rained-out Saturday: the 61 Saturdays T5 counts are 61 of the 137 cancelled days T3 counts, reached with T3's **Saturday** chip. |
| **How the views coordinate** | a click on a month (or its bracket) in Q1, or on a bar (or a cell) in Q5, selects its season; clicking the same season again, pressing **Esc** or **All seasons** clears it. Q1: the season's three columns get the 2 px ink outline and bold month labels, the bracket prints the season's pooled share (`Mar–May: 65 of 106 weekend days good · 61%`); nothing is dimmed or hidden. Q5: the season's bar gets the ink outline and bold label, the other three bars and the 26 % line stay. Q3: filtered to that season's cancelled days (51 / 35 / 12 / 39), count axis fixed at 60, dashed ghost of the all-seasons columns, dashed ticks at 40 % and 36 %, readout `Dec–Feb: 51 cancelled days (of 137)`. T3's **Saturday** chip reduces Q3 to the 61 cancelled Saturdays (23 / 16 / 6 / 16 with a season) and its readout names the join; Q5 does not change with it. Split, cells and the chip are view settings that a selection survives. |
| **Source of the coordination** | `docs/idioms.md` "Cross-view linking" (the event × view table and the `state` object) and `docs/shared-encoding.md` linkable dimensions; nothing is added to what they specify. Colours and encodings are the contract's: Good hue for Q1 and Q5 bars, Rained-out hue for Q3's columns, the ink outline for the selection, the dashed Reference-line role for the ghost and ticks. |

| # | Decision (this view's part of the link, and what was assumed while building it) | Source |
|---|---|---|
| P37 | Q3 is the target of the shared selection and the owner of the Saturday join. A selected season filters the 137 cancelled days to its own (51 / 35 / 12 / 39), the count axis stays at 60, a dashed ghost of the all-seasons columns stays behind, both share bars get a dashed tick at the all-seasons share (40 %, 36 %) with `k of n` recomputed, and the readout names the base (`Dec–Feb: 51 cancelled days (of 137)`). Clearing restores all 137 and removes the ghost. | doc (idioms.md T3 filter row, D3, D11), data |
| P38 | The **Both | Saturday | Sunday** chip stays in Q3 and is the T3 ↔ T5 join: Saturday shows the 61 cancelled Saturdays that Q5 counts (n per season 23 / 16 / 6 / 16, checked against Q5's `k of n`), and the readout says `the Saturdays counted in the Sunday card`. Q5 does not react to the chip (it is always Saturdays). With Saturday and Jun–Aug the two share bars (n 6) take the hatch, the dashed outline and `fewer than 10 days`. | doc (idioms.md D5, T3 weekday row), data |
| P39 | Round 2's five season chips are removed from Q3 on the link page: the season is set only by the shared selection (Q1 or Q5) and cleared by the shared **All seasons** button, Esc or the same click. Split by next week and the weekday chip stay in the Q3 card as its own settings. | assumed |
| P40 | The ghost and the ticks follow the weekday chip, as in round 2 (P33): with Saturday on, "all seasons" means all 61 Saturdays, so the ticks read 36 % and 39 % rather than 40 % and 36 %, and the key says `All seasons`. The count axis stays at 60 whatever the chip. | assumed |
| P41 | Compact build for a three-card page: count ticks every 20 (every 30 when short), the `(7–13)` line under 7+ is dropped (the tooltip lists the seven values, as before), the cumulative row stays, Split prints `k of n` and the percent under each column; the Split key sits over the short columns. At 1280 × 720 the histogram is about 110 px tall in Plain and about 75 px in Split, so the small columns are read from their printed counts. | assumed |
| P42 | The page has no claim headline for Q3 (round 2's `Rain is over within two days on 64 % …` moves with the filter and would compete with the readout); the card title is the question and the readout line carries the base. | assumed |

**Weakness of the linking (for this view):**

- Q3 is the only view whose data changes with a selection; Q1 and Q5 only outline. A reader can take Q1 and Q5 to be filtered too. The readout, the ghost and the ticks say what Q3's base is, but nothing on Q1 or Q5 says "these two are not filtered".
- The Saturday join is not drawn: Q5 shows no sign that Q3 now counts its 61 cases. The match (Dec–Feb `2 of 23` in Q5 and `n 23` under Q3's bars) is made by the reader comparing printed numbers, and the Saturday chip is easy to leave on after the question changes.
- Different bases again: Q3 counts cancelled days (both weekend days), Q5 Saturdays; with the chip off the season n of Q3 (51 for Dec–Feb) is not Q5's n (23), and one Sunday (2013-12-01) is in Dec–Feb in Q3 while its Saturday is in Sep–Nov in Q5 (idioms.md O8).
- On a 720 px high laptop the histogram in Split mode is small (about 75 px), and the filtered bars of Jun–Aug (12 days) are a few pixels high, by design (D11).

**Checked by behaviour** (headless Brave via playwright, 1440 × 900 and 1280 × 720, fonts awaited, screenshots looked at: default, a month clicked in Q1, a Sunday bar clicked in Q5, the Saturday chip on, cleared with Esc, Split and Cells on with a selection, Jun–Aug with the Saturday chip, and the page with the feedback pill inlined by `build.py` on a scratch copy; no page errors): all three cards fit without scrolling at both sizes. Mar–May reads 65 of 106 weekend days good (61 %) in Q1, 35 cancelled days with 12 of 35 over by tomorrow (34 %) and 19 of 35 next week good (54 %) in Q3, and 4 of 16 (25 %) in Q5; Dec–Feb reads 18 of 101, 51 days, 17 of 51 (33 %), 7 of 50 (14 %) and 2 of 23 (9 %); with the Saturday chip Q3's n per season is 23 / 16 / 6 / 16 and Jun–Aug's two share bars take the hatch and `fewer than 10 days`; clicking the same season, Esc and **All seasons** each clear; a month in another season replaces the selection; keyboard Enter on a Q1 column or a Q5 bar selects and keeps focus on the same mark after the redraw; `?thumb` shows the three cards only.

**Feedback on the linked page:** none yet (nobody rated it; `prototypes/feedback-link.md` does not exist). When the user has tried it, write their verdict here and revise `link.html` in place.
