# Domain situation: Seattle weekend rides

| | |
|---|---|
| **Status** | draft: 9 open questions, see docs/questions-for-user.md (run unattended by `viz-auto`; every answer below is a recommended answer, not the user's) |

## 1. Overview

| | |
|---|---|
| **Problem** | A volunteer plans a Seattle cycling club's weekend rides. She has to commit to a calendar months ahead and to decide what happens when rain cancels a ride, but has only gut feeling about which months are reliably rideable and how long a wet spell lasts. |
| **Data** | `examples/seattle-rides/data.csv`: one row per day, 2012-01-01 to 2015-12-31 (1,461 days), NOAA daily weather for Seattle: `precipitation`, `temp_max`, `temp_min`, `wind` and a `weather` label (drizzle / fog / rain / snow / sun). No codebook ships with it. Known gaps: the `weather` label drifts (drizzle 31 → 15 → 0 → 7 days a year, fog 5 → 16 → 28 → 52) and contradicts the measurements (44 "rain" days with 0 mm). Needed before use: a "good riding day" and a "rained-out day" defined from the measurements. |
| **Resources** | none beyond the file (no club ride log, no cancellation history) |

**Domain definitions**
- **Good riding day:** a day with under 1 mm of rain, a high of at least 10 °C and wind of at most 6 m/s. (assumed, O2)
- **Rained-out day:** a day with 1 mm of rain or more; the day a ride gets cancelled. (assumed, O3)
- **Until it stops:** the number of days from a rained-out day until the first day with under 1 mm of rain; 1 means tomorrow is already dry. (assumed, O3)
- **Riding season / off season:** April–October / November–March. (assumed, O1)

## 2. Target users

| # | Who | Role | Knowledge | Context of use |
|---|---|---|---|---|
| S1 | Volunteer ride coordinator of a Seattle recreational cycling club | primary user | Knows the routes and the members; reads bar and line charts and spreadsheets; no statistics training; knows the Seattle weather by feel, not by numbers | Plans the season's calendar with the club committee and answers members' "is it on?" questions |

**Personas**

| # | Name, role | Day-to-day work | Moment of use | Goal and decision | Today without it | Source |
|---|---|---|---|---|---|---|
| S1 | Hannah, volunteer ride coordinator of a 60-member recreational club, 5 years in the role, rides every weekend | Keeps the ride calendar in a shared spreadsheet, recruits ride leaders, answers messages the evening before a ride | Late January at the committee's planning meeting: laptop on a shared screen, about ten minutes on this, with three other volunteers watching | Decides which months get weekend rides and how many, and what the club promises when rain cancels one (a next-day rain date, next weekend, or just cancel) | Goes by memory and a few forecast apps; the committee argues from anecdotes ("last March was awful") | assumed (O1) |

## 3. Tasks

| # | Stakeholder | Task |
|---|---|---|
| T1 | S1 | Choose which months go on the weekend calendar and how many rides each gets |
| T2 | S1 | Decide what the club promises when rain cancels a ride (rain date or not, how long to wait) |
| T3 | S1 | Tell ride leaders and members what to expect and pack in the months that are not reliably good |

## 4. Questions to answer

| # | Question | Real need | Source | Data |
|---|---|---|---|---|
| Q1 | Which months give the most good riding days? | Pick the months for the calendar and how many rides per month | stakeholder scenario in `examples/seattle-rides/README.md` | available: derived from `precipitation`, `temp_max`, `wind` |
| Q2 | Can I count on a month, or does the same month swing from year to year? | Decide whether a shoulder month is worth scheduling or a gamble | assumed | partial: 4 years only (28–31 days per month-year) |
| Q3 | In the months that aren't good, what stops the ride: rain, cold or wind? | Tell members what to pack, and decide whether cold months need a later start rather than a rain date | assumed | available: derived |
| Q4 | When rain cancels a ride, how long until it stops? | Decide whether to offer a next-day rain date, wait a weekend, or just cancel | stakeholder scenario in `examples/seattle-rides/README.md` | available: derived from the daily sequence |
| Q5 | Does that waiting time differ between summer and winter? | Set the rain-date rule per season instead of one rule for the year | assumed | available: derived |

**Story:** pick the months (Q1), trust them or not (Q2), learn what spoils the rest (Q3), then decide what to do when rain does cancel a ride (Q4) and whether that rule changes with the season (Q5).

## 5. Decisions

Answers the user gave or confirmed. None yet: the run was unattended, so every answer is an O row below.

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| — | — | — | — | — |

**Deferred to later blocks:** none raised.

## 6. Open questions

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | S1 | Is the primary user a volunteer coordinator (Hannah, assumed persona), planning at a January committee meeting, reading everyday charts only? Are April–October the "riding season"? | yes; the README scenario names a "volunteer planning a cycling club's weekend rides"; everything else about her is inferred | the club's real coordinator |
| O2 | Q1 | What makes a day good to ride? | under 1 mm rain, high at least 10 °C, wind at most 6 m/s (6 m/s is the 95th percentile of `wind`) | the coordinator / ride leaders |
| O3 | Q4 | What counts as rain that cancels a ride? | 1 mm or more in the day. The answer to Q4 depends on it: the chance tomorrow is dry after a rained-out day is 33 % at 0.1 mm, 39 % at 1 mm, 48 % at 2.5 mm | the coordinator |
| O4 | Q1 | Weekend days only, or all days? | all days: weather has no weekday cycle (good share 55 % on weekends, 54 % on weekdays) and weekends alone leave 32–38 days per month | the coordinator |
| O5 | S1 | Is a calendar-planning meeting the real moment of use, rather than the evening before a ride? | planning meeting; the data is history, not a forecast, so it can't serve a go/no-go call | the coordinator |
| O6 | S1 | Is the committee an audience that needs its own view? | no: the coordinator presents, and one persona keeps the design from splitting | the coordinator |
| O7 | Q2–Q3, Q5 | Are Q2, Q3 and Q5 questions the coordinator asks? | assumed from the scenario; Q1 and Q4 are the README's own | the coordinator |
| O8 | data | Is the `weather` label trusted? | no: it drifts and contradicts `precipitation`; good and rained-out days come from the measurements | the coordinator / NOAA station documentation |
| O9 | data | Which station and units? | Seattle (likely the airport station), precipitation in mm, temperature in °C, wind in m/s; no codebook ships with the file | NOAA / the file's source |
