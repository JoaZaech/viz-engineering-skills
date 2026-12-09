# Domain situation: planning the 2027 ride calendar for Seattle Weekend Riders

| | |
|---|---|
| **Date** | 2026-12-09 |
| **Status** | confirmed by user |
| **Note** | Example scenario for the viz-engineering-skills README. The club and its organizer are made up; the data is real. |

## 1. Overview

| | |
|---|---|
| **Problem** | A volunteer plans the weekend group rides of a small Seattle cycling club. Every year rides are cancelled for rain at short notice, and members ask whether the calendar could avoid that. Before fixing the 2027 dates, the organizer wants to know which months are reliably rideable and what to expect when it does rain. |
| **Data** | `data.csv`: daily weather for Seattle, 2012-01-01 to 2015-12-31 (1,461 days), from NOAA as shipped in [vega-datasets](https://github.com/vega/vega-datasets): precipitation (mm), daily high and low (°C), wind (m/s) and a weather label. No hourly detail, so a day with any rain counts as wet even if the morning was dry. |
| **Resources** | The club's past ride log (not used here); members' preferences collected at the annual meeting. |

**Domain definitions**
- **Good riding day:** no rain at all (0 mm) and a daily high between 15 °C and 30 °C, the range the club's members said they ride in.
- **Wet day:** any precipitation above 0 mm.
- **Wet spell:** a run of consecutive wet days; it ends on the first dry day.
- **Reliable month:** a month whose good-day count varies little across the four years, so the four-year average is safe to plan on.

## 2. Target users

One primary user group; no separate audience or data owner — the organizer is all three.

| # | Who | Role | Knowledge | Context of use |
|---|---|---|---|---|
| S1 | Ride organizer of Seattle Weekend Riders | user, decides the calendar | Rides weekly, knows the local weather by feel, no statistics background. | Plans once a year at a laptop; shares one chart with ~40 members in the club newsletter. |

**Personas**

| # | Name, role | Day-to-day work | Moment of use | Goal and decision | Today without it | Source |
|---|---|---|---|---|---|---|
| S1 | Dana, the volunteer who has run the club's ride calendar for three years; rides most weekends, works a day job | Collects members' preferences at the November annual meeting, then blocks out next year's long rides and social rides in a shared calendar, and writes the season preview for the newsletter | One evening in December at the kitchen laptop, an hour or two, alone, with last year's log open in another tab | Decide which months hold the long rides, and whether to pencil in indoor fallbacks — then publish the calendar and a chart members trust | Goes by memory and the last ride that got rained off; over-weights recent bad luck, so the calendar repeats the same wet weekends | assumed |

## 3. Tasks

| # | Stakeholder | Task |
|---|---|---|
| T1 | S1 | Choose which months carry the long rides, by how many good riding days they give. |
| T2 | S1 | Judge how much to trust a month, by how steady it is across years. |
| T3 | S1 | Decide, when a ride is rained off, whether to postpone a few days or cancel and plan indoors. |

## 4. Questions to answer

At least 5, in the organizer's words, in story order: the answer to one leads to the next.

| # | Question | Real need | Source | Data |
|---|---|---|---|---|
| Q1 | Which months give the most good riding days? | Put the long rides into the reliable months. | stakeholder | `precipitation`, `temp_max`, `date`: available |
| Q2 | When rain cancels a ride, how long does the wet spell last? | Decide whether to postpone by a few days or cancel, and when to plan indoor alternatives. | stakeholder | `precipitation`, `date` → wet spells: available |
| Q3 | How reliable is each month from year to year — can I trust the four-year average? | Know which months are safe to commit a long ride to, versus ones that just had a lucky year. | stakeholder | good days per month **per year**: available |
| Q4 | Once it has already rained a couple of days, how likely is the next day still wet? | Make the Saturday-morning call to postpone to Sunday or write the ride off. | assumed | wet spells → continuation rate: available |
| Q5 | Which months most need an indoor backup planned in advance? | Book the hall or set a turbo-trainer session before the wet months, not after. | stakeholder | wet days per month: available |

**Story:** pick the core season (Q1), learn what to expect when it rains in that season (Q2), check how far the average can be trusted (Q3), handle the day-to-day postpone call (Q4), and plan fallbacks for the months that need them (Q5).

## 5. Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | tone | How will members see this? | In the club newsletter; practical and plain, no jargon. | Headlines say what a rider can expect; one chart has to stand alone. |
| D2 | averaging | Compare months on one year or all four? | Average over 2012–2015; show single years only to judge reliability. | Q1 uses good days ÷ 4; Q3 keeps the years apart. |
| D3 | Q1 definition | What counts as a good riding day? | No rain at all and a high of 15–30 °C. | Fixes the `outcome` rule for every chart. |

**Deferred to later blocks:** which charts to use, colours, whether the newsletter chart is static or interactive — all to `viz-encoding` and `viz-integrate`.

## 6. Open questions

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | Q1 | Should a day with a trace of rain (< 1 mm) still count as rideable? | No: any rain makes the day wet. | the members |
| O2 | good day | Is the 15–30 °C range right, or do members ride warmer? | 15–30 °C, as stated at the meeting. | the members |

## 7. Changes

The domain situation is a working document: when a later block shows a question or user was wrong, keep the first version and log the change.

| Date | What changed | Why (evidence) |
|---|---|---|
| 2026-12-09 | First version. | — |
