# Task abstraction: Seattle weekend rides

Terms are defined in the `viz-task-abstract` skill's task-types.md. Questions and real needs come from `docs/domain-situation.md`; attributes from `docs/data-abstraction.md`.

| | |
|---|---|
| **Status** | draft: 3 open questions, see docs/questions-for-user.md |

## 1. Tasks per question

### Q1: Which months give the most good riding days?

**Real need:** pick the months for the calendar and how many rides per month.

**Marked:** which **months give** the **most** _good riding days_? / **pick** the _months_ for the _calendar_ and _how many rides per month_.

**Sorted:** task verbs: pick (months), rank (implied by "most") · delivery verbs (dropped): none · data: `month`, `good` · targets: the months at the high end of the good-day share (extremes), then the ordering of all twelve

**Abstract task(s):**
- T1: **compare** the 12 `month` values by their share of `good` days, and **identify** the extremes (the best and worst months). Analyze: discover (verify: the planner expects summer to win and checks it). Search: browse (the months to look at are unknown; the high end of the share is the known region). Query: compare (all twelve, against each other). Data: `month`, share of `good` per month (pooled over `year`).

**Testable as:** which months stand highest and lowest, and by how much: "July 94 %, August 86 %, December 8 %".

**Real-need check:** unchanged. The real need (how many rides per month) wants an ordering with sizes, which the share per month gives.

**Missing data:** share of `good` days per month: derive as the mean of `good` over the days of a month, base = share of that month's days (months have 28–31 days). None else.

### Q2: Can I count on a month, or does the same month swing from year to year?

**Real need:** decide whether a shoulder month is worth scheduling or a gamble.

**Marked:** **count on** a _month_ / does the same _month_ **swing** from _year_ to _year_? / **decide** whether a shoulder _month_ is worth scheduling.

**Sorted:** task verbs: count on (check dependability), swing (vary) · delivery verbs (dropped): none · data: `month`, `year`, `good` · targets: the spread of a month's share across the four years (variation)

**Abstract task(s):**
- T2: **compare** the four per-year good-day shares within each `month` (identify a month's range). Analyze: discover (verify: a mid-ranked month is as reliable as it looks). Search: browse. Query: compare. Data: `month`, `year`, share of `good` per `month` × `year`.

**Testable as:** for a month, the lowest and highest of its four years: "June: 63 % to 97 %".

**Real-need check:** unchanged. T2 is not a separate view: the data card's aggregate check shows the spread is as wide as the gap between mid-ranked months, so T1's data names the per-year values and the design for T1 carries them.

**Missing data:** share of `good` per `month` × `year`: derive as above per year. Partly answerable: four years give four observations per month, so a probability of a bad year can't be stated; only what the four years did.

### Q3: In the months that aren't good, what stops the ride: rain, cold or wind?

**Real need:** tell members what to pack, and decide whether cold months need a later start rather than a rain date.

**Marked:** what **stops** the _ride_: _rain_, _cold_ or _wind_? / **tell** members what to pack.

**Sorted:** task verbs: stops (find the reason) · delivery verbs (dropped): "tell" is the persona's later act, not a task on the data · data: `month`, `why_not_good` · targets: the makeup of the non-good days per month (a part-to-whole feature)

**Abstract task(s):**
- T3: **summarize** the composition of `why_not_good` among the days that are not good, per `month`. Analyze: discover (generate). Search: explore. Query: summarize. Data: `month`, `why_not_good`.

**Testable as:** which reason is largest in a month: "January: 46 % rain, 35 % cold, 1 % wind of all days".

**Real-need check:** unchanged.

**Missing data:** `why_not_good` is derived (data card). None else.

### Q4: When rain cancels a ride, how long until it stops?

**Real need:** decide whether to offer a next-day rain date, wait a weekend, or just cancel.

**Marked:** when **rain cancels** a _ride_, **how long** until it **stops**? / **decide** a next-day _rain date_, wait a _weekend_, or cancel.

**Sorted:** task verbs: cancels, stops (the end of a run), decide (the persona's later act) · delivery verbs (dropped): none · data: `wet`, `date`, `days_until_dry` · targets: the distribution of the wait, the share that is over by tomorrow

**Abstract task(s):**
- T4: **summarize** the distribution of `days_until_dry` over the rained-out days, split by `season`. Analyze: discover (verify: "tomorrow is usually dry" is checked, season by season). Search: explore. Query: summarize, and compare the two seasons. Data: `days_until_dry` of every `wet` day, `season`.

**Testable as:** the share of rained-out days that end within 1, 2, 3, 4 or 5 or more days, per season: "tomorrow is dry after 52 % of rained-out riding-season days and 31 % of off-season ones".

**Real-need check:** changed twice. ~~Length of each rain spell (199 spells)~~ → days until it stops, counted from every rained-out day (506). A cancelled ride sits on a random wet day, and long spells hold more wet days: the 199 spells average 2.5 days, but the question the planner faces on a rained-out Saturday is what is left, and "tomorrow is dry" (39 % of rained-out days) is the number a rain-date decision uses. And ~~one number for the year~~ → split by season: a rain date next day works in the riding season (52 % dry the next day) and mostly fails in the off season (31 %), which one yearly number hides. Q5 folds into this task for that reason.

**Missing data:** `days_until_dry`: derive as the run length forward from each `wet` day (1 if the next day is dry), base = share of rained-out days (506; 197 riding-season, 309 off-season). Partly answerable: the data has no ride log, so "cancelled" is read as "1 mm or more of rain that day" (domain O3), and the answer is for any day of the week, not only Saturdays.

### Q5: Does that waiting time differ between summer and winter?

**Real need:** set the rain-date rule per season instead of one rule for the year.

**Marked:** does the **waiting time differ** between _summer_ and _winter_? / **set** the _rain-date rule_ per _season_.

**Sorted:** task verbs: differ (compare) · delivery verbs (dropped): none · data: `days_until_dry`, `season` · targets: the difference between two distributions

**Abstract task(s):**
- T5 (chained after T4): **compare** the T4 distribution between the two `season` values. Analyze: discover (verify). Search: browse. Query: compare. Data: `days_until_dry`, `season`.

**Testable as:** the gap between seasons at each wait: "1 day: 52 % vs 31 %; 5 or more days: 7 % vs 26 %".

**Real-need check:** unchanged; T5 is the second link of the chain, and Q4's revised T4 already splits by `season`, so the one view serves both.

**Missing data:** none beyond T4's.

## 2. Summary

| Domain question | Real need | Abstract task (action + target + data) | Attributes used | Derived or missing |
|---|---|---|---|---|
| Q1 | calendar months and rides per month | T1: compare + extremes of the 12 months by share of `good` days | `month`, `good` (← `precipitation`, `temp_max`, `wind`) | derived: `good`, share per month |
| Q2 | is a shoulder month a gamble | T2: compare per-year shares within each month (carried by T1's data) | `month`, `year`, `good` | derived: share per `month` × `year`; partly answerable (4 years) |
| Q3 | what to pack | T3: summarize composition of `why_not_good` per month | `month`, `why_not_good` | derived: `why_not_good` |
| Q4 | rain date or cancel | T4: summarize distribution of `days_until_dry` over rained-out days, by season | `days_until_dry`, `wet`, `season` | derived: `wet`, `days_until_dry`, `season`; cancellation is proxied by 1 mm |
| Q5 | rule per season | T5: compare the T4 distribution between seasons (inside T4) | `days_until_dry`, `season` | none |

## 3. Ranking

| Rank | Task | Primary? | Why |
|---|---|---|---|
| 1 | T1 (with T2 as its spread) | yes | it drives the calendar, the planner's first decision; the action is compare + extremes on a keyed ordinal attribute |
| 2 | T4 (with T5 as its split) | yes | it drives the rain-date rule, her second decision; it differs from T1 in action and target: summarize a distribution of a wait, not rank a share |
| 3 | T3 | no | what to pack is a briefing, not a decision that changes the calendar or the rule; it reuses T1's keys and attributes, so it would be a variant of T1 (same `month` key, composition of the days T1 ranks) |
| 4 | T2, T5 | no | each is the second step of a chain with a primary and is carried by that primary's data |

## 4. Consistency check

- [x] Every attribute in a primary task appears on the data card, as raw or derived attribute.
- [x] Every derived attribute is needed by at least one task (`why_not_good` by T3 only, which is not primary).
- [x] Every attribute kept on the card is used by at least one task: `date` is the key all derivations come from; `year` is used by T2.
- [x] Every data issue that affects a primary task has a stated handling (I6: label dropped; I7: no cut-off runs).
- [x] Every compared count or sum has the base the task means: T1 is a share of the month's days, T4 a share of the rained-out days of a season (not raw counts: 197 vs 309 days). Spread or bin to show: T1: the four per-year shares per month, as spread; T4: the 15-day maximum is in the 5+ bin, and the share of 1-day waits moves from 33 % to 48 % with the 0.1–2.5 mm threshold (domain O3).
- [x] No task contains an output verb or a chart type.
- [x] Each primary task can be answered with the data. Partly answerable: T1's spread rests on four years (no probability); T4 reads "cancelled" as 1 mm or more of rain on any day of the week.
- [x] The visualized dataset type fits the primary tasks: a table of days aggregated by month (T1), and a table of rained-out days (T4); neither needs a network.

## 5. Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| — | — | — | — | none: the run was unattended |

## 6. Open questions

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | T1, T4 | Are the primary tasks "rank the months" (T1) and "how long until the rain stops, by season" (T4)? | yes; "what to pack" (T3) is a briefing, not a decision | the coordinator |
| O2 | T4 | Count the wait from every rained-out day, split by season, instead of one length per spell? | yes (the real-need check) | the coordinator |
| O3 | T4 | Does "rain cancels a ride" mean 1 mm in a day, and does the rule apply to any day of the week? | 1 mm; any day | the coordinator |

## Upstream-fit check

- **Domain:** T1 answers "which months give the most good riding days" and its real need (calendar and rides per month); T4 answers "how long until it stops" with its real need (rain-date rule), after the revision. Yes.
- **Persona:** both tasks read in the coordinator's words (months, days, share of days); no task needs statistics. Yes.
- **Data:** n per month 112–124 days; 506 rained-out days (197 / 309 by season); both fit the card. Yes.
