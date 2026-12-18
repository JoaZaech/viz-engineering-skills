# Domain situation: Weekend rides in Seattle

| | |
|---|---|
| **Status** | draft: 15 open questions, see docs/questions-for-user.md |

Project root: `examples/seattle-rides/`. Written in an unattended run: nobody was available to answer, so everything beyond the user's one sentence (D1–D4) is an **assumed** O row, each with the best guess this doc uses.

## 1. Overview

| | |
|---|---|
| **Problem** | A volunteer plans a cycling club's weekend rides and has no evidence for two decisions: which months to put rides in the calendar (which months give the most good riding days), and what to promise members when rain cancels a ride (how long the wet weather typically lasts, so whether to move the ride to the next day, the next weekend, or drop it). Today the answer is memory and gut feeling. Why now and what changes if solved are **assumed** (O4): the planner is about to set the season calendar and a rain-out rule. |
| **Data** | `data.csv`: NOAA daily weather for Seattle, 2012-01-01 to 2015-12-31. One row per day, 1,461 rows, no gaps in the dates, no empty cells. Columns: `date`, `precipitation`, `temp_max`, `temp_min`, `wind`, `weather`. What it means to the planner: it is history, so it tells what a month or a rainy spell is *usually* like, not what tomorrow will be (O11). First look, read from the file: `precipitation` is 0.0 on 838 days, between 0 and 1 on 117 days, 1 or more on 506 days, max 55.9; `temp_max` runs −1.6 to 35.6 and `temp_min` from −7.1 to 18.3 (so degrees Celsius, O10); `wind` 0.4 to 9.5; `weather` is one of sun (640), rain (641), fog (101), drizzle (53), snow (26). The label and the amount disagree in places: 44 days labelled `rain` have 0.0 precipitation, and all 53 `drizzle` days have 0.0 (O6). 417 of the days are Saturdays or Sundays. Nothing in the file says when a ride was actually held or cancelled (O13). Types and quality are `viz-data-abstract`'s job. |
| **Resources** | None known (**assumed**, O13): no club ride log, no cancellation records, no forecast feed. The planner is the only person who can say what "good" and "cancelled" mean to the club. |

**Domain definitions** (all **assumed**, O5–O9)
- **Weekend ride day:** a Saturday or a Sunday; rides happen in the morning/daytime and a day is judged as a whole (the data has no hours).
- **Good riding day:** a day with precipitation under 1 mm, a high (`temp_max`) of at least 10 °C and wind under 6 (m/s). Under these, a club ride is pleasant to hold. Drizzle with 0.0 mm counts as dry.
- **Rained out:** a day with precipitation of 1 mm or more. This is the day a ride is cancelled. The `weather` label is not used for this: the planner goes by the rain amount, not the label (O6).
- **Wet spell:** a run of consecutive rained-out days; its **length** is the number of days in the run. "How long does it last" means this length for the spell the cancelled day belongs to.
- **Month:** calendar month, pooled over the four years (the years are repeats of the same month, not separate months).
- **Bad weekend / lost weekend:** a weekend where neither Saturday nor Sunday is a good riding day (used by Q5, Q6).

## 2. Target users

| # | Who | Role | Knowledge | Context of use |
|---|---|---|---|---|
| S1 | The weekend-ride coordinator of a Seattle cycling club (volunteer, unpaid, in the role for a few seasons) | Primary user; makes the calendar and the rain-out rule | Knows riding, the club's routes and the Seattle climate by feel ("winters are grey, July is great"); reads simple bar and line charts and a calendar; does not read box plots or statistics (O14). Terms: "ride", "rained out", "make-up ride", "season". | At a laptop at home, alone, in a planning session before the season (once or twice a year), and after a ride gets cancelled when the rule has to be applied or explained (O4) |
| S2 | A regular club member who rides most weekends (audience of the coordinator's decisions) | Supporting: reads the calendar and the rain-out rule | Knows the club's schedule and the weather where they ride; no chart reading beyond a simple calendar | On their phone, in the club's group chat or newsletter, when a ride is announced or cancelled |

**Personas** (both **assumed**, O1, O3)

| # | Name, role | Day-to-day work | Moment of use | Goal and decision | Today without it | Source |
|---|---|---|---|---|---|---|
| S1 | Dana, 46, a hospital nurse who volunteers as the ride coordinator of a ~60-member club | Day job on shifts; evenings she picks routes, posts the weekend ride in the club's group chat and a shared calendar, and answers "is the ride still on?" | A Sunday evening in February at the kitchen table with a laptop, 20–30 minutes, filling in next season's calendar; and the evening after a Saturday ride was cancelled, deciding whether to offer Sunday or next weekend | Decide which months get weekend rides (and how many), and write a rain-out rule: "if Saturday is cancelled, we ride Sunday / we reschedule to X" | Goes by memory of past seasons and asks other members; has been surprised by a run of wet weekends in autumn and by wasted make-up dates | assumed |
| S2 | Sam, 34, software tester, rides with the club most Saturdays | Commutes by bike, joins club rides to stay fit, reads the group chat for the plan | On the phone on Friday evening or Saturday morning, checking whether the ride is on and whether there is a fallback | Decide whether to keep the weekend free for the make-up date | Asks in the chat and waits for the coordinator's answer | assumed |

## 3. Tasks

| # | Stakeholder | Task |
|---|---|---|
| T1 | S1 | Choose which months to offer weekend rides in and how many per month, by comparing how many good riding days each month usually has |
| T2 | S1 | Decide how much to trust that month ranking (is it the same every year, or did one odd year decide it) before committing the calendar |
| T3 | S1 | Write a rain-out rule: after a ride is cancelled by rain, how long to expect the wet weather to last and what to offer instead (next day, next weekend, none) |
| T4 | S1 | Budget make-up dates: expect how many weekends per month are lost entirely |
| T5 | S2 | Understand, from the coordinator's rule, what to expect when a ride is cancelled (no direct use of the data; served through S1's published rule) |

## 4. Questions to answer

In the planner's words, in story order.

| # | Question | Real need | Source | Data |
|---|---|---|---|---|
| Q1 | Which months give the most good riding days? | Pick the months for the season calendar and how many weekend rides each gets; drop or thin out the worst months. | The user (D2) | **Available.** `date` (month, weekday) with `precipitation`, `temp_max`, `wind` applied to the good-day definition (O5, O8). |
| Q2 | Is that the same every year, or did one odd year decide it? | Know how far to trust the month ranking before committing the club to a calendar; decide whether to keep a "maybe" month. | assumed | **Partial.** Only four years (2012–2015), so each month has four samples; enough to see a year that broke the pattern, not enough for a firm trend (O11). |
| Q3 | When rain cancels a ride, how long does it last? | Choose between "ride tomorrow", "ride next weekend" and "no make-up" in the rain-out rule, and tell members how long to hold a free date. | The user (D3) | **Available.** Consecutive-day runs of `precipitation` ≥ 1 mm over all days (spells run through weekdays) (O7). |
| Q4 | Does the wet spell last longer in some months? | Make the rain-out rule month-specific (a winter rain-out usually means weeks, a summer one a day or two) instead of one rule for the year. | assumed | **Available**, with few spells per month in summer (O11). |
| Q5 | If Saturday is rained out, how often is Sunday good? | Decide whether "we ride Sunday instead" is a promise worth making, per month. | assumed | **Available.** Weekend pairs derived from `date` (Saturday and the following Sunday). |
| Q6 | How many weekends in a month are lost completely? | Budget make-up dates and decide how many extra rides to schedule in the months that lose the most weekends. | assumed | **Available.** Same pairs as Q5, counted per month and year. |

**Story:** Dana first wants to know which months are worth riding in (Q1) and whether she can count on that (Q2). Once the calendar is fixed, rides still get cancelled, so she asks how long the rain lasts (Q3) and whether that depends on the month (Q4), and turns the answer into a fallback: is the Sunday good when Saturday is not (Q5), and how many weekends does a month lose altogether (Q6).

Questions with missing data: **none**. Q2 and Q4 are partial in strength (four years, few summer spells), not in kind. What the data cannot answer at all: whether a ride really was held or cancelled (no ride log, O13) and what the weather will be (no forecast, O11).

## 5. Decisions

Only what the user said in the one-sentence brief and what the run was handed.

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | S1 | Who is this for? | "A volunteer who plans a cycling club's weekend rides" | The primary user is the club's weekend-ride planner, a volunteer, not a professional analyst; the unit of planning is the weekend ride. |
| D2 | Q1 | What does the planner want to know? | "which months give the most good riding days" | Q1; "good riding day" must be defined (O5). |
| D3 | Q3 | What does the planner want to know? | "when rain cancels a ride, how long does it last?" | Q3; "cancelled" and "how long" must be defined (O6, O7). |
| D4 | data | What data exists? | `data.csv`: NOAA daily weather for Seattle 2012–2015 with `date`, `precipitation`, `temp_max`, `temp_min`, `wind`, `weather` | The only data; no ride log, no forecast (O13). |

**Deferred to later blocks:** none raised by the user. (Chart types, layout, interaction, format and hosting were not discussed; the attribute types, keys and the abstract form of Q1–Q6 go to `viz-data-abstract` and `viz-task-abstract`.)

## 6. Open questions

Everything below is an **assumed** guess used until the planner answers; each is also in `docs/questions-for-user.md`.

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | S1 | Who is the planner, concretely? | Dana, 46, a nurse and volunteer coordinator of a ~60-member club; plans at a laptop at home | user |
| O2 | S1 | Is the primary user the coordinator who decides, rather than the board or the members? | Yes, the coordinator; members (S2) only read the result | user |
| O3 | S2 | Who is the audience, and how do they see the result? | Sam, a regular member, reads the rain-out rule on a phone in the group chat | user |
| O4 | T1, T3 | When does the planner face this, and what changes if solved? | Once or twice a year when setting the season calendar, and after a cancellation; solved means a calendar with evidence behind it and one agreed rain-out rule instead of ad-hoc answers | user |
| O5 | Q1 | What is a "good riding day"? | Precipitation under 1 mm, high of at least 10 °C and wind under 6 m/s; drizzle at 0.0 mm counts as dry | user |
| O6 | Q3 | What counts as rain cancelling a ride, and do you go by the label or the amount? | A day with 1 mm or more of precipitation; the `weather` label is not trusted for this (44 `rain` days show 0.0 mm, all `drizzle` days show 0.0 mm) | user |
| O7 | Q3 | What does "how long does it last" mean? | The number of consecutive rained-out days in the spell that includes the cancelled day, counted over all seven weekdays | user |
| O8 | Q1, Q5 | Do the month figures count weekend days only, or every day? | Weekend days (Saturday and Sunday) are what matters for rides; all days are used for spells (Q3, Q4) because rain does not stop at the weekend | user |
| O9 | Q1, Q3 | Is a day judged whole, or does the time of day matter? | Whole day: a ride is a morning/daytime outing and the data has no hours | user |
| O10 | data | What are the units and where is the station? | Celsius, millimetres of precipitation, wind in m/s (not stated in the file), one Seattle station (presumably Sea-Tac) standing for the club's whole riding area | data owner / user |
| O11 | Q2, Q4 | Is four years of history enough, and is the aim an expectation rather than a forecast? | Yes, history gives what a month is usually like; it does not predict a given weekend; four years is enough to spot an odd year but not to quote exact odds | user |
| O12 | Q2, Q4, Q5, Q6 | Are these the questions you would also ask? | Yes; they follow from D2 and D3 and are labelled assumed because the user stated only Q1 and Q3 | user |
| O13 | resources | Is there a club ride log, a record of past cancellations or a forecast the planner already uses? | No; the planner relies on memory and weather apps | user |
| O14 | S1 | What charts does the planner read comfortably? | Bar and line charts and a calendar; no box plots, no statistics vocabulary | user |
| O15 | T1 | Does the club ride all year, or only part of it? | All year, so winter months are in scope too and may well come out as "few good days" | user |
