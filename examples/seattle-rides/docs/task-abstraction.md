# Task abstraction: 2027 ride calendar for Seattle Weekend Riders

Terms are defined in the `viz-task-abstract` skill's task-types.md. Questions and real needs come from `docs/domain-situation.md`; attributes from `docs/data-abstraction.md`.

| | |
|---|---|
| **Date** | 2026-12-17 |
| **Status** | confirmed by user (autonomous rerun) |

## 1. Tasks per question

### Q1: Which months give the most good riding days?

**Real need:** put the long rides into the reliable months.

**Marked:** which _months_ **give** the most _good riding days_?

**Sorted:** task verbs: compare (most) · delivery verbs: none · data: `outcome`, `month` · targets: the distribution of `good_days` across months, and its peak

- T1: **compare** the **distribution** of `good_days` across the twelve `months`, and identify the peak months. Analyze: discover (verify the riding season). Search: lookup (the months are known). Query: compare.

**Testable as:** the ranked list of months by average good days, and where the usable season starts and ends.

**Real-need check:** unchanged.

**Missing data:** derive `outcome` per day and `good_days` per month (data card).

### Q2: When rain cancels a ride, how long does the wet spell last?

**Real need:** decide whether to postpone a few days or cancel and plan indoors.

**Marked:** how _long_ does the _wet spell_ **last**?

**Sorted:** task verbs: summarize (how long, typically) · delivery verbs: none · data: spell `length` · targets: the distribution of spell lengths, its bulk and its tail

- T2: **summarize** the **distribution** of wet-spell `length`, separating the short bulk from the long tail. Analyze: discover. Search: lookup. Query: summarize.

**Testable as:** the share of spells that are 1–3 days versus the few long ones, and how long the longest run.

**Real-need check:** unchanged. (The follow-up "how likely is tomorrow wet" is a separate task, T4.)

**Missing data:** derive wet spells and their `length` (data card).

### Q3: How reliable is each month from year to year — can I trust the four-year average?

**Real need:** commit a long ride only to months that are steady, not ones that had one lucky year.

**Marked:** how _reliable_ is each _month_ **from year to year**?

**Sorted:** task verbs: compare, identify (outlier years) · delivery verbs: none · data: `good_days` per month **per year** · targets: the spread of each month across the four years

- T3: **compare** the per-year `good_days` within each month and **identify** the months with a wide spread. Analyze: discover (verify reliability). Search: lookup. Query: compare + identify (outliers).

**Testable as:** which months hold roughly the same good-day count every year (May–Aug) versus which swing (Sep, Oct).

**Real-need check:** unchanged.

**Missing data:** `good_days` per month per year (derived for Q1, kept per year here).

### Q4: Once it has rained a couple of days, how likely is the next day still wet?

**Real need:** make the Saturday-morning call to postpone to Sunday or write the ride off.

**Marked:** how _likely_ is the _next day_ still **wet**, given it has rained a couple of days?

**Sorted:** task verbs: identify (the chance) · delivery verbs: none · data: spell `length` → continuation rate · targets: the continuation probability by day-in-spell

- T4: **identify** the **dependency** of "next day wet" on how many days it has already rained (continuation rate = spells reaching day k+1 ÷ spells reaching day k). Analyze: discover. Search: lookup. Query: identify.

**Testable as:** the probability the rain continues after day 1, 2, 3 … of a spell.

**Real-need check:** unchanged. A derived rate; small samples beyond day 5.

**Missing data:** continuation rate, derived from the spell `length` distribution.

### Q5: Which months most need an indoor backup planned in advance?

**Real need:** book the hall or a trainer session before the wet months, not after.

**Marked:** which _months_ most **need** an _indoor backup_?

**Sorted:** task verbs: compare · delivery verbs: none · data: wet days per month · targets: the months with the most wet days

- T5: **compare** the count of `wet_days` across `months` and identify the wettest. Analyze: discover. Search: lookup. Query: compare.

**Testable as:** the ranked list of months by average wet days.

**Real-need check:** unchanged. Q5 is the mirror of Q1 (wet instead of good); the same per-month view serves both, which is why it is secondary.

**Missing data:** none beyond `outcome`.

## 2. Summary

| Domain question | Real need | Abstract task (action + target + data) | Attributes used | Derived or missing |
|---|---|---|---|---|
| Q1 | Pick the season | T1: compare distribution of `good_days` across months | `outcome`, `month` | derived `outcome`, `good_days`/month |
| Q2 | Postpone vs cancel | T2: summarize distribution of spell `length` | `precipitation`, `date` | derived spell `length` |
| Q3 | Trust the average | T3: compare + identify per-year `good_days` spread per month | `outcome`, `month`, `year` | `good_days`/month/year |
| Q4 | Morning call | T4: identify dependency of next-day-wet on day-in-spell | spell `length` | derived continuation rate |
| Q5 | Plan fallbacks | T5: compare `wet_days` across months | `outcome`, `month` | none extra |

## 3. Ranking

| Rank | Task | Primary? | Why |
|---|---|---|---|
| 1 | T1 | yes | The season choice is the whole point of the calendar; every other decision sits inside it. Compare + distribution. |
| 2 | T2 | yes | The rained-off ride is the recurring pain that started the project; differs from T1 in action (summarize) and target (spell length, not month counts). |
| 3 | T3 | no | Reliability refines T1 rather than standing alone; answered by a per-year view beside Q1. |
| 4 | T4 | no | A same-day operational call, narrower than T2; answered by a "tomorrow" view beside Q2. |
| 5 | T5 | no | Mirror of T1 on the same per-month view; no new encoding. |

**Primary tasks: T1 and T2.** They differ in action (compare vs summarize) and target (per-month good-day distribution vs wet-spell-length distribution), so the encodings are judged against two genuinely different reads.

## 4. Consistency check

- [x] Every attribute in a primary task appears on the data card (raw or derived).
- [x] Every derived attribute is needed by at least one task (`outcome` → T1/T5, spell `length` → T2/T4, `good_days`/year → T3, continuation rate → T4).
- [x] Every kept attribute is used (`date`→keys & spells, `month`→T1/T3/T5, `year`→T3, `precipitation`→T2, `temp_max`→`outcome`).
- [x] Every data issue affecting a primary task has a handling (I6: `weather` dropped, wet/dry from `precipitation`).
- [x] No task contains an output verb or a chart type.
- [x] Each primary task can be answered with the data. Partly: T4 only approximately past day 5 (small samples), but T4 is secondary.
- [x] The visualized dataset type (table) fits the primary tasks (per-month and per-spell reads are table operations).

## 5. Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | primaries | Ranking months or the postpone call — which is the main job? | Both: T1 picks the season, T2 handles the rain. | Two primary tasks, one prototype each. |
| D2 | Q5 | Is "which months need a backup" a new task? | No, it is T1 read for wet days. | Kept secondary; no separate prototype. |

## 6. Open questions

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | T4 | Is the continuation rate trustworthy past day 3? | Use to day 5, flag small samples after. | the data (more years) |

## 7. Changes

| Date | What changed | Why (evidence) |
|---|---|---|
| 2026-12-17 | Regenerated from zero; same tasks and primaries as the prior run, re-derived from the data. | user asked to rerun the whole workflow with the new skills |
