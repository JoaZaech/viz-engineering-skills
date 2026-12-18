# Task abstraction: Weekend rides in Seattle

Terms are defined in the `viz-task-abstract` skill's task-types.md. Questions and real needs come from `docs/domain-situation.md`; attributes from `docs/data-abstraction.md`. Task ids here (T1–T6) are this doc's own and follow the question numbers (T1 ← Q1, …); they are not the domain doc's T1–T5. A letter after the id (T3a, T3b) is one link of a chain.

| | |
|---|---|
| **Status** | draft: 10 open questions, see docs/questions-for-user.md |

Written in an unattended run: nobody was available to answer, so the choice of primary tasks and every real-need revision is an **assumed** O row (O1–O10). The only settled inputs are the user's own questions Q1 and Q3 (domain D2, D3). Numbers below were read from `data.csv` or the data card; the three marked "(new)" were counted for this block.

**One derived attribute and one grouping are missing from the data card** and are defined here, because this stage may not edit the card: `next_week_good` (T3b) and `season` (T4, T5, T6). They must be added to `docs/data-abstraction.md` before `viz-encoding` runs (see section 4).

## 1. Tasks per question

### Q1: Which months give the most good riding days?

**Real need:** Pick the months for the season calendar and how many weekend rides each gets; drop or thin out the worst months.

**Marked:** Which _months_ **give** the **most** _good riding days_? / **Pick** the _months_ for the _season calendar_ and **decide** how many _weekend rides_ each gets; **drop or thin out** the worst _months_.

**Sorted:** task verbs: give (the most) → compare and rank; pick, drop or thin out → find the high and the low end · delivery verbs (dropped): none · data: `date` (via `month`, `is_weekend`), `precipitation`, `temp_max`, `wind` (via `is_good_day`), `good_share` · targets: extremes (best and worst months), trend (the seasonal shape across the 12 months)

**Abstract task(s):**
- T1a (derive): derive `good_share` (good weekend days ÷ weekend days) per `month`, pooled over 2012–2015. Analyze: derive.
- T1b: compare + rank all 12 `month` values on `good_share`, then locate the break points that separate the months worth a full ride schedule, the in-between months and the months to thin out; read the level of each month so rides can be allocated in proportion. Targets: extremes and trend. Analyze: discover (verify: the planner already feels "July is great, winters are grey"). Search: browse (the planner knows the attribute and the axis, not which months stand out). Query: compare (12 months), then identify for the level of the months near a break.

**Testable as:** read, for each of the 12 months, one `good_share` value with the n beside it (32–38 weekend days); name the months at or above 0.80 (May–Sep: Jul 0.94, Aug 0.87, Jun 0.83, Sep 0.83, May 0.80), the middle ones (Apr 0.58, Oct 0.52, Mar 0.47) and those at or below 0.28 (Feb 0.28, Nov 0.25, Jan 0.15, Dec 0.11).

**Real-need check:** changed. ~~Find the months with the most good days (extremes: the top of a ranking).~~ → rank all 12 and read the level and the break points, because the real need is a calendar with a number of rides per month and a drop line, and the top three alone (Jun, Jul, Aug) say nothing about the six months that decide the calendar (Mar, Apr, Oct and the low winter months). The share, not the raw count, is read (data O3).

**Missing data:** none. `good_share` is on the card. (The planner turns a share into a number of rides herself; no extra attribute.)

### Q2: Is that the same every year, or did one odd year decide it?

**Real need:** Know how far to trust the month ranking before committing the club to a calendar; decide whether to keep a "maybe" month.

**Marked:** Is **that** (the month ranking) the **same** _every year_, or did one **odd** _year_ **decide** it? / **Know how far to trust** the _month ranking_; **decide** whether to **keep** a "maybe" _month_.

**Sorted:** task verbs: is the same (compare each year with the pooled ranking), decide (find the year that moved it), trust (judge the spread) · delivery verbs (dropped): none · data: `good_share` per `month` × `year`, `n_items` · targets: outliers (a year that breaks the pattern), distribution (the spread of the four yearly values per month)

**Abstract task(s):**
- T2a (derive): derive `good_share` per `month` × `year` (48 cells). Analyze: derive.
- T2b: compare the four yearly `good_share` values of each month with the pooled value and with its neighbours in the ranking, to find the months whose group (full / maybe / thin) depends on one year. Targets: outliers and distribution (spread). Analyze: discover (verify: does the ranking from T1b hold year by year). Search: browse. Query: compare (4 values per month, 12 months).

**Testable as:** read the four yearly values per month against the pooled one and see which months straddle a break: Apr 0.25–0.78, Mar 0.30–0.70, Sep 0.56–1.00, Nov 0.11–0.56, Dec 0.00–0.50 are wide; Jul 0.88–1.00 and Jan 0.00–0.22 are stable.

**Real-need check:** changed. ~~Detect the odd year (find an outlier year).~~ → judge, per month, whether its place in the calendar (full, maybe, thin) survives the spread of the four years, because the decision is to keep or drop a month, not to name a year. Four years cannot give odds (domain O11), so the answer is "which months are safe, which are not", never a probability.

**Missing data:** none. Only partly answerable: four samples per month (I8); an odd year can be seen, a trend cannot.

### Q3: When rain cancels a ride, how long does it last?

**Real need:** Choose between "ride tomorrow", "ride next weekend" and "no make-up" in the rain-out rule, and tell members how long to hold a free date.

**Marked:** When _rain_ **cancels** a _ride_, **how long** does it **last**? / **Choose between** "ride _tomorrow_", "ride _next weekend_" and "no make-up"; **tell** members how long to **hold** a free _date_.

**Sorted:** task verbs: how long does it last (measure the days still to come), choose between (compare the fallbacks) · delivery verbs (dropped): tell (the rule is published to members; that is a presenting task, see Context below) · data: `is_rained_out`, `is_weekend`, `weekday`, `wet_days_left`, `spell_length`, derived `next_week_good` · targets: distribution (of days still to come), a feature (the share of cancelled days that are followed by a good day next week)

**Abstract task(s):**
- T3a (derive): derive `wet_days_left` and `spell_length` per rained-out day (on the card) and `next_week_good` for each rained-out weekend day (new, section 4). Analyze: derive.
- T3b: summarize the distribution of `wet_days_left` over the rained-out weekend days (the cancelled days, 137), reading what is typical, how often it is 1 ("over by tomorrow") and how long the tail is; `spell_length` is the total length of the same run. Target: distribution. Analyze: discover (generate: the planner has no figure to start from). Search: lookup (attribute and axis are known). Query: summarize.
- T3c (chained, from the real-need check): compare, for the same cancelled days, the share with `wet_days_left` = 1 (the rain is over by tomorrow) against the share with `next_week_good` (the same weekday a week later is a good riding day), to choose the fallback. Target: a feature (the conditional share). Analyze: discover (verify: "if it's wet, next weekend will be fine"). Search: lookup. Query: compare (two shares).

**Testable as:** read, over the 137 rained-out weekend days, the count at each `wet_days_left` value (1: 55, 2: 33, 3: 13, then 4–6: 23, 7 or more: 13; median 2, max 13) and the two shares: over by tomorrow 40 % (55 of 137), same weekday next week good 36 % (49 of 136).

**Real-need check:** changed. ~~How many days does the spell last (a length).~~ → how many days are still to come from the cancelled day, and whether next weekend is actually good, because the rule has to say what to offer. The wet spell is over within 6 days on 90 % of cancelled weekend days (124 of 137) (new), yet the same weekday a week later is a good riding day only 36 % of the time (49 of 136) and rained out 47 % of the time (64 of 136) (new): the rain ending says little about next weekend, a cold, windy or newly wet day can follow. So "how long does it last" alone would make "ride next weekend" look safer than it is. Which reading is the headline, `wet_days_left` or `spell_length`, also moves: the card names `spell_length` the headline (data O4) but the rule's options are about days still to come, so T3b reads `wet_days_left` first and `spell_length` second (O4).

**Missing data:** `next_week_good`: derive, for each rained-out weekend day, as `is_good_day` of the date + 7 days (same weekday next week). Base: share of rained-out weekend days (n 136: the last one, 2015-12-27, has no day a week later and drops out). Tomorrow is read from `wet_days_left` = 1 (Saturday: Sunday is not rained out) and, for the stricter reading, from `sun_good` in T5. Cannot be answered: what the weather will be next weekend (history only, domain O11), and whether a ride was actually held (no ride log, domain O13).

### Q4: Does the wet spell last longer in some months?

**Real need:** Make the rain-out rule month-specific (a winter rain-out usually means weeks, a summer one a day or two) instead of one rule for the year.

**Marked:** Does the wet _spell_ **last longer** in some _months_? / **Make** the _rain-out rule_ month-specific.

**Sorted:** task verbs: last longer (compare spell lengths between groups), make the rule month-specific (decide whether one rule or several) · delivery verbs (dropped): none · data: `wet_days_left`, `spell_length`, `month`, derived `season`, `n_items` · targets: distribution per group, trend (the seasonal shape)

**Abstract task(s):**
- T4: compare the distribution of `wet_days_left` (and `spell_length`) between the four seasons, then between months inside a season only where n allows. Targets: distribution and trend. Analyze: discover (verify). Search: browse. Query: compare (4 groups).

**Testable as:** read the median and the spread of `wet_days_left` per season next to its n (rained-out weekend days: Dec–Feb 51, Mar–May 35, Sep–Nov 39, Jun–Aug 12) (new): median 2, 2, 2 and 1, share equal to 1: 33 %, 34 %, 44 %, 75 % (new). The ordering of means over all rained-out days matches the card (Dec–Feb 6.26 > Sep–Nov 4.57 > Mar–May 4.15 > Jun–Aug 2.15).

**Real-need check:** changed. ~~Compare the 12 months.~~ → compare the four seasons: spells per month are 6–25 (July 6) and one 15-day spell moves February's mean, and the card says the ranking by month changes with the weighting but the ranking by season does not. A month-specific rule would rest on numbers that move.

**Missing data:** `season`: derive from `month` (Dec–Feb, Mar–May, Jun–Aug, Sep–Nov; December belongs with the next January and February, since `month` is cyclic). Not on the card as an attribute, only used in its aggregates.

### Q5: If Saturday is rained out, how often is Sunday good?

**Real need:** Decide whether "we ride Sunday instead" is a promise worth making, per month.

**Marked:** If _Saturday_ is **rained out**, **how often** is _Sunday_ **good**? / **Decide** whether "we ride Sunday instead" is a **promise worth making**, per _month_.

**Sorted:** task verbs: how often (measure a conditional share), decide whether worth making (compare it against "not worth it") · delivery verbs (dropped): none · data: `sat_rained_out`, `sun_good`, `sun_good_share`, `weekend_sat`, `month`, derived `season`, `n_items` · targets: a feature (the conditional share), distribution of the share over seasons

**Abstract task(s):**
- T5a (derive): derive `sun_good_share` among the weekends whose Saturday is rained out (61), per season. Analyze: derive.
- T5b: identify the share of good Sundays after a rained-out Saturday, then compare it across the four seasons, reading each share with the count behind it. Target: a feature (conditional share) per group. Analyze: discover (verify: "if Saturday's out, Sunday usually saves it"). Search: lookup. Query: identify (overall: 16 of 61, 26 %), then compare (4 seasons).

**Testable as:** read, per season, the good Sundays out of the rained-out Saturdays, as counts: Dec–Feb 2 of 23 (9 %), Mar–May 4 of 16, Jun–Aug 4 of 6, Sep–Nov 6 of 16; and see that only the winter figure is clearly low and the summer one rests on 6 cases.

**Real-need check:** changed. ~~Per month: how often is Sunday good.~~ → per season, with the count of cases, because five months have 3 or fewer cases and July none (data section 4), so a monthly share would be read as a fact when it is a handful of weekends. The decision itself changed from "a probability per month" to "in which seasons is the Sunday promise safe to make", and only the winter answer is clear (a promise made in Dec–Feb fails in 21 of 23 cases).

**Missing data:** `season` (as in Q4). The reading "Sunday good" or only "Sunday not rained out" (26 % against 36 %) is data O6; the 36 % version is the T3c "over by tomorrow" figure for Saturdays (22 of 61).

### Q6: How many weekends in a month are lost completely?

**Real need:** Budget make-up dates and decide how many extra rides to schedule in the months that lose the most weekends.

**Marked:** **How many** _weekends_ in a _month_ are **lost** completely? / **Budget** _make-up dates_; **decide** how many extra _rides_ to **schedule** in the _months_ that lose the most.

**Sorted:** task verbs: how many (count per month), budget (plan for a typical and a bad year), find the months that lose the most (rank) · delivery verbs (dropped): none · data: `weekend_lost`, `weekend_sat`, `lost_weekends`, `month`, `year`, `n_items` · targets: extremes (the months that lose the most), distribution (the spread across the four years)

**Abstract task(s):**
- T6a (derive): derive `lost_weekends` per `month` × `year` (the count the planner budgets). Analyze: derive.
- T6b: compare `lost_weekends` across the 12 `month` values and identify, for the months that lose most, the typical count and the worst year. Targets: extremes and distribution. Analyze: discover (generate). Search: browse. Query: compare, then identify.

**Testable as:** read the four-year total of lost weekends per month (Jan 14, Dec 14, Feb 10, Nov 10, Mar 9, Oct 4, Apr 3, Aug 2, May 1, Sep 1, Jun 0, Jul 0 of 208; typical per year is the total ÷ 4: 3.5 in January and December) and the worst single year (Dec 5, Feb 4).

**Real-need check:** changed. ~~Average lost weekends per month.~~ → the typical count and the worst year, because a budget of make-up dates that covers only the average runs out in a bad year (Dec 1–5 across the four years). Q6 is also the lost-weekend counterpart of T1b: the order of months is nearly the same, so it adds the unit the planner budgets (weekends) rather than a new ranking.

**Missing data:** none. The card's pooled counts are four-year totals while `lost_weekends` is defined as the count per month-year (total ÷ 4): the tasks read the per-month-year value (O7).

### Context: presenting the rule to members (domain T5, S2)

**Real need:** The members (Sam) read the coordinator's rain-out rule and the calendar on a phone in the group chat and need to know what to expect when a ride is cancelled; no direct use of the data.

**Marked:** members **understand** from the _rule_ what to **expect** when a _ride_ is cancelled.

**Abstract task(s):**
- TC: present the results of T1b, T3b/T3c and T5b as a rule and a calendar, for members who read no statistics. Analyze: present. Search: lookup. Query: identify (one headline number per branch of the rule).

**Real-need check:** not a domain question, so not ranked as a primary. It sets a requirement on whatever the planner publishes (one number and one sentence per rule branch) and makes "present" a second use of the same results, not a second reading of the planner's tasks (O8).

**Missing data:** none.

## 2. Summary

| Domain question | Real need | Abstract task (action + target + data) | Attributes used | Derived or missing |
|---|---|---|---|---|
| Q1 | Pick months and rides per month | T1b: discover (verify) + extremes and trend + `good_share` per `month`; browse; compare | `good_share`, `is_good_day`, `is_weekend`, `month`, `n_items` | derived `good_share` (on card) |
| Q2 | Know how far to trust the ranking | T2b: discover (verify) + outliers and distribution (spread) + `good_share` per `month` × `year`; browse; compare | `good_share`, `month`, `year`, `n_items` | derived (on card) |
| Q3 | Choose the fallback in the rule | T3b: discover (generate) + distribution + `wet_days_left` of rained-out weekend days; lookup; summarize. T3c: discover (verify) + conditional share + `wet_days_left` = 1 against `next_week_good`; lookup; compare | `wet_days_left`, `spell_length`, `is_rained_out`, `is_weekend`, `weekday`, `next_week_good`, `n_items` | **new `next_week_good`** |
| Q4 | Month-specific rule | T4: discover (verify) + distribution and trend + `wet_days_left` per season; browse; compare | `wet_days_left`, `spell_length`, `month`, `season`, `n_items` | **new `season`** |
| Q5 | Is the Sunday promise worth making | T5b: discover (verify) + conditional share + `sun_good_share` per season; lookup; identify, compare | `sat_rained_out`, `sun_good`, `sun_good_share`, `weekend_sat`, `season`, `n_items` | **new `season`** |
| Q6 | Budget make-up dates | T6b: discover (generate) + extremes and distribution + `lost_weekends` per `month`; browse; compare, identify | `weekend_lost`, `lost_weekends`, `weekend_sat`, `month`, `year`, `n_items` | derived (on card) |
| Context (domain T5) | Members know what to expect | TC: present + the rule + results of T1b, T3, T5b; lookup; identify | as T1b, T3, T5b | none |

## 3. Ranking

Ranked by how much the planner's two decisions (the calendar, the rain-out rule) depend on the task, then by how often it comes up. All of it **assumed** (O1).

| Rank | Task | Primary? | Why |
|---|---|---|---|
| 1 | T1 (Q1) | **yes** | The calendar is the larger commitment and the user's own question (D2). Action: compare and rank + extremes and trend over the 12 months. |
| 2 | T3 (Q3) | **yes** | The rule's "how long" and "next weekend" branches, applied after every cancellation, and the user's own question (D3). Differs from T1: summarize a distribution over cancelled days, then compare two shares, not a ranking of months. |
| 3 | T5 (Q5) | **yes** | The rule's first branch ("we ride Sunday", named in the persona's goal), applied after every Saturday cancellation. Differs from T1 and T3: a conditional share read per group with its case counts, on weekends rather than months or days. |
| 4 | T2 (Q2) | no | Gates T1 (how far to trust the ranking), decided once a year. Not primary only because the encoding for T1 already has to carry the per-year spread (data section 4, "show the per-year values next to the month summary"); the first task to promote if the planner says the trust question matters most (O9). |
| 5 | T6 (Q6) | no | Budgeting; same months axis as T1 with the count the planner budgets in; served by the same month view if one is chosen. |
| 6 | T4 (Q4) | no | Refines T3 by season; asked once, and the data only supports four groups. |
| 7 | TC (context) | no | A presentation use of T1, T3 and T5, not a separate reading of the data. |

## 4. Consistency check

- [x] Every attribute in a primary task appears on the data card, as raw or derived attribute. **Exception:** `next_week_good` (T3) and `season` (T5, and T4/T6) are not on the card. This stage's scope allows only the task doc and `questions-for-user.md`, so the card was not edited; they are defined here (below) and listed as additions to make to `docs/data-abstraction.md` section 3, 4 and 9 before `viz-encoding`.
- [x] Every derived attribute is needed by at least one task. `year`, `month`, `weekday`, `is_weekend`, `is_good_day`, `good_share` (T1, T2), `is_rained_out`, `wet_days_left`, `spell_length` (T3, T4), `sat_rained_out`, `sun_good`, `sun_good_share`, `weekend_sat` (T5), `weekend_lost`, `sat_good`, `lost_weekends` (T6), `n_items` (all). **Exception:** `spell_start` is only the key and the order of the spell table; no task reads it as a value (kept as identifier).
- [x] Every attribute kept on the card is used by at least one task, or the card says why it is kept. `date`, `precipitation`, `temp_max`, `wind` feed `is_good_day` and `is_rained_out`; `sat_good` feeds `weekend_lost` (T6).
- [x] Every data issue that affects a primary task has a stated handling. I5 (weekends and spells across a month end: Saturday's month, the rained-out day's own month) for T1, T5; I7 (wind unit: m/s, top 3 months unchanged for limits 5 and 7) for T1; I8 (small samples: n beside every aggregate; seasons for T5) for T1, T3, T5; I6 (`weather` label dropped, no task reads it). New: `next_week_good` cannot be computed for 2015-12-27, the one rained-out weekend day with no day a week later; it is left out of that share (136 of 137).
- [x] Every compared count or sum has the base the task means, and every aggregate read passed the aggregate check. T1/T2: share of weekend days (the base differs by 8–10 per month-year). T3: distribution over the 137 rained-out weekend days; per cancelled day, not per spell (a cancelled day sits more often in a long spell: 4.85 days against 2.54 per spell; the weighting is the user's question, "the spell my cancelled day belongs to"); shares are of rained-out weekend days (n 137 and 136). T5: share of rained-out Saturdays (61), with counts. T6: count per month-year. **Spread or bin to show:** `good_share` (per-year values beside the pooled value, Apr 0.25–0.78); `wet_days_left` (the whole distribution, not the mean: median 2, mean 2.94, max 13, 40 % equal to 1); `sun_good_share` (counts, and the Jun–Aug season rests on 6 cases, July on 0); `lost_weekends` (worst year beside the typical).
- [x] No task contains an output verb or a chart type. "Present" (TC) is an analyze action, not a delivery verb for a chart; no task names a chart.
- [x] Each primary task can be answered with the data. **Partly answerable:** T1 (four years: an odd year is visible, a trend is not, domain O11); T3 (the history of cancelled days, not whether a given ride was cancelled, no ride log, and not a forecast); T5 (only the winter season has enough cases to be called, Jun–Aug rests on 6).
- [x] The visualized dataset type fits the primary tasks. T1: month × year cells from days; T3: the table of rained-out weekend days with the run each belongs to (a derived list of runs, not a network); T5: the table of weekends. All derived from the table of days; no links or positions needed.

**Definitions of the additions to the card** (to be moved into `docs/data-abstraction.md`):

| Attribute | Attribute type | Meaning | Formula | Base | Why |
|---|---|---|---|---|---|
| `next_week_good` | categorical (bool) | rained-out weekend day: `is_good_day` of the same weekday one week later (date + 7 days). Open (O3, O10). | for each day with `is_rained_out` and `is_weekend`, look up `is_good_day` at `date` + 7; no value if date + 7 is past 2015-12-31 (2015-12-27) | share of rained-out weekend days (136); reported by weekday and by season only with counts: Saturday 24 of 61 (39 %), Sunday 25 of 75 (33 %); Dec–Feb 7 of 50, Mar–May 19 of 35, Jun–Aug 10 of 12, Sep–Nov 13 of 39 (new). "Next week not rained out" instead of "good": 53 % instead of 36 % (O10). | Q3 (T3c) |
| `season` | ordinal, cyclic | month: Dec–Feb, Mar–May, Jun–Aug, Sep–Nov | map from `month` | n/a (grouping); the groups hold 50–53 weekends | Q4, Q5, Q6 (the grouping the sample sizes support) |

## 5. Decisions

Only what the user's own words and the domain doc settle; the run could not ask anything.

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | T1, T3 | Which questions are the user's own? | Q1 ("which months give the most good riding days") and Q3 ("when rain cancels a ride, how long does it last") (domain D2, D3) | T1 and T3 must be answerable from the data, whatever else is chosen; both are primary. What "good" and "how long" mean stays assumed (domain O5–O7). |

## 6. Open questions

All **assumed**: the best guess is what this doc uses, and each is also in `docs/questions-for-user.md`.

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | Ranking | Are T1 (rank the months), T3 (how long, then next weekend) and T5 (Sunday after a rained-out Saturday) the three tasks that matter most? | Yes: they are the planner's two decisions (the calendar; the first two branches of the rain-out rule), each in the action that differs from the other two | user |
| O2 | T1 | Do you want the full ranking with the level of each month and the break points, rather than only the best months? | Yes: the calendar needs a number of rides per month and a drop line | user |
| O3 | T3c | Is "will next weekend be good" a question you ask when a ride is rained out, not only "how long will the rain last"? | Yes: the rule names "ride next weekend"; the rain ending within 6 days (90 %) says little about next weekend being good (36 %) | user |
| O4 | T3b | When you ask "how long does it last", do you mean the days still to come (`wet_days_left`) or the total length of the spell (`spell_length`)? | Days still to come first (the rule is about tomorrow and next week), total length second; over the cancelled weekend days (137), not all 506 rained-out days. The card's headline (`spell_length`, data O4) is the second reading here | user |
| O5 | T4, T5 | Are four seasons the right grouping for the rain-out rule, instead of 12 months? | Yes: monthly spell counts are 6–25 and monthly rained-out Saturdays 0–10 (July 0) | user |
| O6 | T2 | Should the check "is the ranking the same every year?" stay a supporting task rather than a primary one? | Yes: T1's view carries the per-year values, and T2 is the first to promote | user |
| O7 | T6 | Do you budget make-up dates for the typical year or for a bad year? | Typical and worst year, both read (e.g. Dec 3.5 a year, worst 5); the card's pooled counts are four-year totals, the budget unit is per month-year | user |
| O8 | Context | Is presenting the rule to members (domain T5) a question the tool should answer, or only something you do with its numbers? | Only something done with the numbers: one headline number per branch | user |
| O9 | T2, T5 | Is T5 (Sunday promise) more important to you than T2 (trusting the month ranking)? | Yes, narrowly: the Sunday branch comes first in the rule and is applied after every cancelled Saturday, T2 once a year | user |
| O10 | `next_week_good` | Is "next weekend good" the same definition of good as for the calendar (dry, 10 °C or more, calm) or only "not rained out"? | The same good-day definition: 36 % good, against 53 % not rained out (new) | user |

## Upstream-fit

The check from [visualization-blocks.md](../../../skills/viz-domain/references/visualization-blocks.md#the-upstream-fit-check), one line each, run before the doc was written. All three answers are **assumed**: the domain and data docs they rest on are drafts.

| Outer block | Still served? | Evidence |
|---|---|---|
| Domain: the question and its real need | yes (assumed) | Each of Q1–Q6 has a task whose testable form reads the answer the real need needs (T1b months and break points for the calendar, T3b/T3c the fallback for the rule, T5b the Sunday promise, T6b the make-up budget); the revisions moved four tasks toward the decision (ranking the full set; days still to come and next week; seasons instead of months; typical and worst year), none toward a neighbouring question. The one place a domain question drifted from its need is Q3: "how long does it last" alone cannot answer "ride next weekend", so T3c was added. |
| Persona: readable in their moment of use | yes (assumed) | Dana reads bars, lines and a calendar. Every task's result is a count, a share, a number of days or a ranking of 12 months with n beside it; no task needs her to read a distribution vocabulary (T3b is "how many cancelled days end after 1, 2, 3 … days"; T2's spread is four values per month). Sam's moment (phone, group chat) is the Context task: one number per rule branch. |
| Data: attribute types, real counts, aggregate integrity | yes (assumed), with two additions to the card | Every counted figure above matches the card (61 rained-out Saturdays, 16 good Sundays, 137 rained-out weekend days, 55 with `wet_days_left` = 1, pooled `good_share` per month, lost weekends per month). The tasks need `next_week_good` and `season`, which the card does not define as attributes (section 4); both come from `date`, `precipitation`, `temp_max`, `wind` and add no data. Aggregates read per share or per month-year, with n; the spread to carry to `viz-encoding` is listed in section 4. |

No outer block fails. The data card needs the two additions above; nothing to re-open with `viz-iterate`.

## Summary

Primary tasks:
- **T1** (Q1): compare and rank the 12 months on `good_share`, then read the level and the break points (discover/verify, browse, compare; extremes and trend).
- **T3** (Q3): summarize the distribution of `wet_days_left` over the 137 rained-out weekend days, then compare "over by tomorrow" (40 %) against "same weekday next week good" (36 %) (discover, lookup, summarize then compare; distribution and a conditional share).
- **T5** (Q5): identify and compare, per season, how often Sunday is good after a rained-out Saturday, with the counts (discover/verify, lookup, identify then compare; a conditional share).

Changed after the real-need checks: Q1 became a full ranking with break points; Q2 judges whether a month's group survives its yearly spread; Q3 gained a second link because the rain ending says little about next weekend being good (90 % ended within 6 days, 36 % good); Q4 and Q5 moved from months to seasons; Q6 reads the typical and the worst year.

What the data cannot answer: whether a given ride was held (no ride log), what the weather will be (history only), the odds behind a month (four years), and the Sunday promise per month (0–10 cases each).
