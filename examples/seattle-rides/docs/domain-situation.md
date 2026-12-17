# Domain situation: Seattle Weekend Riders ride calendar

| | |
|---|---|
| **Date** | 2026-12-17 |
| **Status** | confirmed by user (scenario fixed for this example; an autonomous rerun against the current skills, so interview answers are carried from the example premise and marked accordingly) |

## 1. Overview

| | |
|---|---|
| **Problem** | A volunteer who organizes a cycling club's weekend rides sets next year's calendar once, in December, by memory of recent years. Long rides land in months that turn out wet, and when rain cancels a ride on the day there is no plan for how long to wait. They want to put the long rides in the reliably good months and know what to do when it rains. |
| **Data** | `data.csv` — NOAA daily weather for Seattle, 2012–2015 (1,461 days). Columns: `date`, `precipitation` (mm), `temp_max` (°C), `temp_min` (°C), `wind`, `weather` (a text label: drizzle/rain/sun/snow/fog). The organizer goes by "did it rain and was it mild", not by the `weather` label, which they don't fully trust. Four years only; treated as a typical recent stretch with no climate trend. |
| **Resources** | The club's shared calendar the organizer already publishes to; ~40 members who read one chart. No analyst, no BI tool. |

**Domain definitions**
- **Good riding day:** a day dry enough and mild enough to ride — no rain, not too cold, not too hot. (Pinned to the attributes in block 2; see data abstraction.)
- **Wet spell:** a run of consecutive days with rain, the thing that decides postpone-vs-cancel.
- **The season:** the stretch of months reliable enough to schedule long rides in.

## 2. Target users

| # | Who | Role | Knowledge | Context of use |
|---|---|---|---|---|
| S1 | A volunteer ride organizer for a local cycling club | primary user | Rides most weekends; reads a simple chart; no statistics background; plans the year once and shares one view with members | One December evening at a laptop, alone, blocking out next year's weekend rides |

**Personas**

| # | Name, role | Day-to-day work | Moment of use | Goal and decision | Today without it | Source |
|---|---|---|---|---|---|---|
| S1 | Dana, volunteer organizer of a ~40-member weekend cycling club | Picks routes, posts the weekend plan, moves rides when the weather turns | This December evening, laptop at the kitchen table, ~30 minutes, setting the 2027 calendar | Put the long rides in the dependable months and pencil indoor fallbacks on the risky weekends; then publish the calendar | Goes by gut memory of recent years; long rides sometimes land in wet months and get rained off with no backup | assumed (stands for the example's organizer) |

## 3. Tasks

| # | Stakeholder | Task |
|---|---|---|
| T1 | S1 | Choose which months to schedule the long weekend rides in. |
| T2 | S1 | Decide, when a ride is rained off, whether to postpone a day or two or cancel and plan indoors. |
| T3 | S1 | Pencil indoor fallbacks on the weekends most likely to be wet. |

## 4. Questions to answer

| # | Question | Real need | Source | Data |
|---|---|---|---|---|
| Q1 | Which months give the most good riding days? | Put the long rides into the reliable months. | stakeholder (the organizer's main question) | available (derive `good_days`/month from `precipitation`, `temp_max`) |
| Q2 | When rain cancels a ride, how long does the wet spell usually last? | Decide whether to postpone a few days or cancel and go indoors. | stakeholder | available (derive wet spells from `precipitation`) |
| Q3 | How reliable is each month from year to year — can I trust the four-year average? | Commit a long ride only to months that are steady, not ones that had one lucky year. | assumed (follows from Q1) | available (good days per month per year) |
| Q4 | Once it has already rained a couple of days, how likely is the next day still wet? | Make the Saturday-morning postpone-to-Sunday-or-cancel call. | assumed (follows from Q2) | partial (continuation rate; small samples past ~day 5) |
| Q5 | Which months most need an indoor backup booked in advance? | Book the hall or a trainer before the wet months, not after. | stakeholder | available (wet days per month) |

**Story:** Dana first picks the season (Q1) and checks it is steady enough to trust (Q3); then plans for rain — how long it usually lasts (Q2) and whether to wait it out on the day (Q4); and finally books fallbacks for the months that need them (Q5). Pick the season → trust it → handle the rain → plan the backups.

## 5. Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | S1 | One primary user, or several stakeholders? | One: the organizer. Members only read the published result. | A single coherent view, not one chart per audience. |
| D2 | data | Go by the `weather` label or by rain amount and temperature? | By `precipitation` and `temp_max`; `weather` is not trusted. | "Good day" is derived from the numbers, not the label. |
| D3 | Q1/Q3 | Is "which months" enough, or does steadiness matter too? | Steadiness matters — a month that was good once isn't committable. | Q3 rides alongside Q1. |
| D4 | data | Is four years (2012–2015) enough, and is there a trend? | Treat it as a typical recent stretch, no trend. | Average over the four years; flag thin samples where they occur. |

**Deferred to later blocks:** chart types, colours, the published format, interaction and the app itself — all later blocks.

## 6. Open questions

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | Good day | Where exactly are the cold/hot cut-offs, and does wind matter? | Mild = `temp_max` 15–30 °C, dry = no rain; wind ignored. Settled in block 2. | user |
| O2 | Q4 | Is the continuation rate trustworthy enough to act on past day 3? | Use it to ~day 5, flag small samples after. | the data (more years would help) |

## 7. Changes

| Date | What changed | Why (evidence) |
|---|---|---|
| 2026-12-17 | Regenerated from zero (full-pipeline rerun on the current skills). Same scenario and conclusions as the prior run; rewritten fresh against `data.csv`. | user asked to rerun the whole workflow with the new skills |
