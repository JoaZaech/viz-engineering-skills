# Task abstraction: Seattle Weekend Riders — season planning

Terms are defined in the `viz-task-abstract` skill's task-types.md. Questions and real needs come from `docs/domain-situation.md`; attributes from `docs/data-abstraction.md`.

| | |
|---|---|
| **Date** | 2026-12-17 |
| **Status** | draft: 4 open questions, see docs/questions-for-user.md |

## 1. Tasks per question

### Q1: Which months give the most good riding days?

**Real need:** Put the season's long rides in the months where a weekend is most likely to be rideable.

**Marked:** Which _months_ **give the most** _good riding days_? — **Put** the season's _long rides_ in the _months_ where a _weekend_ is **most likely** to be _rideable_.

**Sorted:** task verbs: give the most (find the top), most likely (compare likelihood) · delivery verbs (dropped): none · data: `month`, `good_days` (from `good`), `year` · targets: the months with the highest typical count, and how sure that count is

**Abstract task(s):**
- T1: compare + extremes (the top months) and their spread across years + `good_days` per `month`, over `year`. Analyze: discover (verify: "summer is best"). Search: browse (the months are known, which ones lead is not). Query: compare.

**Testable as:** the months whose typical good-day count is highest, read in order (July 28.2, August 25.5, May 22.5 …), and for each whether its worst year still beats the next month's typical year.

**Real-need check:** changed: ~~compare + extremes + mean `good_days` per `month`~~ → also the spread across the four years, because "most likely to be rideable" is a planning bet, and a month that is good only on average (September: 27 good days in 2012, 16 in 2013) is a worse bet than its mean says.

**Missing data:** `good_days`: derived as count of `good` (dry and `temp_max ≥ 10`) per (`year`, `month`) — on the card.

### Q2: When rain cancels a ride, how long does it last?

**Real need:** Decide whether a cancelled ride moves a day or a week, and how many spare dates to hold per month.

**Marked:** When _rain_ **cancels** a _ride_, how **long** does it **last**? — **Decide** whether a _cancelled ride_ moves a _day_ or a _week_, and how many _spare dates_ to hold per _month_.

**Sorted:** task verbs: how long it lasts (summarize a duration), decide day vs week (compare against two thresholds) · delivery verbs (dropped): none · data: `spell_length`, `spell_start` → `month` · targets: the distribution of spell lengths, its tail beyond a week, and how it shifts by month

**Abstract task(s):**
- T2: summarize + distribution (share of spells over in 1 day, over 2, longer than 7) + `spell_length`, by `month` of `spell_start`. Analyze: discover (generate a postponement rule). Search: explore. Query: summarize.

**Testable as:** in a given month, the share of wet spells that are over the next day (e.g. July: most spells last 1 day) versus the share that last a week or more (e.g. November: a long tail to 14 days).

**Real-need check:** changed: ~~summarize + distribution + `spell_length` over all spells~~ → by start month, because the rule is set for the months chosen in Q1, and spells are much shorter in summer (median 1 day in July and August) than in late autumn (November mean 4.8 days).

**Missing data:** `spell_length`, `spell_start`: derived by run-length encoding `wet` over the ordered days — on the card.

### Q3: Can I count on the good months every year, or did one lucky year make them look good?

**Real need:** Avoid building the calendar on a month that is only good on average.

**Marked:** **Can I count on** the _good months_ every _year_, or did one _lucky year_ **make them look good**?

**Sorted:** task verbs: count on (judge consistency), one lucky year (find an outlier) · delivery verbs (dropped): none · data: `good_days`, `year`, `month` · targets: spread and outlier years per month

**Abstract task(s):**
- T3: identify + outliers (a year far from the others) + `good_days` per (`year`, `month`). Analyze: discover (verify). Search: locate. Query: identify.

**Testable as:** for each month, whether one year sits far from the other three (December 2014: 9 good days, the other years 0).

**Real-need check:** unchanged. Its comparison part is already folded into T1 (spread across years); the outlier lookup remains.

**Missing data:** none.

### Q4: When it does rain on a ride day, is it a drizzle we can ride through or a downpour?

**Real need:** Decide whether light-rain days are "ride anyway" days, which would change Q1's count.

**Abstract task(s):**
- T4: summarize + distribution + `precipitation` on `wet` days, by `month`. Analyze: discover. Search: explore. Query: summarize.

**Testable as:** per month, the share of wet days under 1 mm (117 of 623 wet days overall).

**Real-need check:** unchanged; its answer feeds O3 (the wet threshold), which would change T1 and T2.

**Missing data:** none (`weather` is not used, see data abstraction I6).

### Q5: How cold are the mornings in the shoulder months?

**Real need:** Recommend start times and winter kit for March–April and October.

**Abstract task(s):**
- T5: compare + distribution + `temp_min` per `month`. Analyze: discover. Search: lookup. Query: compare.

**Testable as:** the typical overnight low in March, April and October, and how often it is below 5 °C.

**Real-need check:** unchanged.

**Missing data:** none.

### Q6: Which months are too windy for the exposed routes?

**Real need:** Keep the coastal routes out of windy months.

**Abstract task(s):**
- T6: compare + extremes + `wind` per `month`. Analyze: discover. Search: browse. Query: compare.

**Testable as:** the months with the highest typical wind.

**Real-need check:** unchanged.

**Missing data:** "too windy" cannot be answered yet: the unit of `wind` is unclear (data abstraction O2), so no threshold can be set. The relative comparison between months is answerable.

## 2. Summary

| Domain question | Real need | Abstract task (action + target + data) | Attributes used | Derived or missing |
|---|---|---|---|---|
| Q1 | months where a weekend is most likely rideable | T1: compare + extremes and spread across years + `good_days` per `month` | `good_days`, `month`, `year` | derived `good`, `good_days` |
| Q2 | postpone a day or a week | T2: summarize + distribution + `spell_length` by start `month` | `spell_length`, `spell_start`, `month` | derived `wet`, `spell_length`, `spell_start` |
| Q3 | avoid a month good only on average | T3: identify + outliers + `good_days` per (`year`, `month`) | `good_days`, `year`, `month` | derived `good_days` |
| Q4 | are light-rain days rideable | T4: summarize + distribution + `precipitation` on wet days by `month` | `precipitation`, `wet`, `month` | derived `wet` |
| Q5 | kit and start times | T5: compare + distribution + `temp_min` per `month` | `temp_min`, `month` | none |
| Q6 | routes out of windy months | T6: compare + extremes + `wind` per `month` | `wind`, `month` | missing: a threshold (unit unclear) |

## 3. Ranking

| Rank | Task | Primary? | Why |
|---|---|---|---|
| 1 | T1 | yes | The season calendar is built on it; compare + extremes over months |
| 2 | T2 | yes | The postponement rule decides every rained-out ride; summarize + distribution of durations — a different action and target from T1 |
| 3 | T3 | no | Its comparison is folded into T1 (spread across years); the remaining outlier lookup is a detail of T1's view |
| 4 | T4 | no | Refines the definition of a wet day (O3) rather than a planning decision of its own |
| 5 | T5 | no | Kit advice within months already chosen |
| 6 | T6 | no | Only partly answerable (wind unit) |

## 4. Consistency check

- [x] Every attribute in a primary task appears on the data card, as raw or derived attribute.
- [x] Every derived attribute is needed by at least one task.
- [x] Every attribute kept on the card is used by at least one task, or the card says why it is kept.
- [x] Every data issue that affects a primary task has a stated handling. (I6 → `weather` dropped; I7 → spell belongs to its start month; I8 → trace rain counted as wet, open as O3.)
- [x] No task contains an output verb or a chart type.
- [x] Each primary task can be answered with the data. Partly answerable: T6's "too windy" (not primary).
- [x] The visualized dataset type fits the primary tasks. (Tables: month × year for T1, spells for T2.)

## 5. Decisions

No answers from the user yet (autonomous run): every judgement call is an open question below.

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| — | — | — | — | — |

## 6. Open questions

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | T1, T2 | Are the primary tasks "compare months by good riding days, with their spread across years" (T1) and "see how long wet spells last, by month" (T2)? | yes | user |
| O2 | T1 | Should Q3 (can I count on it every year) stay folded into Q1's view rather than get its own? | yes: T1 carries the year spread | user |
| O3 | T2 | Is the postponement decision really "next day vs next week"? | yes: the view must show the share of spells over within 1 day and the share lasting 7 days or more | user |
| O4 | T4 | Should light-rain days (< 1 mm) be ridden? Answering yes changes `wet`, T1 and T2 | no: any measurable rain cancels (data abstraction O3) | user |

## 7. Changes

| Date | What changed | Why (evidence) |
|---|---|---|
| 2026-12-17 | First version, autonomous run (viz-auto) | — |
