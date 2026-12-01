# Task abstraction: planning the 2027 ride calendar for Seattle Weekend Riders

| | |
|---|---|
| **Date** | 2026-11-18 |
| **Status** | primaries confirmed by user |

## 1. Tasks per question

### Q1: Which months give the most good riding days?

**Real need:** put the long rides into the reliable months.

**Abstract task(s):**
- T1: compare + distribution of `good_days` per month (average over 2012–2015) across the 12 months. Analyze: discover (verify). Search: browse. Query: compare.
- T2: identify + features: why a month falls short, by share of `outcome` (Wet, Too cold, Too hot) per month. Analyze: discover (generate). Search: explore. Query: identify.

**Testable as:** the 3–4 months with the most good days, and for a weak month the main reason it fails.

**Real-need check:** changed: ~~summarize good days per month~~ → compare months and see how reliable each is, because the organizer picks a season, not a single number.

**Missing data:** `outcome` derived from `precipitation` and `temp_max` (Good = 0 mm and 15–30 °C); `good_days` = count of Good per month and year.

### Q2: When rain cancels a ride, how long does the wet spell last?

**Real need:** decide whether to postpone by a few days or cancel.

**Abstract task(s):**
- T3: summarize + distribution of spell `length` over all 204 wet spells. Analyze: discover (verify). Search: browse. Query: summarize.

**Testable as:** the share of spells that last 3 days or less.

**Real-need check:** unchanged.

**Missing data:** spell `length` derived from runs of `precipitation > 0`.

## 2. Summary

| Domain question | Real need | Abstract task | Attributes used | Derived or missing |
|---|---|---|---|---|
| Q1 | reliable months for long rides | T1, T2 | `date` (month, year), `outcome` | derived `outcome`, `good_days` |
| Q2 | postpone or cancel | T3 | spell `length` | derived spell `length` |

## 3. Ranking

| Rank | Task | Primary? | Why |
|---|---|---|---|
| 1 | T1 | yes | the calendar decision rests on it |
| 2 | T3 | yes | different action (summarize) and target (distribution of spell lengths) |
| 3 | T2 | no | explains T1; secondary |

## 4. Consistency check

- [x] Every attribute in a primary task appears on the data card, as raw or derived attribute.
- [x] Every derived attribute is needed by at least one task.
- [x] Every attribute kept on the card is used by at least one task, or the card says why it is kept.
- [x] Every data issue that affects a primary task has a stated handling.
- [x] No task contains an output verb or a chart type.
- [x] Each primary task can be answered with the data. Partly answerable: none
- [x] The visualized dataset type fits the primary tasks.

## 5. Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | T1 | Average or single years? | Average over 2012–2015, years only for reliability | `good_days` per month is a mean with a spread |

## 6. Open questions

none

## 7. Changes

| Date | What changed | Why (evidence) |
|---|---|---|
| 2026-11-18 | first version | — |
