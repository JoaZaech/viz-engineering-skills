# Task abstraction: Wildlife strikes at 50 airports

Terms are defined in the `viz-task-abstract` skill's task-types.md. Questions and real needs come from [domain-situation.md](domain-situation.md); attributes from [data-abstraction.md](data-abstraction.md). "Domain O6" and "data O10" mean that row in the assumptions of the domain doc or the data doc; a bare "O6" is a row in section 6 below. Tasks T1 to T10 below are abstract tasks, numbered on their own: they are not the stakeholder tasks T1 to T3 of the domain doc.

| | |
|---|---|
| **Status** | draft: 12 assumptions, the O rows below |

**Primary tasks:** T2 (Q1), T5 (Q2, months) and T6 (Q2, phases of flight). Q1 and Q2 are the user's own questions. Q3 and Q4 were assumed by the domain doc and own no primary task.

## 1. Tasks per question

### Q1: Which animals actually cause damage, so we know what to target?

**Real need:** pick a short list of target animals by the damage they do, not by how often they are hit.

**Sorted:** task verbs: cause damage (judge), target (rank, shortlist) · delivery verbs (dropped): none · data: `animal`, `damaged`, `damaging_strikes`, `damaging_share`, `strikes`, `damage_level`, `size`, `identified` · targets: the animals with the most damaging strikes (extremes)

**Abstract task(s):**
- T1: derive `damaged`, `identified` and `animal` per strike, then `damaging_strikes`, `strikes` and `damaging_share` per `animal`. Analyze: derive. Search: n.a. (preparation for T2). Query: summarize (all animals).
- T2 (**primary**): discover the extremes of `damaging_strikes` across `animal`, over all airports, with the unidentified part (`identified` = no, by size class) read in the same comparison. Analyze: discover (verify or overturn what the coordinator expects to be the problem animals). Search: explore (neither which animals nor where they sit is known). Query: compare.
- T3 (chained): for each shortlisted animal, identify `damaging_share`, the `strikes` it rests on, its `damage_level` counts and its `size`. Analyze: discover (verify the choice). Search: lookup. Query: identify. The same T2 and T3 at one `airport` are a secondary use (O3).

**Testable as:** the named animals with the most damaging strikes, in order; for each, how many of how many of its strikes did damage; and how many damaging strikes belong to no named animal, by size class.

**Real-need check:** changed: ~~discover the extremes of `damaging_strikes` across named species~~ → across every value of `animal`, unidentified ones included. 727 of the 1,061 damaging strikes are unidentified, so a list of names alone would read as the whole damage picture when it covers 334 of them.

**Missing data:** which species did the 727 unidentified damaging strikes cannot be answered; only their size class is known. The file also has no usable measure of how severe each damage was: the cost fields are dropped (data doc section 5) and `damage_level` is unstated for Medium, C and B (data O1, O2).

### Q2: At a given airport, when in the year, and in which phase of flight, do strikes happen, so we can plan patrols?

**Real need:** set the patrol calendar for that airport and decide what the patrols protect (runway, approach, climb-out).

**Sorted:** task verbs: plan patrols (find the busy months and phases) · delivery verbs (dropped): none · data: `airport`, `month`, `year`, `phase`, `strikes`, `years_covered`, `strikes_per_year`, `phase_share` · targets: the months in which strikes peak (trend over a cyclic attribute), the spread of strikes over phases (distribution)

**Abstract task(s):**
- T4: derive `month` and `year` per strike, then, at one chosen `airport`, `strikes_per_year` $= \mathrm{strikes} / \mathrm{years\_covered}$ per `month` and `phase_share` per `phase`. Analyze: derive. Search: lookup (the airport is known by name). Query: identify.
- T5 (**primary**): discover the seasonal pattern and peaks of `strikes_per_year` over `month` at one `airport`, with the spread of `strikes` between years (`year`). Analyze: discover (generate the patrol calendar). Search: browse (the airport is known, the peak months are not). Query: summarize (all 12 months).
- T6 (**primary**): discover the distribution of `strikes` and `phase_share` over `phase` at one `airport`. Analyze: discover (generate the patrol focus). Search: browse. Query: compare (phases against each other).
- T7 (chained, secondary): compare the distribution over `phase` between months or seasons at that `airport`, to see whether one patrol focus holds all year. Analyze: discover (verify). Search: browse. Query: compare.

**Testable as:** for a named airport, the months with the most strikes in an average year and whether single years agree; the one or two phases with most strikes, as a count and a share of the airport's strikes. For T7, the months in which the leading phase differs from the whole year's.

**Real-need check:** changed, twice.
- ~~One task: discover the distribution of `strikes` over `month` × `phase` at one airport~~ → T5 and T6, with T7 chained. The calendar and the focus are two decisions, and the joint counts are thin: 2,194 of the 4,200 airport × month × phase combinations have a strike, and 1,305 of those have 3 or fewer (O8).
- ~~`strikes` per `month`~~ → `strikes_per_year` per `month`. August to December are on record one year less than January to July (12 against 13; Denver starts in March 1995), so raw counts would understate the autumn.

**Missing data:** no flight counts, so risk per flight cannot be answered: a busy month may be a month with more flights. `phase` carries no altitude, so what ground crews can reach is not in the data (domain O11). The peak month is unsteady at many airports: 1990–95 and 1996–2002 peak in the same month or a neighbouring one at 27 of 50, and three or more months apart at 16.

### Q3: At that airport, which animals are behind the strikes, and in which months?

**Real need:** send patrols out prepared for the animals expected at that time of year. The question is assumed (domain O12), not the user's.

**Sorted:** task verbs: are behind, prepare for (find, look up) · delivery verbs (dropped): none · data: `airport`, `animal`, `month`, `strikes`, `strikes_per_year`, `identified`, `size` · targets: the animals present in each month (distribution)

**Abstract task(s):**
- T8: discover the distribution of `strikes` (with `strikes_per_year`) over `animal` and `month` at one `airport`. Analyze: discover (generate). Search: browse. Query: identify (the animals of one month).

**Testable as:** for a named airport and month, the animals most often struck, and how many strikes there have no named animal.

**Real-need check:** unchanged.

**Missing data:** most strikes are unidentified (8,009 of 10,000), and strikes show which animals were hit, not which are present on the airfield.

### Q4: At that airport, at what time of day do strikes happen?

**Real need:** put patrol shifts at the right hours. The question is assumed (domain O13), not the user's.

**Sorted:** task verbs: put shifts (find the busy times) · delivery verbs (dropped): none · data: `airport`, `time_of_day`, `strikes`, `phase_share` (the same share taken over `time_of_day`) · targets: distribution over time of day

**Abstract task(s):**
- T9: discover the distribution of `strikes` and their share over `time_of_day` at one `airport`. Analyze: discover (generate). Search: browse. Query: compare.

**Testable as:** for a named airport, the share of strikes at dawn, by day, at dusk and by night.

**Real-need check:** unchanged.

**Missing data:** no clock time, so shift hours cannot be read; dawn and dusk are short, so raw counts understate how busy those hours are (data O10).

### Context: the persona agrees patrol plans with the people at each airport

The domain doc's persona (assumed, domain O1) reviews control measures and patrol plans with airport staff. No question asks for this (O12).

**Abstract task(s):**
- T10: record the shortlist from T2 and the calendar and focus from T5 and T6 for one `airport`. Analyze: record. Search: lookup. Query: identify.

**Testable as:** the coordinator can take away which airport, which animals, which months and which phases they settled on.

**Missing data:** none.

## 2. Summary

| Domain question | Real need | Abstract task (action + target + data) | Attributes used | Derived or missing |
|---|---|---|---|---|
| Q1 | Shortlist target animals by damage | T1 derive · **T2 discover + extremes + `damaging_strikes` by `animal`** · T3 identify + share and level + shortlisted `animal` | `airport`, `species`, `damage`, `size`, `animal`, `damaged`, `identified`, `damage_level`, `strikes`, `damaging_strikes`, `damaging_share` | derived `animal`, `damaged`; missing: species of 727 damaging strikes, usable severity |
| Q2 | Patrol calendar and focus at one airport | T4 derive · **T5 discover + peaks + `strikes_per_year` by `month`** · **T6 discover + distribution + `strikes` by `phase`** · T7 compare + distribution + `phase` across months | `airport`, `date`, `phase`, `month`, `year`, `strikes`, `years_covered`, `strikes_per_year`, `phase_share` | derived `month`, `strikes_per_year`; missing: flights, altitude |
| Q3 | Be prepared for the animals of the season | T8 discover + distribution + `strikes` by `animal` × `month` | `airport`, `species`, `size`, `animal`, `identified`, `month`, `strikes`, `strikes_per_year` | missing: species of most strikes |
| Q4 | Set shift hours | T9 discover + distribution + `strikes` by `time_of_day` | `airport`, `time_of_day`, `strikes`, `phase_share` | missing: clock time |
| Context | Agree the plan with airport staff | T10 record + chosen animals, months, phases | `airport`, `animal`, `month`, `phase` | none |

## 3. Ranking

| Rank | Task | Primary? | Why |
|---|---|---|---|
| 1 | T2 | yes (Q1) | The user's first question; it decides what to target. Extremes over animals |
| 2 | T5 | yes (Q2) | The user's "when in the year"; it sets the patrol calendar, repeated airport by airport. Peaks over months |
| 3 | T6 | yes (Q2) | The user's "in which phase of flight"; it sets what patrols protect. Distribution over phases, a different attribute and target from T5 |
| 4 | T3 | no | Checks the T2 shortlist; read beside it |
| 5 | T7 | no | The request can be answered by T5 and T6; thin counts per month and phase |
| 6 | T8 | no | Its question is assumed; Q1 and Q2 are answered without it |
| 7 | T9 | no | Its question is assumed; Q1 and Q2 are answered without it |
| 8 | T10 | no | No question asks for it |
| — | T1, T4 | no | Preparation: computed for the user, not tasks they judge a view by |

## 4. Consistency check

- [x] Every attribute in a primary task appears on the data card, as raw or derived attribute.
- [x] Every derived attribute is needed by at least one task.
- [x] Every attribute kept on the card is used by at least one task, or the card says why it is kept.
- [x] Every data issue that affects a primary task has a stated handling (see the table below).
- [x] Every compared count or sum has the base the task means, and every aggregate read passed the [aggregate check](../../../../../skills/viz-data-abstract/references/data-types.md#8-from-raw-to-visualized-data). T2 compares raw `damaging_strikes` (the total damage an animal does is the effect asked about), with `damaging_share` in T3. T5 uses `strikes_per_year`. T6 compares raw `strikes` within one airport, with `phase_share`. Spread or bin to show, also named in the task's data: `year` spread for T5; the `strikes` behind `damaging_share` (T3) and behind `phase_share` (T6).
- [x] No task contains an output verb or a chart type.
- [x] Each primary task can be answered with the data, with one exception below.
- [x] The visualized dataset type (multidimensional table of counts) fits the primary tasks; none needs paths or neighbours.

Exception: T2 is partly answerable. It ranks named animals and size classes, but cannot say which species did the 727 unidentified damaging strikes. It stays primary because the user's request asks this question (O2).

| Data issue (data doc section 6) | Primary tasks | Handling |
|---|---|---|
| I1: 24 exact copies of a row | T2, T5, T6 | counted as separate strikes (data O12) |
| I2: Austin-Bergstrom strikes dated before the airport opened to airlines | T5, T6 | flag that airport |
| I3: unidentified animals | T2 | kept in the comparison, by size class |
| I6: "bird or bat" reports are all Medium and 0.6% damaging; reporting changes over the years | T2, T5 | kept as its own `animal`; counts are not read as a wildlife trend |
| I7: Denver's record starts in 1995 | T5 | `years_covered` |
| I8: thin counts | T5, T6 | the counts stay visible beside shares and averages |

## 5. Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | Q1 / T2 | What should drive the choice of target animals? | "Which animals actually cause damage, so we know what to target?" (the request) | T2 reads damaging strikes, not all strikes |
| D2 | Q2 / T5, T6 | What is needed for patrol planning? | "when in the year, and in which phase of flight, do strikes happen at a given airport" (the request) | T5 and T6 work on any one chosen airport |

## 6. Assumptions

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | T2, T5, T6 | Are these the three things the app must do best, in this order: rank damaging animals, find an airport's busy months, find its busy phases? | Yes | user |
| O2 | T2 | Most damaging strikes (727 of 1,061) name no species. Is a ranking of named animals plus unidentified size classes still your first answer? | Yes; it stays primary | user |
| O3 | T2 | Do you choose targets for all airports together or airport by airport? | All 50 together first; one airport is a secondary use, where counts are small (at 28 airports no named animal has 3 or more damaging strikes, at 6 none has any) (domain O9) | user |
| O4 | T2, T3 | Does "actually cause damage" mean how many damaging strikes, or how likely a strike is to damage? | How many, every damage level alike, with the share beside it. By share the order differs: among named animals with 20 or more strikes, White-tailed deer (0.59 of 34) is ahead of Canada goose (0.56 of 190) (domain O4, O6) | user |
| O5 | T5, T6 | Should patrols be planned on all strikes or only the damaging ones? | All strikes, as the request says "strikes"; damaging ones are not split by month, where the median airport and month has 1. The two can differ: the leading phase is the same at 29 of 50 airports, and the peak month at 15 (three or more months apart at 15) | user |
| O6 | T5 | Does "when in the year" mean calendar month, with all years together? | Yes, as strikes in an average year on record (domain O10) | user |
| O7 | T5, T6 | Will the past pattern guide the coming season's patrols? | Yes, with the differences between years kept visible | user |
| O8 | T6, T7 | Is one phase focus for the whole year enough, or do you need the phases for each month? | Months and phases are answered separately; phase by month is secondary. Over all airports Approach leads in every month; at 17 of 50 airports the leading phase is not the same in all four seasons (December to February and so on), often on few strikes | user |
| O9 | T5, T6 | Do you ever compare airports with each other for patrols? | No: one airport at a time, since there are no flight counts | user |
| O10 | Q3 / T8 | Do you also need to know which animals are at an airport in which months? | Useful but secondary | user |
| O11 | Q4 / T9 | Does time of day matter for your patrol plan? | Useful but secondary | user |
| O12 | T10 | Should handing the plan to airport staff be a question of its own? | No: not asked for | user |

## Upstream-fit

| Outer block | Still served? | Evidence |
|---|---|---|
| Domain: the question and its real need | yes (assumed: the domain doc is a draft) | T2 gives the shortlist of Q1; T5 and T6 give the calendar and the focus of Q2 |
| Persona: readable in their moment of use | yes (assumed) | The primary tasks read one ranking and, for one airport, months and phases, as counts, averages per year and shares |
| Data: attribute types, real counts, aggregate integrity | yes (assumed: the data doc is a draft) | All attributes are on the card; bases and thin counts are named per task; the unidentified species is stated as unanswerable |

## Related

From [domain-situation.md](domain-situation.md), [data-abstraction.md](data-abstraction.md). Feeds one [encoding/q<n>.md](encoding/) per question.
