# Domain situation: Wildlife strikes at 50 airports

| | |
|---|---|
| **Status** | draft: 17 assumptions, the O rows below |

## 1. Overview

| | |
|---|---|
| **Problem** | The coordinator of wildlife hazard management for these airports has to decide which animals to target and when and where to patrol. Many strikes do no damage, so the number of strikes alone does not say what to target: 1,061 of the 10,000 reported strikes (10.6%) record damage. |
| **Data** | `prototypes/data/birdstrikes.csv`: 10,000 rows, one per reported wildlife strike on an aircraft, at 50 airports, dated 1990-01-08 to 2002-07-25. Fields, codes and gaps are below. |
| **Resources** | None given by the user beyond the data file. |

**Domain definitions**
- **Strike:** one row of the file, a reported collision between an aircraft and wildlife (birds, bats, deer, coyotes).
- **Damaging strike:** a strike whose damage field holds anything other than `None` (O4). This is what "actually cause damage" means here.
- **Animal:** the named species where the report has one, otherwise unidentified, described by its size class (O8).
- **Target:** an animal the coordinator aims control measures at.
- **Patrol:** ground crews on and around the airfield who look for wildlife and disperse it (O11).
- **A given airport:** one of the 50 airports in the file, chosen by the coordinator.
- **When in the year:** calendar month, with all years added together (O10).
- **Phase of flight:** what the aircraft was doing at the strike, one of the file's seven values: Parked, Taxi, Take-off run, Climb, Descent, Approach, Landing Roll.

**Fields**

| Field | Meaning, codes, gaps |
|---|---|
| `Airport Name` | 50 airports. Strikes per airport over the whole record: 59 to 908, median 179. Damaging strikes per airport: 5 to 74, median 17. |
| `Flight Date` | Date of the strike. The record ends in July 2002, so August to December are covered by 12 years and January to July by 13. Five airports have strikes in fewer than 13 calendar years. |
| `Phase of flight` | Approach 4,619; Climb 1,956; Take-off run 1,592; Landing Roll 1,405; Descent 399; Taxi 18; Parked 11. |
| `Time of day` | Day 5,624; Night 3,363; Dusk 584; Dawn 429. |
| `Wildlife Species` | 37 values: 33 names (some are groups, such as Blackbirds) and four "Unknown …" values. 8,009 strikes (80%) and 727 of the 1,061 damaging ones (69%) are unidentified. |
| `Wildlife Size` | Small 4,910; Medium 4,346; Large 744. Filled on every row. Damaging: 4.3% of Small, 12% of Medium, 44% of Large. |
| `Effect Amount of damage` | None 8,939; Minor 549; Substantial 311; Medium 186; C 14; B 1. The meaning of C and B is not known (O5). |
| `Cost Repair`, `Cost Other`, `Cost Total $` | US dollars (O7). Total is repair plus other. Above zero on 209 strikes: 154 of the damaging ones and 55 marked `None`. |
| `Aircraft Airline Operator` | 46 operators, including MILITARY, BUSINESS and UNKNOWN. |
| `Aircraft Make Model`, `Origin State` | Aircraft type; US state (or DC) of the airport. Neither is needed by the questions. |
| `Speed IAS in knots` | Aircraft indicated airspeed. Empty on 2,836 rows. Not needed by the questions. |

The file has no count of flights (take-offs and landings), so it cannot give a strike rate per flight (O14). 24 rows are exact copies of another row (O16).

Needed transformations: month from `Flight Date`; a damaging yes/no from the damage field; identified or unidentified from `Wildlife Species`.

## 2. Target users

| # | Who | Role | Knowledge | Context of use |
|---|---|---|---|---|
| S1 | The coordinator of wildlife hazard management for the 50 airports | primary user | Knows the animals, the airports and the phases of flight; reads bar charts, month-by-month charts and tables, no specialist statistical graphics (O2) | Planning what to target and how to patrol, at their laptop (O1) |

**Personas**

| # | Name, role | Day-to-day work | Moment of use | Goal and decision | Today without it | Source |
|---|---|---|---|---|---|---|
| S1 | Sam, wildlife hazard management coordinator for the airports in the file | Reviews strike reports, agrees control measures and patrol plans with the people at each airport | At their desk, on a laptop, before the coming season's patrol plan for one airport; an hour or less, alone; the file is otherwise open in a spreadsheet | Name the animals to target and set the patrol calendar and focus for an airport | Filters and pivots the rows in a spreadsheet, one airport at a time; slow, and frequent harmless strikes hide the rarer damaging ones | assumed (O1) |

## 3. Tasks

| # | Stakeholder | Task |
|---|---|---|
| T1 | S1 | Choose which animals to target with control measures, judged by the damage they do. |
| T2 | S1 | Plan when in the year patrols at a given airport need to be out. |
| T3 | S1 | Plan which phases of flight the patrols at that airport should protect. |

## 4. Questions to answer

| # | Question | Real need | Source | Data |
|---|---|---|---|---|
| Q1 | Which animals actually cause damage, so we know what to target? | Pick a short list of target animals by the damage they do, not by how often they are hit (O6) | stakeholder (S1's request) | partial: species is unidentified on 727 of 1,061 damaging strikes; size class is always there |
| Q2 | At a given airport, when in the year, and in which phase of flight, do strikes happen, so we can plan patrols? | Set the patrol calendar for that airport and decide what the patrols protect (runway, approach, climb-out) | stakeholder (S1's request) | available: `Flight Date`, `Phase of flight`; counts only, no flights to divide by; thin at small airports |
| Q3 | At that airport, which animals are behind the strikes, and in which months? | Send patrols out prepared for the animals expected at that time of year | assumed (O12) | partial: species mostly unidentified, size class complete |
| Q4 | At that airport, at what time of day do strikes happen? | Put patrol shifts at the right hours | assumed (O13) | available: `Time of day`, four values |

**Story:** Q1 says which animals matter across the file; Q2 takes one airport and says in which months and phases of flight it is struck; Q3 links the two by showing which animals are there in those months; Q4 narrows the patrol plan to hours of the day.

**Thin counts for Q2:** splitting the data by airport, month and phase gives 4,200 combinations, of which 2,194 have any strike, and half of those have 3 or fewer.

**Thin counts for Q3:** identified strikes per airport have a median of 30 over the whole record, and identified damaging strikes a median of 5 (6 airports have none). At Barksdale Air Force Base, 385 of 435 strikes are "Unknown bird or bat".

## 5. Decisions

Taken from the user's request, the only input.

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | S1 | Who is this for? | The person who coordinates wildlife hazard management for the airports in the file | One primary user, responsible for all 50 airports |
| D2 | Q1 | What should drive the choice of target animals? | Which animals actually cause damage | Damage, not strike frequency, decides what to target |
| D3 | Q2 | What is the patrol question about? | When in the year and in which phase of flight strikes happen, at a given airport | The coordinator must be able to get the answer for any one airport |
| D4 | T1, T2, T3 | What follows from the answers? | Choosing what to target and planning patrols | Each answer has to lead to one of these two actions |

**Deferred to later blocks:** an interactive app that opens from disk in a browser on the user's laptop (delivery); all chart, layout and interaction choices.

## 6. Assumptions

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | S1 | What is your routine, and when and how do you use this? | The persona Sam: seasonal planning for one airport at a time, at a desk, on a laptop, with a spreadsheet as today's tool | user |
| O2 | S1 | Which charts are you comfortable reading? | Bar charts, month-by-month charts and tables | user |
| O3 | S1 | Does anyone else read this, such as patrol crews or airport managers? | No; you pass on the plan yourself | user |
| O4 | Q1 | What counts as causing damage? | Any damage value other than `None`, all levels counted alike, with the levels kept available | user |
| O5 | data | What do the damage values Medium, C and B mean? | Medium is probably the FAA's "M?" (damaged, level undetermined), so it has no place in the order; C and B are unexplained codes that still mean damage (data-abstraction O1, O2) | data owner |
| O6 | Q1 | Rank animals by number of damaging strikes, by the share of their strikes that damage, or by cost? | Number of damaging strikes first, the share beside it; cost not used to rank | user |
| O7 | data | Are the costs in US dollars, and does zero mean no cost or not reported? | US dollars; zero mostly means not reported, so cost totals understate | data owner |
| O8 | Q1 / Q3 | What should happen to unidentified animals? | Keep them visible, described by size class; do not drop them or spread them over named species | user |
| O9 | Q1 | Is targeting decided for all airports together or per airport? | All 50 together first, with the same answer available for one airport | user |
| O10 | Q2 | Does "when in the year" mean month, and over which years? | Calendar month, all years 1990–2002 added together, allowing for August to December having one year less | user |
| O11 | T3 | What can patrols influence? | Ground crews affect strikes on the runway and low over the airfield (take-off run, landing roll, climb, approach); Descent is mostly beyond their reach. The file has no altitude to check this | user |
| O12 | Q3 | Do you also want to know which animals are at an airport in which months? | Yes | user |
| O13 | Q4 | Does time of day matter for your patrol plan? | Yes; patrols work in shifts | user |
| O14 | data | Do you have traffic figures per airport? | No; counts are compared within an airport, and a higher count at one airport is not read as higher risk | airport operators |
| O15 | data | Is this every strike at these airports? | No: it looks like an extract of voluntary strike reports (such as the FAA National Wildlife Strike Database), so counts are what was reported, not all that happened | data owner |
| O16 | data | Are the 24 identical rows duplicates or separate strikes? | Separate strikes; kept | data owner |
| O17 | data | Should military bases (Barksdale, Charleston) be treated like the civil airports? | Yes, kept in; their reporting may differ | user |

## Related

Downstream (Munzner block 2): [data-abstraction.md](data-abstraction.md), [task-abstraction.md](task-abstraction.md).
