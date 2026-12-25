# Data abstraction: Wildlife strikes at 50 airports

| | |
|---|---|
| **File(s)** | `prototypes/data/birdstrikes.csv` |
| **Metadata** | [vega-datasets data package](https://github.com/vega/vega-datasets/blob/main/datapackage.md) (field names and types; "Records of reported wildlife strikes received by the U.S. FAA"; no script for this file in the repo's `scripts/`). [FAA National Wildlife Strike Database field list](https://wildlife.faa.gov/assets/fieldlist.pdf) (field meanings and codes of the source database; it does not describe this extract) |
| **Status** | draft: 16 assumptions, the O rows below |

## 1. Dataset

| | |
|---|---|
| **Dataset type(s)** | Possible: table (strikes); multidimensional table (counts by airport, month, phase, animal, time of day); network (airport and animal, weighted by strikes); list (animals ranked by damage). **Visualized: multidimensional table**: all four questions read counts of strikes by group, mostly within one chosen airport |
| **Transformation** | Add the per-row derived attributes, filter to the chosen airport where the question has one, then group and count (section 4) |
| **Availability** | static: one file, strikes dated 1990-01-08 to 2002-07-25 |
| **Size** | 10,000 items × 14 attributes raw; 10,000 items × 7 raw attributes kept (plus derived); 1.22 MB on disk (130 kB gzipped) → the 7 kept attributes are 281 kB as dictionary-coded JSON (47 kB gzipped), 949 kB as JSON arrays, to be embedded in the page because the app opens from disk. Rows are shipped, not aggregates, so any airport can be chosen |

## 2. Items and structure

| File | Item: one row/record is | Count | Key | Uniqueness checked? | Links to |
|---|---|---|---|---|---|
| `birdstrikes.csv` | one strike report: a reported collision between an aircraft and wildlife | 10,000 | row index (implicit) | yes: no attribute set is unique; 24 rows are exact copies of another row on all 14 attributes (see I1) | none |

| | |
|---|---|
| **Unambiguous key?** | no: the file has no report ID, so the row index identifies a row only in this snapshot |
| **Not a key** | (`Airport Name`, `Flight Date`): 736 repeats. (`Airport Name`, `Flight Date`, `Aircraft Make Model`, `Aircraft Airline Operator`, `Phase of flight`, `Wildlife Species`): 77 repeats. All 14 attributes: 24 repeats |
| **Links** | none |
| **Positions** | none: airports have names and a state, no coordinates |
| **Grid** | none |
| **Clusters / sets / lists** | none in the raw data |
| **Hierarchy (tree)** | year → month → date. State → airport (every airport has one state). Animal: identified or not → species or unidentified group. Size class is close to a level above species, but 2 species carry two sizes (I6) |

## 3. Attributes (kept)

Short names are used here and in later blocks.

| Attribute | Attribute type | Ordering direction | Unit | Meaning | Source | Data type | Data model | Confidence |
|---|---|---|---|---|---|---|---|---|
| `airport` (`Airport Name`) | categorical | — | — | Airport of the strike; 50 values, 59 to 908 strikes each | D+M | attribute | string | clear |
| `date` (`Flight Date`) | quantitative | sequential | YYYY-MM-DD | Day of the strike; 3,625 distinct | D+M | attribute | date string | clear |
| `damage` (`Effect Amount of damage`) | categorical | — | — | Damage code as filed: None 8,939, Minor 549, Substantial 311, Medium 186, C 14, B 1. Categorical because three codes have no place in an order; the ordered reading is `damage_level` | D+M | attribute | string | assumed (O1, O2) |
| `phase` (`Phase of flight`) | ordinal | sequential | — | What the aircraft was doing, in flight order: Parked < Taxi < Take-off run < Climb < Descent < Approach < Landing Roll | D | attribute | string | assumed (O8) |
| `size` (`Wildlife Size`) | ordinal | sequential | — | Small < Medium < Large. In the source, the size as the pilot perceived it; the larger one if more than one species was struck | D+M | attribute | string | clear |
| `species` (`Wildlife Species`) | categorical | — | — | Common name, sometimes a group (Blackbirds, Meadowlarks), or one of four "Unknown …" values; 37 values | D+M | attribute | string | clear |
| `time_of_day` (`Time of day`) | ordinal | cyclic | — | Light conditions: Dawn → Day → Dusk → Night → Dawn | D+M | attribute | string | clear |
| `year` | ordinal | sequential | calendar year | 1990 to 2002; 2002 ends on 25 July | D | attribute | int | clear |
| `month` | ordinal | cyclic | calendar month | "When in the year" | D | attribute | int | assumed (O7) |
| `damaged` | categorical | — | — | yes (1,061) or no (8,939): what "causes damage" means here | D | attribute | bool | assumed (O3) |
| `damage_level` | ordinal | sequential | — | None < Minor < Substantial. 201 damaged rows (Medium, C, B) are "damaged, level not stated" and sit outside the order | D+M | attribute | string | assumed (O1, O2) |
| `identified` | categorical | — | — | yes (1,991) or no (8,009): a species or group is named | D | attribute | bool | clear |
| `animal` | categorical | — | — | What a control measure could target: 33 named species or groups, plus Unidentified small, medium, large bird, and Unidentified bird or bat (37 values) | D | attribute | string | assumed (O4, O5) |
| `strikes` | quantitative | sequential | strikes | Number of rows in a group | D | attribute | int | clear |
| `damaging_strikes` | quantitative | sequential | strikes | Number of damaged rows in a group | D | attribute | int | assumed (O6) |
| `damaging_share` | quantitative | sequential | share 0 to 1 | Part of an animal's strikes that did damage | D | attribute | float | assumed (O6) |
| `phase_share` | quantitative | sequential | share 0 to 1 | Part of an airport's strikes in one phase (the same form serves time of day) | D | attribute | float | assumed (O9) |
| `years_covered` | quantitative | sequential | years | How many times a calendar month lies inside an airport's record | D | attribute | int | assumed (O7) |
| `strikes_per_year` | quantitative | sequential | strikes per year | Average number of strikes in that month in one year | D | attribute | float | assumed (O7) |

## 4. Derived attributes

| Attribute | Formula / procedure | Uses (raw) | Base | Aggregate check | Why (question it serves) |
|---|---|---|---|---|---|
| `year` | calendar year of `date` | `date` | — | — | base for `years_covered`; spread between years (Q2, Q3) |
| `month` | calendar month of `date` | `date` | — | — | Q2, Q3 |
| `damaged` | `damage` ≠ "None" | `damage` | — | — | Q1 |
| `damage_level` | None, Minor, Substantial kept; Medium, C, B → "damaged, level not stated" | `damage` | — | — | Q1: keeps the levels available |
| `identified` | `species` does not start with "Unknown" | `species` | — | — | Q1, Q3 |
| `animal` | `species` if `identified`; "Unknown bird - small / medium / large" → "Unidentified small / medium / large bird"; "Unknown bird or bat" → "Unidentified bird or bat" | `species` | — | — | Q1, Q3 |
| `damaging_strikes` | count of damaged rows per `animal`, over all airports and per airport | `damage`, `species`, `airport` | raw: the question is which animals do the damage, so the total is the effect asked about | All airports: 28 of 37 animals have at least one; Canada goose 106 (2 to 17 a year), Rock pigeon 43 (1 to 11), Red-tailed hawk 28 (0 to 5). Unidentified medium (428), large (178) and small birds (117) each exceed every named species. Goose and pigeon rank first and second among named species in both 1990–95 and 1996–2002; the order below them changes. Grouping species (gulls, raptors) keeps geese first and lifts gulls (39) above Red-tailed hawk (O4). Per airport, named species: median 1 damaging strike per airport and species with any; at 28 airports no species has 3 or more | Q1 |
| `damaging_share` | $\mathrm{damaging\_share} = \mathrm{damaging\_strikes} / \mathrm{strikes}$ per `animal` | `damage`, `species` | share of that animal's strikes | Ranking differs from the count: among named animals with 20 or more strikes, White-tailed deer is first by share (0.59 of 34) and Canada goose second (0.56 of 190). 15 animals have under 30 strikes, so their shares are unsteady. By size: Large 0.44, Medium 0.12, Small 0.04 | Q1 |
| `strikes` by phase | count per `airport` × `phase` | `airport`, `phase` | raw: within one airport it orders phases as the share does | Approach is the top phase at 46 of 50 airports; the top phase is the same in 1990–95 and 1996–2002 at 44. 13 airports have 3 or fewer Descent strikes, 49 Parked, 50 Taxi. Grouping matters: arrival against departure puts arrival first at 48 airports; runway, airborne arrival, airborne departure puts the runway first at 7 | Q2 |
| `phase_share` | strikes in the phase / all strikes at the airport (for T7, also per `month`: / all strikes at the airport in that month) | `airport`, `phase`, `date` | share of the airport's strikes, or of its strikes in that month | Approach over all airports is 0.43 to 0.54 in every year | Q2 |
| `years_covered` | times each month lies between the airport's first covered month and July 2002: January 1990 for 49 airports, March 1995 for Denver | `date`, `airport` | — | January to July 13, August to December 12 (Denver 7 or 8) | Q2, Q3 |
| `strikes_per_year` | $\mathrm{strikes\_per\_year} = \mathrm{strikes} / \mathrm{years\_covered}$ per `airport` × `month` (× `animal` for Q3) | `airport`, `date`, `species` | per year the month is on record, because months are not covered equally often | 600 airport × month cells: 8 empty, median 12 strikes, maximum 125; one airport, month and year has a median of 1. Sacramento January averages 4.3 a year, from 0 to 12. Peak month changes from raw counts at 4 airports; per day instead of per year changes it at 3. **Peak month is unsteady:** 1990–95 and 1996–2002 agree at 15 airports, are within one month at 27 and three or more apart at 16. The peak month lies outside the peak season at 14 airports | Q2 |
| `strikes` by time of day | count per `airport` × `time_of_day` | `airport`, `time_of_day` | raw (O10) | Day is the largest value at 45 airports, Night at 5; same top value in both halves at 42. 7 airports have 3 or fewer Dawn strikes, 2 Dusk | Q4 |
| `strikes` by month and animal | count per `airport` × `month` × `animal`, shown with `strikes_per_year` | `airport`, `date`, `species` | per year, as for Q2 | Named animals only: 1,289 non-empty cells, 911 of them a single strike; median 2 identified strikes per airport and month. The identified share runs from 0.007 to 0.56 between airports | Q3 |

For later blocks: the spread between years and the number of strikes behind a share or peak have to stay visible next to the summary.

## 5. Dropped attributes

| Attribute | Attribute type | Reason (one) |
|---|---|---|
| `Aircraft Make Model` | categorical | not needed for any question |
| `Aircraft Airline Operator` | categorical | not needed for any question |
| `Origin State` | categorical | not needed for any question (follows from `airport`) |
| `Speed IAS in knots` | quantitative | not needed for any question |
| `Cost Other` | quantitative | >95 % missing (zero on 9,928 rows; O11) |
| `Cost Repair` | quantitative | >95 % missing (zero on 9,822 rows; O11) |
| `Cost Total $` | quantitative | >95 % missing (zero on 9,791 rows; O11) |

## 6. Data issues

| # | Check | Finding (counts) | Handling | Why |
|---|---|---|---|---|
| I1 | Duplicates in the key | No key. 24 extra exact copies in 21 groups (20 pairs and one group of 5: Charleston, 1998-12-04, military, unidentified, no damage) | keep and show | Several birds or reports on one day are possible (O12) |
| I2 | Implausible or impossible values | No negative cost or speed; all dates valid; total = repair + other on every row. Austin-Bergstrom: 88 of 144 strikes are dated before 23 May 1999, when the airport opened to passenger airlines (date from general knowledge), and include airline flights. Dulles and Reagan National (475 rows) carry state DC; both are in Virginia (general knowledge). Speed is 0 on 19 rows, over 200 knots on 4 take-off runs and 130 on 1 taxi | flag | Austin's early rows probably belong to the city's former airfield, which changes where a patrol plan applies (O13). State and speed are dropped |
| I3 | Missing values: encoding and count | `species`: 8,009 "Unknown …" (small 3,572, medium 3,372, bird or bat 629, large 436). `Speed`: 2,836 empty and 19 zero. Costs: 0 (section 5). `Operator`: 72 "UNKNOWN". No empty value in the other attributes. `damage` "None" is a value, not a gap: pandas reads it as missing by default | keep and show | Unidentified animals are most of the data, including 727 of 1,061 damaging strikes |
| I4 | Inconsistent units or number formats | One date format; whole numbers; speed in knots and costs in US dollars (FAA field list). Whether costs are inflation-adjusted is not stated | keep and show | Nothing mixed; costs are dropped |
| I5 | Orphan links / unmatched joins | n.a.: one file | keep and show | — |
| I6 | Labels vs measurements, and drift over time | "Medium" is not a source code; the FAA's codes are N none, M minor, M? undetermined level, S substantial, D destroyed (no D here). 55 rows marked "None" have a cost above zero. All 629 "bird or bat" rows are Medium and 0.6 % of them did damage, against 12.7 % for unidentified medium birds. Short-eared owl (1 Medium, 8 Small) and Zebra dove (1 Medium, 24 Small) have two sizes. Reports per year rise from 463 (1990) to 1,095 (2001); identified share 0.14 to 0.24; "bird or bat" 62 to 94 a year in 1990–94, 22 to 53 in 1995–2001; damaging share 0.07 to 0.12; code B appears only in 2002 | keep and show | Recording and reporting change over time, so counts are not a trend in wildlife (O1, O5, O14) |
| I7 | Airport record coverage | Denver has no strike before 1995-03-24 (the airport opened that year). Midway has none in 1990, Teterboro in 1991–92, Memphis and Detroit in 1994 | keep and show | Denver gets a shorter base (O7); the other empty years count as years with no strike |
| I8 | Thin counts | Airport × month × phase: 2,194 of 4,200 cells have a strike, median 3, 1,305 have 3 or fewer | keep and show | A small airport's pattern rests on few reports |

## 7. Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | `damaged`, `animal` | What should drive the choice of target animals? | "Which animals actually cause damage, so we know what to target?" (the request) | Damage is kept and derived; strike frequency alone does not rank animals |
| D2 | `airport`, `month`, `phase` | What is needed for patrol planning? | "when in the year, and in which phase of flight, do strikes happen at a given airport" (the request) | The three are kept, and the data stays filterable to any one airport |
| D3 | dataset | How is it delivered? | "an interactive app that opens from disk in a browser on my laptop" (the request) | Data is embedded in the page |

## 8. Assumptions

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | `damage` = Medium (186) | Is this a level between Minor and Substantial? | No: it is probably the FAA's "M?", damaged with the level undetermined, so it gets no place in the order. This replaces the guess in domain-situation O5 | data owner / FAA database |
| O2 | `damage` = C (14), B (1) | What do these codes mean? | Damaged, level not stated | data owner |
| O3 | `damaged` | What counts as causing damage? | Any code other than "None" | user |
| O4 | `animal` | Should species be grouped (gulls, raptors) as targets? | No: species as reported | user |
| O5 | `size`, "Unknown bird or bat" | Is its Medium size observed or a default? | Probably a default: kept as its own animal, not merged with unidentified medium birds | data owner |
| O6 | `damaging_strikes`, `damaging_share` | Rank by damaging strikes or by share? | Number of damaging strikes first, the share and the strike count beside it | user |
| O7 | `month`, `strikes_per_year` | Which time bin and base? | Calendar month, all years together, per year the month is on record; Denver from March 1995; other airports from 1990 | user |
| O8 | `phase` | Keep seven phases or group them? | Keep all seven, in flight order | user |
| O9 | `phase_share` | Counts or shares by phase? | Counts, with the share of the airport's strikes beside them | user |
| O10 | `time_of_day` | Should dawn and dusk be compared per hour? | No: raw counts, noting that dawn and dusk are short, so their counts understate how busy those hours are. The file has no clock time | user |
| O11 | costs | Does zero mean no cost or not reported, and are costs needed? | Mostly not reported; costs are not used | data owner / user |
| O12 | duplicates | Are the exact copies duplicates or separate strikes? | Separate strikes, kept | data owner |
| O13 | Austin-Bergstrom | Where did the strikes before May 1999 happen? | Probably the former city airport; kept under Austin-Bergstrom and flagged | data owner |
| O14 | dataset | How were these 10,000 reports chosen from the FAA database? | Unknown: treated as a partial record of reported strikes; counts are compared within an airport, not between airports | data owner |
| O15 | `damage` = None | Does "None" include reports where damage was unknown? | No: it means no damage was reported (the FAA leaves unknown blank, and no value here is blank) | data owner |
| O16 | dataset type | Is the file fixed, or will newer reports be added? | Fixed | user |

## Upstream-fit

| Outer block | Still served? | Evidence |
|---|---|---|
| Domain: the question and its real need | yes (assumed: the domain doc is a draft) | Q1 to Q4 each have their attributes and aggregates. Two limits for the domain doc: "Medium" is probably not a middle level (O1), and the size of "bird or bat" reports is doubtful (O5). Neither changes which strikes count as damaging |
| Persona: readable in their moment of use | yes (assumed) | Counts, per-year averages and shares by animal, month, phase and time of day |

## 9. Summary

| Group | Count | Attributes |
|---|---|---|
| Categorical | 6 | `airport`, `damage`, `species`, `damaged`, `identified`, `animal` |
| Ordinal | 6 | `phase`, `size`, `time_of_day`, `year`, `month`, `damage_level` |
| Quantitative | 7 | `date`, `strikes`, `damaging_strikes`, `damaging_share`, `phase_share`, `years_covered`, `strikes_per_year` |
| Ordered: sequential | 11 | `date`, `phase`, `size`, `year`, `damage_level`, `strikes`, `damaging_strikes`, `damaging_share`, `phase_share`, `years_covered`, `strikes_per_year` |
| Ordered: diverging | 0 | none |
| Ordered: cyclic | 2 | `month`, `time_of_day` |
| Derived | 12 | `year`, `month`, `damaged`, `damage_level`, `identified`, `animal`, `strikes`, `damaging_strikes`, `damaging_share`, `phase_share`, `years_covered`, `strikes_per_year` |
| Dropped | 7 | `Aircraft Make Model`, `Aircraft Airline Operator`, `Origin State`, `Speed IAS in knots`, `Cost Other`, `Cost Repair`, `Cost Total $` |
| Links | 0 | none |
| Positions | 0 | none |
| Grids | 0 | none |
| Hierarchies | 3 | `year` → `month` → `date`; `Origin State` → `airport`; `identified` → `animal` |

## Related

From [domain-situation.md](domain-situation.md). Pairs with [task-abstraction.md](task-abstraction.md); feeds one [encoding/q<n>.md](encoding/) per question.
