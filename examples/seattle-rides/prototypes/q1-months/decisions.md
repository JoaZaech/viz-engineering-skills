# Prototype decisions: Q1: Which months give the most good riding days?

| | |
|---|---|
| **Status** | round 1. Run unattended by `viz-auto`: every call is assumed, nobody has rated these yet |
| **Built by** | the conductor itself (no subagent launched: one chart library shared by both questions) |

## 1. Domain situation

**Read-back** (after reading `docs/domain-situation.md`, `data-abstraction.md`, `task-abstraction.md`, `encoding.md`, `colors.md`, `shared-encoding.md`):
- **Persona and moment of use:** Hannah, the volunteer ride coordinator, at the club's January planning meeting: laptop on a shared screen, about ten minutes, three volunteers watching.
- **Real need:** pick the months for the calendar and how many rides each gets.
- **Conclusion the chart must let her reach:** "the club can count on May–September (77–94 % good days); April and October are a coin flip (57 %); November–March is mostly off the table (8–43 %)".
- **Charts she can't read:** box plot, violin, ECDF, radial; she reads columns, bars, lines and a labelled grid.
- **Primary task:** {compare + identify extremes}, target: the 12 months by share of good days, with the four years as spread (T1, with T2 as its spread).

| # | Decision | Source |
|---|---|---|
| P1 | Question for this folder: Q1, "Which months give the most good riding days?", the core question of the README scenario and the first primary task | doc |
| P2 | Persona: Hannah, a volunteer coordinator reading everyday charts only | assumed |
| P3 | Tone: neutral quantities; the headlines state shares and ranks, no advice | assumed |

## 2. Data abstraction

| # | Decision | Source |
|---|---|---|
| P4 | A good day: under 1 mm rain, high ≥ 10 °C, wind ≤ 6 m/s; the `weather` label is not used (it drifts: drizzle 31 → 0 days a year) | assumed |
| P5 | All 1,461 days, not weekends only: weekend good share 55 % vs weekday 54 %, and weekends alone leave 32–38 days per month | data |
| P6 | Shares are pooled over the four years per month (112–124 days each); the four per-year shares (28–31 days each) are shown as spread, since the spread is up to 0.40 wide | data |
| P7 | Key numbers shown: July 94 %, August 86 %, September 80 %, June 79 %, May 77 %, April and October 57 %, March 43 %, November 27 %, February 25 %, January 18 %, December 8 % | data |

## 3. Task abstraction

| # | Decision | Source |
|---|---|---|
| P8 | The main task: {compare + identify extremes}: the 12 months by share of `good` days (T1), analyze: discover (verify), search: browse, query: compare | doc |
| P9 | Secondary: T2, the spread per month, carried by the four-year dots / columns of the table / lines | doc |
| P10 | Derived: `good` and the share per month and per month × year (data card §4) | doc |

## 4. Encoding

| # | Design | Marks | Strongest channel | Other channels | Best for | Trade-off | Principles |
|---|---|---|---|---|---|---|---|
| 1 | Calendar columns | column per month, point per year | length from zero | month → x region in calendar order, year → point | seeing the season's shape and the extremes in the order the planner schedules | the order among middle months (Apr = Oct 57 %) is hard to read | Effectiveness: share on aligned length; Expressiveness: month keeps its calendar order; Proximity: the four year dots sit with their column |
| 2 | Ranked bars | bar per month, point per year | length from zero | month → y region sorted by share, year → point | exact rank and the gaps between neighbouring months | loses the calendar order; hides where a month sits in the year | Effectiveness: share on aligned length; Weber: sorted neighbours are easy to compare; Gestalt continuity: the descending staircase |
| 3 | Month × year table | cell per month-year | colour luminance (share), printed in the cell | month → row, year → column | whether the same months are good every year, down to single cells | magnitudes read less accurately from colour than from length | Expressiveness: ordered share on an ordered luminance; Gestalt similarity: same-shade blocks read as groups; Effectiveness: the printed value restores lookup |
| 4 | Four-year lines | line per year plus a bold pooled line | position on a common scale | month → x, year → grey luminance | the spread: whether every year has the same shape | the pooled extremes read less directly than from bars; four lines cross | Gestalt continuity: each year is one path; Effectiveness: position on a common scale; Pop-out: the pooled line in the `good` hue against grey years |

Upstream-fit, per design (domain · persona · task · data):
- **1:** answers the question with a labelled value per month · columns and dots only · compare and extremes on aligned length · 112–124 days a month, spread shown. Yes.
- **2:** answers it as a ranking · bars and dots · extremes and neighbours on aligned length · same data. Yes; the calendar-order loss is named as its trade-off.
- **3:** answers it per year and pooled · a labelled grid is an everyday table · compares months as profiles and shows the spread, but magnitudes less precisely · 48 cells of 28–31 days each. Yes, weaker on compare.
- **4:** answers it with the pooled line · lines are everyday charts, four crossing lines are busier · compares months on position, best for the spread (T2) · same data. Yes, weaker on extremes.

Across designs: colours from `docs/colors.md` (the `good` hue for the share, grey for the years, amber for the riding-season bracket); shares on a 0–100 % axis with 0 at the baseline; every number in a title is computed by the data script (`gen_proto.py` reads `data.json`).

Set note: five designs were not built. A sorted dot plot repeats design 2's reading, and the cycle plot, radial charts, box plot and strip plot fail the persona gate or have only four values per month (`docs/encoding.md`, Alternatives).

## 5. Build

| # | Decision | Source |
|---|---|---|
| P11 | D3 v7.9.0 (vendored copy inlined by `build.py`), plain SVG, one `draw(el, small)` per design, redrawn on resize | doc |
| P12 | Web font Public Sans (not Inter or Roboto), falls back to the system sans offline | assumed |
| P13 | The four-year lines are banked to 45°: the aspect ratio comes from the median segment slope (clamped 0.4–0.75), so the chart is narrower than the window | doc |
| P14 | Data inlined as one JSON blob from `examples/seattle-rides/data.csv` (derived by `prep.py`, 38 KB) | data |

## 6. Open

- [ ] P2 Persona and moment of use (domain O1, O5)
- [ ] P4 What makes a day good: 1 mm, 10 °C, 6 m/s (domain O2)
- [ ] P5 All days rather than weekends only (domain O4)
- [ ] P6 Pool four years with the spread shown, rather than 48 separate month-years (data O3)
- [ ] P12 The font choice
- [ ] The design count: four contenders, not five (see the set note in section 4)
- [ ] P15 The chosen design (1 Calendar columns, runner-up 2 Ranked bars): nobody has rated the set

## 7. Feedback

| Round | Design | Closeness | Status | Issues |
|---|---|---|---|---|

## 8. Outcome

Chosen by the conductor, not by a user: no one has rated these designs (section 7 and `feedback.md` stay empty). The rule is `viz-integrate` step 1, rule 3: the design whose "Best for" matches the main task most directly, ties broken by the persona's moment of use.

| # | Decision | Source |
|---|---|---|
| P15 | Chosen design: **1 Calendar columns**. "Best for" names the extremes and the season's shape in the order the planner schedules; designs 1 and 2 both serve compare + extremes, and the moment of use (a calendar-planning meeting) breaks the tie for calendar order | assumed |
| P16 | Runner-up: **2 Ranked bars**, which reads exact rank and neighbour gaps better; it comes back as the re-sort idiom in round 2 rather than as the default | assumed |
| P17 | Design 3 lost: it shows the spread best but reads magnitudes from colour, the weaker channel, so the extremes are slower to find | assumed |
| P18 | Design 4 lost: its "Best for" is the spread (T2), not the extremes of the pooled share; four crossing lines are the busiest of the four for the persona | assumed |
| P19 | Mixed in from others: nothing; the year dots already carry design 4's and 3's spread | assumed |

## 9. Idiom round (round 2)

Built `interactive.html` from design 1 with exactly the idioms `docs/idioms.md` names for T1. The behaviour was checked by script and screenshot (re-sort, select, details on demand); no user has reacted, so the verdict stays open.

| # | Idiom → what it does | Source |
|---|---|---|
| P20 | Re-sort (manipulate: change) → a Calendar / Ranked toggle reorders the 12 columns by share; the riding-season bracket is hidden while ranked | doc |
| P21 | Select (manipulate: select) → click a month to highlight it (the other columns turn to the context grey) and read its days counted and four yearly shares; click again to clear | doc |
| P22 | Details on demand → hovering a column prints "Jul: 117 of 124 days good (94 %); years 84 %, 100 %, 97 %, 97 %" | doc |
| P23 | Not built, as decided: filter, aggregate on demand, focus+context (12 columns and 4 years fit one view) | doc |

**Weakness of the idioms:** the re-sort is a mode, so the planner has to remember which order she is in and the season bracket disappears when ranked; the selection is a single month, so two months can't be compared side by side except by reading the dots. **Feedback:** none yet (assumed: the behaviour lands).

## 10. Link round (round 3)

Linked in `prototypes/link.html` (Q1 months → Q4 rain waits) on the contract's linkable dimension `month`; the shared selection is a click on a Q1 column, the overlay and the readout follow. Checked by script (select, clear, n printed) and screenshot. **Feedback:** none yet; see the link page's decisions in P24 below.

| # | Decision | Source |
|---|---|---|
| P24 | Linked to Q4 by `month`: selecting a month overlays that month's own distribution (a tick per wait) on the season columns, with its n | doc |
| P25 | Both views keep their own scales (0–100 % good days; 0–60 % of rained-out days), as the contract says | doc |
