# Interaction idioms: Weekend rides in Seattle

Terms are defined in the `viz-encoding` skill's handling-complexity.md (the idiom phase's reference). Tasks come from `docs/task-abstraction.md`; the static design each idiom is added to is the one chosen in `prototypes/<question>/decisions.md` section 8 (all three chosen unattended, so **assumed**), with its weakness from `docs/encoding.md`. `viz-prototype` round 2 builds these per question, round 3 builds the cross-view link from the "Cross-view linking" section, and `viz-integrate` builds the application from it.

| | |
|---|---|
| **Status** | draft: 9 open questions, see docs/questions-for-user.md under `## docs/idioms.md`. Written in an unattended run: nobody was available, so every row below is **assumed** unless it says **doc** or **data**. |
| **Scope** | Interaction and multiple-view idioms only. The static encoding is in docs/encoding.md; colours in docs/colors.md; the shared axes and the linkable dimensions in docs/shared-encoding.md; the build is in viz-prototype and viz-integrate. |
| **Persona gate** | Dana: bar, line and calendar literacy only, a laptop, 20–30 minutes. Every control is a click on a mark or a two-word switch with words she already uses; nothing needs a drag-to-select range, a statistics term or a hover to be understood (hover only adds detail, never the one fact a task needs). |

What an idiom must earn: each one below answers a named weakness of the chosen still image or a task step the still image cannot take (the same test `viz-integrate` applies to every chart). The default for everything else is "not needed".

## T1: compare and rank all 12 months on `good_share`, then locate the break points and read each level (discover/verify; browse; compare, then identify; extremes and trend)

**Static design (from prototypes/q1-months, design 1; docs/encoding.md A):** Columns in calendar order Dec → Nov, one bar per month on a fixed 0–100 % scale, four year dots per bar, dashed break lines at 70 % and 40 % with the group names in the margin, season brackets under the months, `n` under each month · **its weakness:** the order among near-tied months is not read from the picture (Jun 83 %, Sep 83 %, Aug 86 %), the break lines are drawn by assumption, and the dots do not say which year is which.

**Idioms needed:** change (re-sort, move the break lines), select (the link handle), details on demand (year labels), and a focus layer for the linked selection. Not needed: filter, zoom, small multiples, re-aggregation. Twelve columns and 48 dots fit one screen at full size and all 12 levels are always drawn (shared contract), so nothing is hidden by default.

| Family | Idiom | Decision | Why the task needs it |
|---|---|---|---|
| **Manipulate** | change: re-sort | A two-word switch above the chart, **Calendar order | Best to worst**. Default Calendar order. Best to worst orders the 12 columns by exact `good_share`, descending, with a ~300 ms animated move that keeps each column's identity (two states only, so animation is the right tool). The rank number (1–12) prints under the month name; months whose whole-percent labels are equal share a rank number and keep calendar order between them. Break lines stay where they are (they are horizontal). Season brackets are not drawn in this order (the three months of a season are no longer neighbours), so a selected season is shown by the outline on its three columns alone. | The planner reads rank on the weakness named above: "which is fourth, Jun or Sep?". The calendar order stays the default because she fills the calendar in that order and the shared month axis is never re-sorted in the default view. |
| **Manipulate** | change: move the break lines | Each dashed line (70 % and 40 %) can be dragged up or down, snapping to whole percents; the group names and the "n months" counts in the margin follow ("5 months at 70 % or more"). A **Reset lines** link restores 70 / 40. Keyboard: focus the line, arrow keys move it by 1 point. | The task is "locate the break points". They were drawn by assumption (encoding O1); the planner decides her own drop line and sees at once which months move across it. Lowest priority of T1's idioms (cut it first if the build is short). |
| **Manipulate** | select | Click a month column, its label or a season bracket selects that **season** (the month is only the handle; see D1). Click it again, press Esc, or use **All seasons** to clear. One season at a time. | Drives the other two views (see Cross-view linking). The planner asks "what does the rest of the rule look like for the months I am about to put in the calendar?" |
| **Manipulate** | details on demand | Hover or keyboard focus on a column shows: month, `k of n` good weekend days, the pooled percent, and the four yearly values each labelled with its year (`2012: 5 of 8`). Hovering a single year dot labels that dot's year on the chart. | Covers the weakness "the dots do not say which year is which" and carries the trust reading (T2's first step) without a second view. Nothing here is the only way to learn a fact (the key already says "one dot per year, 2012 → 2015, left to right"). |
| **Manipulate** | navigate (zoom, pan) | not needed | 12 levels and 60 marks fit at full size. |
| **Facet** | superimpose or juxtapose | One view. The year dots are already superimposed on the pooled bar (4 groups sharing one scale at the same x, the case for overlay); no small multiples. | The task compares 12 months on one scale; splitting by year would be T2's heat table (design 3), which the prototype round did not choose. |
| **Facet** | coordinate | **Shared selection** with T3 and T5, on `season` with `month` nested (D1). Multiform: same dimension, different encodings. Details in Cross-view linking. | The calendar decision and the rain-out rule are read together: which months, and what the rule is for those months. |
| **Reduce** | filter | not needed in T1. The planner never hides a month: all 12 are drawn even with n = 0 (shared contract), and a linked selection only highlights here, it never removes a column. | A filter would rescale or remove the thing the task ranks. |
| **Reduce** | aggregate on demand | fixed: pooled over 2012–2015 per month, `n` 32–38. No granularity switch. | Per-week or per-year views belong to T2 / T6, not to this task. The pooled value passed the aggregate check in `docs/encoding.md` (direction survives within years: only the spread changes, shown by the dots). |
| **Reduce** | embed focus+context (one view) | **Superimpose a focus layer.** A selected season's three columns get the ink outline (2 px) and a bold month label; the season's bracket prints its pooled figure (`Mar–May: 65 of 106 weekend days good, 61 %`). The other nine columns are **not dimmed** (dimming would recolour a Good bar toward grey, which means "not good", and would break the fixed scale). | Shows which months the other two views are talking about, and ties the season's own share in this view to the two shares the other views print for it. |
| **Navigate** | slice / cut / project | not needed (not spatial). | |

## T3: summarize the distribution of `wet_days_left` over the 137 rained-out weekend days, then compare "over by tomorrow" with "next week good" (discover; lookup; summarize, then compare; distribution and a conditional share)

**Static design (from prototypes/q3-rain-length, design 1; docs/encoding.md A):** Histogram of `wet_days_left` (columns 1…6 and 7+, count from zero) beside a second panel of two share bars on 0–100 % (over by tomorrow 55 of 137 = 40 %; next week good 49 of 136 = 36 %), `k of n` printed, cumulative share printed under the columns · **its weakness:** it does not show whether the two events are related (42 % after a one-day spell, 32 % after longer ones), the two shares have different bases (137 and 136), and the 7+ column hides seven different lengths.

**Idioms needed:** change (colour the columns by what happens next week), filter (season, weekday), details on demand, and a focus layer. Not needed: re-binning, zoom, small multiples by season.

| Family | Idiom | Decision | Why the task needs it |
|---|---|---|---|
| **Manipulate** | change: colour by next week | A switch under the histogram, **Plain | Split by next week**. Default Plain (the encoding doc's chosen design). Split turns each column into the runner-up's stack: the cancelled days that had a good same weekday a week later (the Good hue, on the baseline), those that did not (Neutral, on top), and the one day with no day a week later (hatch). Each column prints `k of n` and the percent good, and a column with fewer than 10 days (columns 4 and 6) gets a dashed outline. The share panel stays visible. The hue of the columns changes meaning here (days by outcome, not "rained out"); the legend sits on the chart. | The weakness: whether next weekend is better after a short rain. Dana has to know whether "rain over by tomorrow" is a reason to offer next weekend; this shows 42 % against 32 % (counts 23 of 55 and 26 of 81). It is a second question after the spread, so it is a switch and not a second panel (D4). |
| **Manipulate** | select (data on hover) | Hover or focus on a column: the days-left value, count, share of 137, `k of n` next week good. On **7+**: the seven values it hides (`7: 2, 8: 2, 9: 4, 10: 1, 12: 2, 13: 2` days), so the tail has its real shape on demand. | Answers "what is in 7+?" without making the histogram 13 columns wide; the rule ends at "a week or more" anyway. |
| **Manipulate** | navigate | not needed | 12 distinct values in 1–13 on seven columns. |
| **Facet** | superimpose or juxtapose | One view (histogram + share panel are already two panels of one question). A season is a filter with a ghost layer, not four small multiples. | Small multiples by season would be T4's task (not primary) and four histograms of 51, 35, 12 and 39 days, two of them too small to read a shape from. |
| **Facet** | coordinate | **Shared selection** from T1 and T5 on `season`; T3 also owns the **Saturday** chip that joins it to T5 (D5). | The rule's "how long" and "next week" branches depend on the time of year. |
| **Reduce** | filter: season | Follows the shared selection. With a season selected, the histogram and both share bars are recomputed for that season's cancelled days. The count axis stays at the all-seasons maximum (60), so the selected bars are honestly small, and a dashed outline of the all-seasons columns stays behind them as the context layer (filter + superimpose, so the filter never reads as the whole dataset). The two share bars get a dashed tick at the all-seasons level (40 %, 36 %), the same device T5 uses for its 26 % line. A one-line readout names the base: `Dec–Feb: 51 cancelled days (of 137)`. | The rule is per season (Q4's real need) but T4 is not primary, so a season filter is the cheapest way to answer "is it different in winter?" without a fifth view. Showing the base stops 12 days (Jun–Aug) being read as the year. |
| **Reduce** | filter: weekday | A three-way chip, **Both | Saturday | Sunday**, default Both. Saturday shows the 61 days that T5 counts (so n per season is 23 / 16 / 6 / 16, the same numbers T5 prints); the readout says so (`the 61 Saturdays counted in the Sunday view`). | A cancelled Saturday and a cancelled Sunday are different questions (Sunday after a wet Saturday is T5's); the chip is the join between the two views and keeps the bases explicit. |
| **Reduce** | aggregate on demand | fixed: bins 1 … 6 and 7+, bin width 1 day, stated under the axis. No bin-width control. | The bin boundary matters only at the 7+ edge (MAUP check): its contents are listed on hover, and the rule has no branch beyond a week. |
| **Reduce** | embed focus+context (one view) | **Superimpose a layer** (the ghost above). Not elide, not distort. | See the filter row. |
| **Navigate** | slice / cut / project | not needed | |

**Thin evidence.** A share bar whose base is under 10 days gets the thin-evidence flag (hatch, dashed outline) as the shared contract says. With a season selected, only the Saturday chip makes that happen (Jun–Aug Saturdays: 6). A histogram column under 10 days is not flagged in Plain mode (its length is the count itself, printed); in Split mode the flag is a dashed outline (columns 4 and 6, as in the prototype round).

## T5: identify the share of good Sundays after a rained-out Saturday, then compare it across the four seasons with the case count (discover/verify; lookup; identify, then compare; a conditional share per group)

**Static design (from prototypes/q5-sunday-fallback, design 1; docs/encoding.md A):** One bar per season on the fixed 0–100 % scale, `k of n` under each bar, a dashed overall line at 26 % (16 of 61), the Jun–Aug bar hatched with a dashed outline (6 cases) · **its weakness:** the count is text, not shape, so the 67 % bar can still be taken at face value.

**Idioms needed:** change (bars ↔ one cell per weekend), select (the link handle), details on demand. Not needed: filter, zoom, small multiples, re-aggregation. Four bars from 61 cases, nothing is hidden.

| Family | Idiom | Decision | Why the task needs it |
|---|---|---|---|
| **Manipulate** | change: show the weekends behind each bar | A switch, **Bars | One cell per weekend**. Default Bars. Cells is the runner-up design: each season's column stays 0–100 % tall and is cut into one cell per rained-out Saturday (23, 16, 6, 16), the good-Sunday cells filled from the bottom; the fill height is still the share on the same scale. The overall line stays; the thin column keeps its dashed frame and the words "only 6 cases". | The weakness: the 6-case bar must be read as 6 chunky cells, the 23-case bar as 23 thin ones. This is the one idiom that makes the thin evidence visible as shape and not only text. Squares (design 2) are not folded in: they lose the shared 0–100 % scale (D6). |
| **Manipulate** | select (data on hover) | Hover or focus on a bar or a cell: for a bar, the season, `k of n`, the percent; for a cell, the Saturday's date, "Sunday good" or "Sunday not good", and why not when it is known (rained out, cold, windy). | Lets Dana check one weekend (details on demand, the drill from the share to its cases); the date is the only way to see which weekends make up "2 of 23". |
| **Manipulate** | select (link) | Click a season bar (or a cell column) selects that season; click again, Esc or **All seasons** clears. | Drives T1 and T3; see Cross-view linking. |
| **Facet** | superimpose or juxtapose | One view. The overall line is a reference layer, not a series. | Four bars share one scale and the same x slots as Q1's brackets, the case for one view. |
| **Facet** | coordinate | **Shared selection** with T1 and T3 on `season`. T5 has no filter of its own: its seasons are its key, so a selection here highlights the bar; it never removes the other three (D3). | The Sunday promise is the first branch of the rule; its season is also T3's and T1's. |
| **Reduce** | filter | not needed. | Four bars, none ever hidden. |
| **Reduce** | aggregate on demand | fixed: per season, 61 cases. No per-month switch. | Months have 0–10 cases (July 0); a month switch would show shares of 1 or 3 cases as facts (task doc real-need check). |
| **Reduce** | embed focus+context (one view) | **Superimpose a focus layer:** the selected season's bar gets the ink outline and a bold label; the three others stay in their hue. | Shows the same selection the other views show. |
| **Navigate** | slice / cut / project | not needed | |

## Cross-view linking

One shared state, held in memory (no browser storage). Built by `viz-prototype` round 3 as `link.html` and by `viz-integrate` as the application.

```
state = {
  season:  null | 'Dec–Feb' | 'Mar–May' | 'Jun–Aug' | 'Sep–Nov',   // the shared selection
  weekday: 'both' | 'Saturday' | 'Sunday',                          // T3 only; the T3 ↔ T5 join
  t1: { sort: 'calendar' | 'rank', breaks: [0.70, 0.40] },          // view settings
  t3: { split: false },                                             // view setting
  t5: { cells: false }                                              // view setting
}
```

**The link dimension.** `season`, with `month` nested in it (shared-encoding.md, linkable dimensions). **The selection grain is the season**; a month is only a handle in T1 (D1): rained-out weekend days per month run from 2 (Jul) to 22 (Dec) in T3 and from 0 (Jul) to 10 in T5, so a single-month filter would present 2 days as a share. Clicking a month selects its season, and the month's own bar and label are still read in T1 by hover.

**What a selection does in each view.**

| Event | T1 months | T3 rain length | T5 Sunday after Saturday |
|---|---|---|---|
| **Nothing selected** (default) | 12 columns, calendar order, no outline | all 137 cancelled days; no ghost | four bars, no outline |
| **Select a season** (click in any view) | the season's three columns get the ink outline and bold labels; its bracket prints the season's pooled share and `k of n`; no column is hidden or dimmed | **filtered** to that season's cancelled days; count axis stays at 60; the all-seasons columns stay as a dashed ghost; the share bars recompute with `k of n` and keep a dashed tick at the all-seasons share; readout `Dec–Feb: 51 cancelled days (of 137)` | that season's bar gets the ink outline and bold label; the other three bars and the 26 % line stay |
| **Clear** (click the same season, Esc, **All seasons**) | back to the default | back to all 137, ghost gone | back to the default |
| **Saturday chip in T3** | no change | **filtered** to the 61 Saturdays (the T5 cases); combined with a season, n is 23 / 16 / 6 / 16 | no change (T5 is always Saturdays); the T3 readout names it |
| **Sort / switch in one view** (sort, split, cells, break lines) | view setting; a selection survives it | view setting; a selection survives it | view setting; a selection survives it |

Reference figures for the build to check against (**data**, from `data.csv` with the data card's definitions: good day under 1 mm, 10 °C or more, wind under 6; rained out 1 mm or more; each day in its own month's season):

| Season | T1: good weekend days | T3: cancelled days | T3: over by tomorrow | T3: next week good | T5: good Sundays after a rained-out Saturday |
|---|---|---|---|---|---|
| Dec–Feb | 18 of 101 (18 %) | 51 | 17 of 51 (33 %) | 7 of 50 (14 %) | 2 of 23 (9 %) |
| Mar–May | 65 of 106 (61 %) | 35 | 12 of 35 (34 %) | 19 of 35 (54 %) | 4 of 16 (25 %) |
| Jun–Aug | 93 of 106 (88 %) | 12 | 9 of 12 (75 %) | 10 of 12 (83 %) | 4 of 6 (67 %, thin) |
| Sep–Nov | 55 of 104 (53 %) | 39 | 17 of 39 (44 %) | 13 of 39 (33 %) | 6 of 16 (38 %) |
| All | 231 of 417 (55 %) | 137 | 55 of 137 (40 %) | 49 of 136 (36 %) | 16 of 61 (26 %) |

The one-line reading Dana gets from the pairs: in Dec–Feb, one weekend in six is good, and a Sunday after a rained-out Saturday is good 2 times in 23. The T3 and T5 figures use different days (T3 counts both weekend days; its Saturday chip reduces it to T5's cases).

**Edge cases.** The linked views must not claim more than the data holds:
- **Jun–Aug** has 12 cancelled days in T3 and 6 in T5. The histogram is drawn (bars of 9, 2, 0, 0, 1, 0, 0), the share bars print `k of n`, and with the Saturday chip (n 6) the share bars take the thin-evidence flag.
- **A month with no cases** (July in T5) cannot be selected on its own: selecting July selects Jun–Aug; T5 never shows a July bar.
- **Seasons come from each day's own month**, as the data card's monthly figures do. One Sunday (2013-12-01) is in Dec–Feb in T3 while its Saturday (2013-11-30) is in Sep–Nov in T5, so T3's season counts differ from "T5 + the Sundays" by one day. Printed bases are the real ones (O8).
- **A selection never rescales** a view's axes (0–100 % everywhere, T3's count axis fixed at 60) and never recolours a mark (the highlight role is an ink outline), so the same height means the same thing before and after.

## Considered, not added

| Idiom | Why not |
|---|---|
| A brush over months or a time range | The linked dimension is a season (three fixed months), not an arbitrary range; a click on a bracket does it and Dana does not drag-select. |
| Filter by year | Only T2 reads year, and T2 is not primary; the year dots and the hover labels carry the check. |
| Multi-select of seasons | No task compares two selected seasons: the comparison is already the four bars (T5) and the ghost (T3). Two seasons would need a second ghost. |
| Zoom, pan, semantic zoom | 12 months, 7 columns, 4 bars; nothing overplots. |
| Fisheye or stretched axis | Every task reads magnitude; distortion breaks length comparison. |
| Small multiples of T3 by season | See T3 facet row (T4 is not primary; two seasons under 40 days). |
| Squares panel for T5 | Loses the shared 0–100 % scale; the cells switch carries the same message (D6). |
| Heat table with year cells for T1 (design 3) | The trust question (T2) is not primary; its first step is the labelled hover. If T2 is promoted, this table is its view and a month → year drill is the idiom to add (O9). |
| Re-aggregate on demand (per month in T3/T5) | Counts too small to show as shares (task doc, real-need checks). |
| Animation between views, auto-play | One animated transition only (T1 re-sort, two states); comparing many states is a facet, not an animation. |

## Responsiveness

All data is inlined and every aggregate is 60 numbers or fewer, so every idiom answers within the human limits: hover and focus tooltips within 0.1 s (nothing computed on hover that is not already in memory), every click (select, clear, a switch) redrawing all three views within 1 s (in practice one frame; the one animated move is T1's re-sort at about 300 ms), no progress indicator anywhere (nothing takes anywhere near 10 s). Every control works by keyboard (tab, Enter, Esc, arrows for the break lines) and by touch tap, so no fact depends on hover.

## Decisions

| # | About | Question | Answer | Consequence | Source |
|---|---|---|---|---|---|
| D1 | link | At what grain does a selection travel? | The season; a month is only the handle that selects its season. | Clicking Jul selects Jun–Aug; T3 and T5 never filter to one month (2–22 and 0–10 cases per month). T1 still shows a month's own value by hover. | doc, data |
| D2 | link | One season at a time or several? | One; none is the default (all seasons). | No second ghost, no combined readout; clearing is one click or Esc. | assumed |
| D3 | link | Does a selection hide anything? | Only in T3 (it filters the cancelled days, with a ghost of all of them). In T1 and T5 it highlights with the ink outline; no column or bar is removed or dimmed. | The fixed 0–100 % scale, the Good hue and the four seasons stay readable everywhere; T3 is the only view whose data changes. | doc (colors.md highlight role), assumed |
| D4 | T3 | Is "split by next week" a switch, a second panel or a new view? | A switch on the one histogram, default Plain. | Two panels stay on the screen next to T1 and T5 on a laptop; the relation (42 % against 32 %) is one click away. | assumed |
| D5 | T3 ↔ T5 | What does the T3 weekday chip do and does T5 set it? | Both / Saturday / Sunday; Saturday shows exactly T5's 61 cases. T5's selection does not set it; the readout names the join. | T3 stays about all 137 cancelled days unless Dana asks for the Saturdays; n per season is then 23 / 16 / 6 / 16 as in T5. | assumed |
| D6 | T5 | How are the cases behind a share shown? | A switch to one cell per Saturday in the same 0–100 % column (design 3), not a separate square panel (design 2). | The share stays a length on the shared scale; the thin season reads as 6 chunky cells. | assumed |
| D7 | T1 | Which sort is the default, and how are ties handled in the ranked order? | Calendar order by default; Best to worst on demand; equal whole percents share a rank and keep calendar order. | The shared month axis is never re-sorted in the default view (shared contract); the ranked order is the idiom contract anticipated. | doc (encoding.md, shared-encoding.md), assumed |
| D8 | T1 | Can the planner move the break lines? | Yes, by drag or arrow keys, snapping to whole percents, with a reset to 70 / 40. | The "drop line" becomes the planner's decision, not an assumption of the doc; group names and counts follow. | assumed |
| D9 | T1, T5 | What shows which year or which weekend a mark is? | A hover/focus tooltip with labelled values (years in T1, the date and outcome in T5). | The weakness "the dots do not say which year" is covered; no fact depends on hover alone (the key states the dot order). | assumed |
| D10 | T3 | Is the 7+ bin a parameter? | No: bins 1 … 6 and 7+ are fixed and stated; the contents of 7+ appear on hover. | No MAUP control; the rule has no branch beyond a week. | data, assumed |
| D11 | T3 | Does the count axis rescale when a season is selected? | No: it stays at 60, and a dashed all-seasons ghost stays behind the filtered bars. | Heights are comparable with the unfiltered view; small seasons look small, which they are. | assumed |
| D12 | link | What happens to a view's own settings (sort, split, cells, break lines) when the selection is cleared? | They are view settings; they survive selection and clearing, and are reset only by reloading. | Clearing "All seasons" does not undo a sort. | assumed |
| D13 | T1 | What does the bracket show when a season is selected? | The season's pooled good-weekend share and `k of n` (for example `Mar–May: 65 of 106, 61 %`). | The calendar quantity and the T3 / T5 shares for the same season sit side by side in one reading. | assumed |
| D14 | all | Is the selection stored? | No: in memory only, no URL hash, no browser storage. | A reload starts at all seasons, default settings. | assumed |
| D15 | all | Does any task need zoom, pan, slice, cut or project? | No. The data is tabular; every view shows at most 60 marks. | Manipulate/navigate and the spatial step are "not needed" for all three tasks. | data |

## Open questions

All **assumed**: the best guess is what this doc uses, and each is also in `docs/questions-for-user.md` under `## docs/idioms.md`.

| # | About | Question | Best guess used | Source |
|---|---|---|---|---|
| O1 | link | Is the season, not the single month, the unit you want to select on? | Yes: three months per season, enough cases in T3 and T5; clicking a month selects its season. | assumed |
| O2 | link | Do you ever want to compare two seasons at once in the linked views? | No: one season at a time; the four bars (T5) and the ghost (T3) already compare. | assumed |
| O3 | T1 | Do you want to move the 70 % and 40 % break lines yourself? | Yes, with a reset to 70 / 40; the first thing to cut if the build is short. | assumed |
| O4 | T3 | Should "split by next week" be a switch on the histogram, or its own second panel? | A switch, default off. | assumed |
| O5 | T5 | Should the cases behind each bar be one cell per weekend inside the bar (switch), or a separate panel of squares? | The switch; bars stay the default. | assumed |
| O6 | T3, T5 | Should clicking a season in the Sunday view also set T3 to Saturdays only? | No: T3 stays about all cancelled weekend days until you press Saturday; the readout says which days it counts. | assumed |
| O7 | T1 | In the best-to-worst order the season brackets disappear. Is that acceptable, with the selection shown by the outline on the three columns? | Yes: the default is calendar order, which keeps the brackets. | assumed |
| O8 | link | Is one day's difference (2013-12-01 sits in Dec–Feb in T3 and in Sep–Nov in T5 through its Saturday) acceptable, with the true base printed? | Yes. | assumed |
| O9 | T2 | Is the labelled hover enough to judge whether a month's group survives its four yearly values, or should T2 get its own view (the heat table)? | The hover is enough while T2 stays supporting; promote T2 and add the heat table with a month → year drill if you want the trust check on screen. | assumed |

## Upstream-fit

The check from [visualization-blocks.md](../../../skills/viz-domain/references/visualization-blocks.md#the-upstream-fit-check), one line each, run before the doc was written. All answers are **assumed**: the docs they rest on are drafts and the chosen designs were picked in the user's place.

| Outer block | Still served? | Evidence |
|---|---|---|
| Domain: the question and its real need | yes (assumed) | The real needs are a calendar with a number of rides per month, and a rain-out rule with three branches (Sunday, tomorrow, next weekend). The idioms add the two things the stills could not give: a season-specific rule (a season selection filters T3 and highlights T5 and T1) and the evidence behind each branch (cells for the 6-case season, the 42 % against 32 % relation). None answers a neighbouring question: T4 (is the spell longer in some seasons) is served only as a by-product of the season filter, which `docs/task-abstraction.md` already calls a refinement of T3. |
| Persona: readable in their moment of use | yes (assumed) | Dana reads bars, lines and a calendar. Every idiom is a click on a mark or a two-word switch; the only drag (break lines) has a keyboard form and a reset; no range brush, no log scale, no statistics word. Nothing is hover-only. The move from the laptop to Sam's phone (Context task) is untouched: the published rule is one number per branch, not an interaction. |
| Task: the primary task, right action on the right target | yes (assumed) | T1 (compare and rank, then locate break points): the sort and the break lines act on exactly those two steps; T3 (distribution, then two shares): the filter, the split and the 7+ detail act on the same steps; T5 (identify, then compare): the cells switch and the date tooltip act on "with the count". No idiom turns a task into a different one (no brush on time, no month filter). |
| Data: attribute types, real counts, aggregate integrity | yes (assumed) | Every number the idioms print was recomputed from `data.csv` with the card's definitions and matches the card: 55 of 137, 49 of 136, 16 of 61, 2 of 23, 4 of 6, 417 weekend days, the season sums above. The filters keep their bases printed (`k of n`, 137 / 136, 61). The grain is the season because month counts (2–22, 0–10) do not support shares (data card I8). The season grouping is "each day's own month"; one Sunday differs between T3 and T5 (O8). The ranked order of T1 is of exact shares, not rounded. |

No outer block fails and no upstream block needs re-opening. Two notes for the owners of other docs, not for `viz-iterate`: `docs/shared-encoding.md` "View overrides" has no row for T1's Best-to-worst order (its "never re-sorted in the default view" wording already allows it), and `docs/colors.md` has no named role for the all-seasons ghost: this doc uses the Reference line role (dashed `4 3`, `#6B7480`) for it, so no new colour is introduced.
