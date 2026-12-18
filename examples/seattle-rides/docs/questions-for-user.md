# Questions for the user

Every judgement call the unattended run made, with the answer it used. Reply "yes" to accept or give a correction; `viz-iterate` then re-runs from the earliest block an answer changes. Each question is keyed by the row it settles.

## docs/domain-situation.md

Most likely to change the design: **domain O5** (good day), **domain O6/O7** (rained out, spell length), **domain O8** (weekend days vs all days), **domain O2** (who is primary).

❓ **domain O1** - **The planner**: Who is the person planning the rides?

➡️ Dana, 46, a nurse who volunteers as coordinator of a ~60-member cycling club; plans at a laptop at home, 20–30 minutes at a time.

---

❓ **domain O2** - **Primary user**: Is the main user the coordinator who decides, not the board or the members?

➡️ Yes, the coordinator; members only read the result.

---

❓ **domain O3** - **The audience**: Who else sees the result, and how?

➡️ Sam, a regular member, reads the rain-out rule on a phone in the group chat.

---

❓ **domain O4** - **When and why now**: When do you face this, and what changes if it is solved?

➡️ Once or twice a year when setting the season calendar, and after a cancelled ride; solved means a calendar backed by evidence and one agreed rain-out rule instead of ad-hoc answers.

---

❓ **domain O5** - **Good riding day**: What makes a day good for a club ride?

➡️ Under 1 mm of precipitation, a high of at least 10 °C, wind under 6 m/s; drizzle at 0.0 mm counts as dry.

---

❓ **domain O6** - **Rained out**: When does rain cancel a ride, and do you go by the rain amount or the weather label?

➡️ A day with 1 mm or more of precipitation; the amount, not the label (44 days labelled `rain` show 0.0 mm and all 53 `drizzle` days show 0.0 mm).

---

❓ **domain O7** - **How long it lasts**: What do you mean by "how long does it last"?

➡️ The number of consecutive rained-out days in the spell that includes the cancelled day, counting all seven weekdays.

---

❓ **domain O8** - **Weekend days or all days**: Should the monthly counts use weekend days only?

➡️ Yes for the month comparison (Saturday and Sunday); all days for wet spells, because rain does not stop at the weekend.

---

❓ **domain O9** - **Time of day**: Is a day judged as a whole?

➡️ Yes; rides are a morning/daytime outing and the data has no hours.

---

❓ **domain O10** - **Units and station**: Are the units Celsius, mm and m/s, and does one Seattle station stand for your whole riding area?

➡️ Yes to both; the file does not state its units, and the station is presumably Sea-Tac.

---

❓ **domain O11** - **History, not forecast**: Do you want what a month is usually like (not a prediction for a given weekend), and is four years (2012–2015) enough?

➡️ Yes; enough to spot an odd year, not to quote exact odds.

---

❓ **domain O12** - **The questions**: Are these also your questions? Q1 and Q3 are yours; Q2 (same every year?), Q4 (wet spells longer in some months?), Q5 (Sunday good when Saturday is rained out?) and Q6 (how many weekends lost completely per month?) are inferred.

➡️ Yes.

---

❓ **domain O13** - **Other resources**: Do you have a ride log, a record of past cancellations or a forecast you already use?

➡️ No; memory and a weather app.

---

❓ **domain O14** - **Chart literacy**: Which charts do you read comfortably?

➡️ Bar and line charts and a calendar; no box plots or statistics vocabulary.

---

❓ **domain O15** - **Season**: Does the club ride all year?

➡️ Yes, so winter months are in scope and may come out as having few good days.

## docs/data-abstraction.md

Most likely to change the design: **data O3** (share or total of good days), **data O4** (how "how long does it last" is counted), **data O6** (what the Sunday fallback must be).

❓ **data O1** - **Wind unit**: The vega-datasets documentation says `wind` is in km/h, but its producing script gives m/s and the values (median 3.0, max 9.5) only make sense as m/s. Is it m/s, and is "wind under 6" the right limit for a club ride?

➡️ m/s; keep 6 m/s (about 22 km/h). The top 3 months do not change for limits of 5 or 7.

---

❓ **data O2** - **Weekends across a month end**: 8 of the 208 weekends have a Saturday in one month and a Sunday in the next. Which month do they count in?

➡️ The Saturday's month (the other choice moves January from 14 to 13 lost weekends and December from 14 to 15).

---

❓ **data O3** - **"Most good riding days"**: Do you want the total number of good weekend days in a month, or the share of that month's weekend days?

➡️ The share (months hold 8 to 10 weekend days per year); the total is kept as a check. The top 3 months (July, August, June) are the same either way.

---

❓ **data O4** - **"How long does it last"**: Per cancelled day, the whole spell's length or the days still to come, and counted per spell or per cancelled day?

➡️ Per cancelled day: the whole spell's length as the headline (average 4.9 days, median 3) and "days left including today" as the second reading (average 2.9, median 2). Counting per spell instead gives 2.5, because long spells have many cancelled days.

---

❓ **data O5** - **Spells across a month end**: 11 of 199 wet spells run from one month into the next. Which month do they count in?

➡️ Each rained-out day counts in its own month.

---

❓ **data O6** - **The Sunday fallback**: After a rained-out Saturday, must Sunday be a good riding day (dry enough, 10 °C or more, calm), or only not rained out?

➡️ A good riding day: 16 of 61 cases (26 %); "not rained out" would be 36 %. Per month there are 0 to 10 such Saturdays (none in July), so the design groups them by season.

---

❓ **data O7** - **Columns left out**: `temp_min` and the `weather` label are left out (the label contradicts the rain amounts and changes from year to year). Do you want a snow or frost marker?

➡️ No; only the rain amount, high temperature and wind are used.

---

❓ **data O8** - **Shape of the data**: Is it fine to work from one table of days plus derived tables of wet spells (199), weekends (208) and month-by-year cells (48)?

➡️ Yes; all of it is computed from `data.csv`, no new data needed.

---

❓ **data O9** - **"Next weekend good"**: When a weekend day is rained out, does "the same day next week is fine" mean a good riding day (dry enough, 10 °C or more, calm), or only not rained out? It is the same weekday one week later.

➡️ A good riding day: 49 of 136 cases (36 %; Saturday 24 of 61, Sunday 25 of 75); "not rained out" would be 72 of 136 (53 %). The last rained-out day in the file (27 Dec 2015) has no day a week later, so it is left out.

---

❓ **data O10** - **Seasons**: Is it fine to group the months into four seasons (Dec–Feb, Mar–May, Jun–Aug, Sep–Nov), with December counted with the following January and February?

➡️ Yes; each season holds 50 to 53 weekends, where single months have as few as 0 to 3 cases.

## docs/task-abstraction.md

Most likely to change the design: **task O1/O9** (which three tasks are primary), **task O3** (is "will next weekend be good" a question you ask), **task O4** (days still to come or total spell length), **task O5** (seasons instead of months).

❓ **task O1** - **The three tasks that matter most**: The encoding is judged against 2–3 tasks. Are these the ones: (1) rank the 12 months on good weekend days (Q1), (2) how long the rain lasts after a cancelled ride, then whether next weekend is good (Q3), (3) how often Sunday is good after a rained-out Saturday (Q5)?

➡️ Yes: the calendar, the first two branches of the rain-out rule, each a different kind of reading.

---

❓ **task O2** - **Months: the full ranking or only the best**: For the calendar, do you want all 12 months with their level and the break points (full schedule / maybe / thin out), rather than only the best months?

➡️ Yes; the top three (June, July, August) are not what decides the calendar, the months around the break (March, April, October and the winter months) are.

---

❓ **task O3** - **Is next weekend good?**: When a ride is rained out, is "will the same day next week be a good riding day" something you ask, in addition to "how long does the rain last"?

➡️ Yes: the rain ends within 6 days on 90 % of cancelled weekend days (124 of 137), but the same day a week later is a good riding day on only 36 % (49 of 136), so "ride next weekend" is a weaker promise than the length of the spell suggests.

---

❓ **task O4** - **"How long does it last", which reading first**: The days still to come from the cancelled day, or the total length of its spell? And counted over the 137 cancelled weekend days, not all 506 rained-out days?

➡️ Days still to come first (median 2, over by tomorrow on 40 %), total spell length second; over the 137 cancelled weekend days.

---

❓ **task O5** - **Seasons instead of months**: For how long wet spells last (Q4) and how often Sunday is good (Q5), is it fine to group by season (Dec–Feb, Mar–May, Jun–Aug, Sep–Nov) rather than by month?

➡️ Yes: wet spells per month are 6–25 (July 6) and rained-out Saturdays per month 0–10 (July none), too few to quote monthly.

---

❓ **task O6** - **Trusting the month ranking**: Should "is the ranking the same every year?" (Q2) stay a supporting check shown with the month ranking rather than a main task?

➡️ Yes, shown as the four yearly values beside each month; it is the first task to promote if trust matters most to you.

---

❓ **task O7** - **Make-up budget**: Do you budget make-up dates for a typical year or for a bad year?

➡️ Both read: the typical count (total over four years ÷ 4, e.g. 3.5 lost weekends in December) and the worst year (5).

---

❓ **task O8** - **Telling the members**: Is presenting the rule to members a question the tool should answer, or only something you do with its numbers?

➡️ Only something you do with the numbers: one headline number per branch of the rule.

---

❓ **task O9** - **Sunday promise or trust in the ranking**: If only three tasks fit, is the Sunday promise (Q5) more important to you than trusting the month ranking (Q2)?

➡️ Yes, narrowly: the Sunday branch comes first in the rule and is used after every cancelled Saturday; the trust check once a year.

---

❓ **task O10** - **"Next weekend good"**: Is "good" here the same definition as for the calendar (under 1 mm, 10 °C or more, wind under 6 m/s), or only "not rained out"?

➡️ The same good-day definition: 36 % good, against 53 % not rained out.

## docs/shared-encoding.md, docs/encoding.md and docs/colors.md

Most likely to change the design: **shared-encoding O1** (month axis starts in December), **encoding O1** (the 70 % and 40 % break lines), **encoding O5** and **O7** (which of two close designs is the main view for T3 and T5).

❓ **shared-encoding O1** - **Where the month axis starts**: Should the month axis start in December (winter as one block, seasons as three neighbouring months) or in January like a calendar?

➡️ December: it keeps the three worst months together and lets one axis order serve months and seasons; the cost is that the first column is not January.

---

❓ **shared-encoding O2** - **Thin evidence**: Is "fewer than 10 cases" the line where a share counts as thin evidence, and is printed text (`2 of 23`) enough elsewhere?

➡️ Yes: only Jun–Aug (6 rained-out Saturdays) is flagged; every month in the month view has 32 or more weekend days.

---

❓ **shared-encoding O3** - **What links the views**: Is season (with its months) the thing you would select on, and are rained-out Saturdays the filter that joins the "how long" view and the "Sunday" view?

➡️ Yes: the calendar and the rain-out rule are both read by season, and the Sunday branch is the first branch of the rule.

---

❓ **encoding O1** - **Break lines**: Are 70 % and 40 % of good weekend days the lines where you would split "full schedule", "maybe" and "thin" months?

➡️ Yes, drawn in the two widest gaps between neighbouring months (0.80 → 0.58 and 0.47 → 0.28); you can move them.

---

❓ **encoding O2** - **The four yearly dots**: Do the four dots beside each month bar (2012 to 2015, left to right, year not named) give you enough of the "is it the same every year?" check?

➡️ Enough for now; naming the year is a hover or selection feature for later.

---

❓ **encoding O3** - **Calendar order or ranked order**: Should the months appear in calendar order starting in December, with a ranked order as a switch, or ranked from the start?

➡️ Calendar order from December, since that is how you fill the calendar; ranked order is the switch.

---

❓ **encoding O4** - **Days-left groups**: Are 1, 2, 3, 4, 5, 6 and "7 or more" days the right groups for how long the rain lasts, with "rain over within k days" printed under the columns?

➡️ Yes: single days where there are many cases, one open group for the long spells (13 cancelled days run 7 to 13 days).

---

❓ **encoding O5** - **Two views of "how long"**: Do you want the columns of cancelled days next to two bars ("over by tomorrow" 40 % and "next week good" 36 %), or the columns split by whether next week was good?

➡️ The columns plus two bars as the main view; the split version is the second view.

---

❓ **encoding O6** - **Thin-evidence line for the Sunday promise**: Is "fewer than 10 rained-out Saturdays" where you stop trusting a season's share?

➡️ Yes: it flags only Jun–Aug (6 cases); the next smallest season has 16.

---

❓ **encoding O7** - **Sunday promise: bars or squares**: Do you want bars of the share per season with the case count in text, or one square per rained-out Saturday?

➡️ Bars as the main view, with the squares as the detail; the two are close.

---

❓ **encoding O8** - **Colour meaning**: Is green for a good day, blue for a rained-out day and grey for anything else the colour meaning you would use?

➡️ Yes (the exact colours are in `docs/colors.md`).

---

❓ **encoding O9** - **Season colours**: Should seasons get their own colours if a later view tints by season?

➡️ Reserved (indigo for Dec–Feb, pink, gold, brown), not used in the chosen views.

## docs/idioms.md

Most likely to change the build: **idioms O1** (season as the selection unit), **idioms O4** and **O5** (switches or extra panels), **idioms O3** (movable break lines). The idiom phase ran on the three chosen designs (Q1 columns, Q3 histogram with two share bars, Q5 bars per season), all picked in your place.

❓ **idioms O1** - **What you click on**: When you click a month, a bar or a season, should the other views follow the whole season (three months), not the single month?

➡️ Yes: a month has 2–22 rained-out weekend days (July 0 for the Sunday view), too few to show as a share, so clicking July selects Jun–Aug.

---

❓ **idioms O2** - **One season or two**: Do you ever want to compare two seasons at once in the linked views?

➡️ No: one season at a time; the four bars and a faint outline of the whole year already compare.

---

❓ **idioms O3** - **Your own drop line**: Do you want to drag the 70 % and 40 % lines on the month chart yourself (with a reset)?

➡️ Yes, with a reset to 70 / 40; the group names and the number of months in each group follow the lines. It is the first thing to cut if the build is short.

---

❓ **idioms O4** - **Does next week follow a short rain?**: Should "split by next week" (42 % good after a one-day spell, 32 % after longer ones) be a switch on the histogram, or a panel of its own?

➡️ A switch, off by default; the histogram and the two shares answer the first question.

---

❓ **idioms O5** - **Thin evidence as shape**: Should the cases behind each Sunday bar appear as one cell per weekend inside the bar (a switch), or as a separate panel of squares?

➡️ The switch; the bars stay the default and keep the 0–100 % scale.

---

❓ **idioms O6** - **Saturdays in the rain-length view**: When you pick a season in the Sunday view, should the rain-length view also drop to Saturdays only?

➡️ No: it keeps all cancelled weekend days until you press Saturday, and a line says which days it counts (Saturdays = the 61 the Sunday view counts).

---

❓ **idioms O7** - **Best-to-worst order**: In the best-to-worst order the season brackets disappear (the three months of a season are no longer neighbours). Is that acceptable?

➡️ Yes: calendar order, with the brackets, stays the default; the selected season is shown by an outline on its three columns.

---

❓ **idioms O8** - **A season-edge Sunday**: One cancelled Sunday (2013-12-01) is counted in Dec–Feb in the rain-length view and in Sep–Nov in the Sunday view (through its Saturday, 2013-11-30). Is a one-day difference with the real base printed acceptable?

➡️ Yes.

---

❓ **idioms O9** - **Trusting the month ranking**: Is hovering a month to see its four yearly values enough to judge whether its group holds, or do you want the year-by-year table on screen?

➡️ The hover is enough while this check stays supporting; if it matters most, promote it and add the table with a month → year drill-down.

## prototypes/ and app/ (assumed rows from the prototype folders and the app)

Most likely to change a block: **prototype q1-months P23**, **prototype q3-rain-length P25**, **prototype q5-sunday-fallback P21** (the designs chosen in your place), **app A22** (Months and Rain rule as two tabs), **app A55** (the action is specified, not wired). Each row is the same as in that folder's `decisions.md` (or `app/weekend-rides/decisions.md`).

❓ **prototype q1-months P1** - Dana is the persona for this question (domain O1)

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P3** - Tone and vocabulary: "full schedule / maybe / thin out"

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P8** - Whole-percent rounding (Aug prints 86 %, the task doc says 0.87)

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P9** - Break lines at 70 % and 40 %, and ties go to the higher group (encoding O1)

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P17** - Group names drawn on the charts (they are claims built on the assumed break lines)

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P18** - No thin-evidence flag on yearly marks (n 8–10) while the contract says "fewer than 10": the contract (shared-encoding O2) names only T5 as flagged, but 39 of the 48 yearly cells are under 10

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P20** - Tooltip on hover

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P21** - Which columns design 3 drops when narrow

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P22** - The All grid uses the same code at card size

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P23** - Design 1 (calendar-order columns) chosen in the user's place: a tie with design 2 on the task, broken by Dana's moment of use (filling the calendar in order); runner-up design 2, whose sort-by-share becomes a round-2 idiom

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P24** - **Change: re-sort.** A two-word switch above the chart, Calendar order / Best to worst (default Calendar). Best to worst moves the 12 columns by printed whole percent, highest first, in a 300 ms animated move that keeps each column's identity; a `rank n` line prints under `n`, and months with the same whole percent share one number (Jun and Sep: rank 3, then May is 5). The…

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P25** - **Change: move the break lines.** The 70 % and 40 % dashed lines are dragged (a grip at the right end, or anywhere on the line) or moved by 1 point with the arrow keys once focused; they snap to whole percents, the left labels, the group names and the `k months` counts follow, and a **Reset lines** button (enabled only after a change) restores 70 / 40. *Weakness:* a drag is…

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P27** - **Details on demand: column tooltip.** Hover or keyboard focus on a column shows month, `k of n` weekend days good, the pooled whole percent and the four yearly values each labelled with its year (`2012: 3 of 9`), then `Click to select Mar–May`. Focus puts it beside the bar, so no fact is hover-only. *Weakness:* it lists numbers where the picture shows dots, so reading which…

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P28** - **Details on demand: year-dot label.** Hovering one dot enlarges it and prints that dot's `year: k of n` beside it on the chart. *Weakness:* mouse only (the keyboard gets the same facts from P27's list); dots 3.8 px wide are small targets; a dot lying on a break line can lose the hover to the line.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P29** - **Focus layer on the linked selection.** A selected season's three bars get a 2 px ink outline (the bar keeps its Good hue and its own outline, nothing is dimmed or recoloured, no column is hidden), their month and percent labels turn bold, and in calendar order the bracket turns ink and prints the season's pooled figure (`Mar–May: 65 of 106 weekend days good · 61%`; the other…

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P30** - **Reading aids around the idioms.** One muted hint line (`Click a month to pick its season · drag a dashed line to move it`) and keyboard access for every control (real buttons, tab-focusable columns and line handles with `role=slider`, visible focus rings). *Weakness:* the hint is one more line of text on a page that otherwise carries none; it is the only discovery cue for…

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P31** - **Groups follow the printed percent.** With movable lines the group of a month is decided on its whole percent as printed (a month printing 70 % is on the 70 % line's upper side), the same rounding as the ranks. At 70 / 40 nothing differs from round 1 (counts 5 / 3 / 4). *Weakness:* a true 69.6 % prints 70 % and sits in the upper group.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P32** - **Lines keep apart.** The lines stay at least 10 points from each other and from 0 and 100 %, so the three group names never overlap and the 100 % label is never covered. *Weakness:* it forbids the line at 95 % that would show Jul alone.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P33** - **Title does not move.** The title stays `May to Sep: at least 80% of weekend days are good` (computed from the months at or above the default 70 % line), because it states a fact about the data and not about wherever the lines are. *Weakness:* after a drag the margin group names (`Full schedule`) can disagree with the title.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P34** - **State exposed for linking** (idioms.md "Cross-view linking"): `window.state = { season, weekday, t1:{sort, breaks}, t3:{split}, t5:{cells} }` (only `season`, `t1.sort`, `t1.breaks` are used here), `window.setState(patch, {silent})`, `window.onState(fn)` (returns an unsubscribe function), `window.refresh()` after a host edits `state` directly, and a `viz:state` event on…

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P36** - Q1 on the link page is design 1 in calendar order with the 70 % and 40 % break lines drawn as static dashed lines with their group names and month counts. Round 2's re-sort switch and draggable lines (P24, P25, P31, P32) are not rebuilt: they are view settings that do not touch the link, and leaving the re-sort out keeps the season brackets, the selection handle, always…

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P37** - Round 2's year-dot hover labels (P28) are not carried over; the column tooltip (hover or focus) still lists the four years, each labelled, and the card's key says `one year, left to right 2012 → 2015`.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P38** - Layout: Q1 spans the full width of the top row (twelve columns plus the group names need about 1000 px), about 230 px tall at 1280 × 720 and 290 px at 1440 × 900; the card title is the question and the page has no claim headline of its own. The shared "All seasons" button, the Esc hint and the `Season: …` readout sit once above all three cards.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q1-months P39** - Every state change redraws all three cards; if keyboard focus was on a Q1 column it is put back on the same month (only when the focus ring was showing, so a mouse click leaves no stray tooltip).

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P3** - neutral titles that state quantities, not judgements

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P11** - Dana quotes exact figures in the rule, so every design prints values and `k of n`

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P15** - labels on the marks and tooltips on every mark, no legend except design 2's direct one

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P16** - wording "Rainy days left, counting the cancelled day" for `wet_days_left`, and "7+ (7–13)"

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P19** - thin-evidence flag on shares and per-column shares, not on histogram counts; dashed outline only in design 2

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P21** - Design 4 (cumulative bars) is a contender although encoding.md dropped the ECDF for the persona gate: it is the printed cumulative row promoted to bars, drawn as ordinary bars on the shared 0–100 % scale with the plain-language caption "rain is over within this many days". Dana may still find a running total hard; the row in designs 1 and 3 is the safer reading of the same…

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P22** - Design 4's last bar is labelled "13" (rain over within the longest wait in the data), not "7+", because a cumulative bar needs a number of days, not an open bin

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P23** - Design 2's headline figure for T3c is the legend total "49 of 136 (36%)" and the per-column rows, since a 36% bar would not sit on the baseline of a stack

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P24** - Design 3 has no "share of 137" column: the share is printed beside the count bar ("55 · 40%") and the cumulative share is its own bar column, so two columns carry bars on one 0–100 % scale

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P25** - Design 1 (histogram + two share bars) chosen in the user's place: its "Best for" is the main task (T3b then T3c); runner-up design 2 (stacked histogram), whose next-week split is a round-2 idiom candidate

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P32** - **Controls sit in a row above the chart, not under the histogram.** idioms.md puts the Plain / Split switch "under the histogram"; here the three groups (Columns, Season, Weekday) are one real-button row (`aria-pressed`) above the readout so the whole row is one Tab sequence and the chart's whole height stays for the marks. **Weakness:** the switch is a little further from the…

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P33** - **The ghost and the ticks follow the weekday filter.** With a season selected, the all-seasons ghost and ticks are for the same weekday filter (Saturday: ticks at 36 % and 39 %, from 22 and 24 of 61), not the 40 % and 36 % of all 137 days, so a season is compared with the days it is a part of. **Weakness:** the ticks are 40 % and 36 % only with Both; the label says `All…

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P34** - **The title is computed from the shown days:** `Rain is over within two days on N % of cancelled days` (64 % unfiltered, 59 % in Dec–Feb, 57 % for Dec–Feb Saturdays), one line, no list of numbers. **Weakness:** it stays a share of however few days are shown (100 % for 6 days), so it needs the readout beside it.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P35** - **Esc clears the season and the open tooltip; there is no click on a mark that selects a season in this page.** The season is chosen only with the chips; round 3's T1 months and T5 bars are the marks that select it. **Weakness:** the chips are far from the marks, and a season stays selected until cleared.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P36** - **Minimum size and layout.** Chart at least 700 × 540 px, the page scrolls below that; the compact layout below 760 px chart width puts `k of n` on two lines and the all-seasons label on two lines. Built for a laptop (1280 × 720 and up); **not** a phone layout. **Weakness:** on a narrow window the page scrolls sideways.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P39** - Round 2's five season chips are removed from Q3 on the link page: the season is set only by the shared selection (Q1 or Q5) and cleared by the shared **All seasons** button, Esc or the same click. Split by next week and the weekday chip stay in the Q3 card as its own settings.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P40** - The ghost and the ticks follow the weekday chip, as in round 2 (P33): with Saturday on, "all seasons" means all 61 Saturdays, so the ticks read 36 % and 39 % rather than 40 % and 36 %, and the key says `All seasons`. The count axis stays at 60 whatever the chip.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P41** - Compact build for a three-card page: count ticks every 20 (every 30 when short), the `(7–13)` line under 7+ is dropped (the tooltip lists the seven values, as before), the cumulative row stays, Split prints `k of n` and the percent under each column; the Split key sits over the short columns. At 1280 × 720 the histogram is about 110 px tall in Plain and about 75 px in Split,…

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q3-rain-length P42** - The page has no claim headline for Q3 (round 2's `Rain is over within two days on 64 % …` moves with the filter and would compete with the readout); the card title is the question and the readout line carries the base.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P4** - neutral tone, no judging words in titles or labels

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P9** - the legend and axis spell out the good-day rule ("dry, 10 °C or more, calm") on the page

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P16** - thin-evidence flag in the Good hue (hatch plus dashed outline) rather than grey

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P17** - design 2 prints the overall share as text only, with no reference line

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P18** - design 2 keeps a legend; designs 1 and 3 have none

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P19** - the dot plot of `encoding.md` (C) was dropped before building, and replaced by the segmented column (design 3)

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P20** - halo behind percent labels so the overall line does not cross them

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P21** - Design 1 (bars per season) chosen in the user's place: its "Best for" matches the main task (identify the overall share, compare four seasons); runner-up design 3 (cells), whose cell-count cue to n could be folded in

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P25** - **clear** → the same season again, **Esc**, or the **All seasons** button (disabled while nothing is selected). A one-line status next to the buttons says what is selected ("Jun–Aug selected: 4 of 6") or how to select.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P26** - **keyboard and touch** → every control is a real `<button>`; each bar is a focusable `role=button` (Enter or Space selects); in Cells mode each season's column is one tab stop and the arrow keys move between its cells (Up/Down) and between seasons (Left/Right), Enter selects the season. A tap is a click, and tap also shows the detail, so no fact depends on hover.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P27** - "Why not good" is derived from `data.csv` for the Sunday of each of the 61 weekends, listing every condition of the good-day rule it fails: rained out (1 mm or more), cold (max under 10 °C), windy (6 m/s or more). Counts over the 45 not-good Sundays: rained out only 17, rained and cold 13, cold only 5, rained and windy 5, rained, cold and windy 4, cold and windy 1; no Sunday…

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P28** - In Cells mode the cells of a season are ordered good Sundays first (bottom), then not-good ones, each group in date order; the position of a cell inside the column carries no meaning beyond that, and hovering is the only way to tell two cells apart.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P29** - The selection is an outline offset 3 px outside the mark (ink `#1F2933`, 2 px, the highlight role of `docs/colors.md`); on the thin Jun–Aug column in Cells mode it sits inside the dashed Good-hue frame (offset 7 px), so both read.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P30** - Linking API (for round 3), all globals: `state = {season: null \| 'Dec–Feb' \| 'Mar–May' \| 'Jun–Aug' \| 'Sep–Nov', t5: {cells: boolean}}` (the T5 slice of idioms.md's `state`; read it, change it only through the calls below); `selectSeason(season \| null)` selects, and clicking the same season again clears (what a click does); `setSeasonExact(season \| null)` sets without…

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P31** - The tooltip sits centred above a bar and its value label, and follows the pointer over cells. The custom tip replaces the browser's `<title>` tooltip that design 1 had.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P32** - The page background is plain white (`docs/colors.md` Background) and the control buttons use ink and the grid grey only, so the page adds no colour that file lacks; design 1's off-white page tint was dropped.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P33** - The title does not change with the switch or the selection: "After a rained-out Saturday, Sunday is good 26% of the time" (computed in the page from the 61 weekends).

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P34** - Redrawing on resize keeps keyboard focus on the same mark; the font-load redraw of design 1 was removed because changing a label to bold loaded a new font weight and the redraw dropped focus.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P37** - Round 2's hint line is replaced by a readout beside the switch: `Mar–May: 4 of 16 rained-out Saturdays` for the selected season, `All seasons: 61 rained-out Saturdays` otherwise, so the card names its base the way Q3's does.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P38** - Cells mode keeps one tab stop per season (the bottom cell) with Enter or Space selecting the season; round 2's arrow-key movement between cells (P26) is not rebuilt, so on the link page a single cell's date and reason are reachable by hover only.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **prototype q5-sunday-fallback P39** - Q5 is the narrowest card (about 480 px at 1280 × 720): bars at most 96 px wide, the `all seasons 26 %, 16 of 61` label in a 96 px right margin, season label, `k of n` and `only 6 cases` stacked under the bars; in Cells mode the columns are 20–60 px wide with the percent printed beside them.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A3** - Greenfield: no existing app or design system, so React + TypeScript + Vite, D3 v7, React Grid Layout, Tailwind and shadcn/ui (base-nova). Is there a stack the club's helper already uses?

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A4** - The dashboard is an analytical planning tool used once or twice a year, not a strategic or monitoring one.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A5** - She goes to a page for a planning session; nothing is pushed to her (no alert, email or report built).

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A6** - She reaches it from a bookmark or shared-folder link, and nothing else is on the screen.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A8** - Her steps inside Months: KPIs, columns against the break lines, optional line moves or sort, tooltip for a "maybe" month, pick a season, follow the season link.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A10** - Her steps inside Rain rule: KPIs, histogram and share bars beside the Sunday bars, pick a season, the Saturday chip, Split by next week, then write the rule outside the app.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A20** - Both grids are fixed (no dragging, resizing or saved layout), although the analytical default is editable.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A21** - Tab order Months then Rain rule, with topic names and no question text on the page.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A22** - Months and Rain rule are two tabs, where `link.html` showed all three charts on one page.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A23** - Months answer path: Good weekend days first, then Full-schedule and Thin-out month counts, then the columns, then the season link.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A24** - Months grid: three KPIs 4 columns wide, the month chart 12 × 15 below (md: 3 + 3 + 2 and 8 × 15; sm stacked).

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A25** - Rain rule answer path: three KPIs in the order of the rule, then the charts, then a season pick.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A26** - Rain rule grid: Q3 panel 8 columns left, Q5 panel 4 right (md: Q5 below), KPIs 4 + 4 + 4.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A31** - View settings (sort, split, cells, weekday chip, moved lines) also ride in the URL so they survive a tab switch or reload.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A33** - The tab and the season are kept in the URL hash (idioms D14 said "no URL hash"); nothing in browser storage.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A34** - The year-dot hover labels of the interactive prototype are not carried over; the column tooltip lists the four labelled years.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A37** - Esc and Reset clear both the season and the Saturday chip (idioms clear only the season).

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A38** - Geist (bundled) replaces the prototypes' IBM Plex Sans so the file opens offline.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A39** - All chart text is at least 12 px; the key line under the title is kept, with no other hint text.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A40** - The persona walk and its result (passes; two fixes made during it).

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A41** - The three Months KPIs: Good weekend days, Full-schedule months (70 % or more), Thin-out months (under 40 %), compared with all seasons only when a season is selected.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A46** - Both tabs are an overview/dashboard surface; no entity detail, embedded card, in-context panel, alert or report/export surface is built.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A48** - Build-vs-buy: bespoke built; the buy alternative is Evidence or Observable Framework if the team prefers a tool.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A52** - States built (loading, error with retry, empty, filtered-to-empty) and states only specified (stale refresh time, access-denied); the budget rows.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A54** - Keyboard and accessibility model (real buttons, focusable marks with labels, slider keys on the lines); touch not checked.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A55** - The action (publishing the rule and calendar to the club) is specified but not wired; the app ships read-only. Which system should it write to?

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A56** - Deploy as a URL on the club's site or shared drive behind the club's sign-in, rebuilt when the weather file refreshes.

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A57** - Usage events viz_opened, viz_filtered, viz_drilled, viz_action_taken (none emitted by this build).

➡️ Used as built; reply "yes" or give the correction.

---

❓ **app A58** - Success metric: the share of planning sessions that end in a published calendar or rain-out rule within 7 days.

➡️ Used as built; reply "yes" or give the correction.

---
