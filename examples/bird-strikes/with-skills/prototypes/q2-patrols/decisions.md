# Prototype decisions: Q2: At a given airport, when in the year, and in which phase of flight, do strikes happen, so we can plan patrols?

## 1. Domain situation

**Read-back** (written from the block docs before building; the docs are drafts, not confirmed by the user).

- **Persona and moment of use:** Sam, wildlife hazard management coordinator for the 50 airports, at a desk on a laptop before the coming season's patrol plan for one airport; alone, an hour or less.
- **Real need:** set that airport's patrol calendar and decide what the patrols protect (runway, approach, climb-out).
- **Conclusion the page must let them reach:** at Dallas/Fort Worth strikes peak in September and October (10.1 and 10.4 a year, against 2.3 in January); October had more strikes than January in all 12 full years, though the busiest month changed from year to year; Approach leads with 377 of 908 strikes (42 %), then Climb 187 (21 %) and Landing Roll 181 (20 %).
- **Charts they can't read:** specialist statistical graphics; they read bar charts, month charts and tables.
- **Primary tasks:** {discover peaks, `strikes_per_year` by `month`} and {discover distribution, `strikes` by `phase`}.

Stakeholder: the same coordinator. Main question: Q2, the user's own. Tone: a working page, figures first.

| # | Decision | Why | Instead of | Source |
|---|---|---|---|---|
| P1 | One airport at a time, picked from a dropdown of the 50 names with their strike counts; the page opens on the one with most strikes (Dallas/Fort Worth, 908) | Task: the patrol plan is made per airport, and the count in the option says how much the pattern rests on. | An "all airports" view. Integrity: without flight counts, pooled or compared airports would read as risk | doc |

## 2. Data abstraction

Whole record, strikes dated January 1990 to 25 July 2002. Time unit: calendar month. Derived: `year`, `month`, `strikes_per_year`, `phase_share` (also by month). Units: strikes per year, strikes, %. No values are missing in the fields used. Key numbers: see the read-back.

| # | Decision | Why | Instead of | Source |
|---|---|---|---|---|
| P2 | Month columns show strikes per year that month is on record (13 for January to July, 12 for August to December; Denver 7 or 8), July 2002 counted whole | Integrity: the autumn months are not shown smaller only because the record has one year less of them. | Raw counts by month. Integrity: would understate August to December | doc |
| P3 | A year on record with no strike keeps its row of pale, empty cells; a month outside the record has no cell (after July 2002, and before March 1995 at Denver) | Integrity: "no strike reported" and "no record" look different. | Dropping empty years. Integrity: a small airport would look busier than it was | doc |

## 3. Task abstraction

Main: discover peaks over months with the spread between years (T5), and the distribution over phases (T6). Secondary: compare phases for one month with the whole year (T7). Nothing else is served.

| # | Decision | Why | Instead of | Source |
|---|---|---|---|---|
| P4 | Months and phases are read in two views; phase by month is asked one month at a time | Task: the calendar and the focus are two decisions, and each gets its own length scale. Cost: which phase leads in each month takes a click per month | A month by phase table. Task: thin counts per cell, and no length for either total | doc |

## 4. The visualization

Month columns over a year-by-month heat table on one shared month axis, beside horizontal phase bars; an airport selector and a month selection.

| # | Decision | Why | Instead of | Source |
|---|---|---|---|---|
| P5 | Strikes per year as 12 columns from zero, January to December, each with its value | Effectiveness: length on a common baseline, so the peak months stand out. Expressiveness: calendar order as left to right. | A radial or cycle chart. Task: peaks are compared, the December to January wrap is not read | doc |
| P6 | Under them a table of strikes by month and year, earliest year at the top, each non-empty cell numbered and shaded from 0 to the airport's largest cell | Eyes over memory: whether single years agree with the average is visible in the same column. Details on demand: the number carries what the shade only suggests. Cost: shades cannot be compared between airports | 13 overlaid year lines. Separability: the lines would not be told apart | doc |
| P7 | All seven phases as horizontal bars in flight order, share and count printed, empty phases kept | Effectiveness: length from one baseline. Expressiveness: flight order stays the same at every airport. | A donut, or bars sorted by size. Gestalt continuity: flight order would be lost | doc |
| P8 | Columns and table on the left share one month scale; the phase bars take the full height on the right | Gestalt proximity: a column stands over its own cells. Linked views: months against years reads down, phases are a separate block. | Three stacked rows. Task: the phase bars would lose height and the month pair its alignment | doc |
| P9 | The month names are written once, as the table's column headers between the two charts | Gestalt continuity: one label row serves the column above and the cells below, and is the header to click. Cost: the names sit a panel heading below the columns | Names repeated under the columns. Eyes over memory: nearer to the columns, but two label rows to match | assumed |
| P10 | A click on a column or month header (or Enter) selects the month: column, table outline and ticks turn vermillion, a chip names it; a second click, the chip or Esc clears | Pop-out: one accent against slate finds the month in all three views. Superimpose: the month's share sits on the year's bar, on the same row and scale. | Filtering the phase bars to the month. Eyes over memory: the whole year would have to be remembered | doc |
| P11 | Each phase row has its name and numbers above a bar across the panel; a selected month fills two number columns beside the year's two, so nothing moves | Eyes over memory: the year's figures stay where they were read. Effectiveness: the bar gets the panel's full width for length. | Numbers at the bar ends. Gestalt proximity: nearer the mark, but four figures per row would not line up in columns | assumed |
| P12 | The phase axis runs from zero to the largest share of the year or of any single month at that airport | Integrity: selecting a month moves no axis and no bar, and no tick leaves the plot. Cost: where one month is all one phase (18 of 50 airports) the axis runs to 100 % and the year's bars get short | An axis fitted to what is shown. Integrity: bars would change length on a click | doc |
| P13 | The phase chart has tick labels at the bottom and no gridlines | Separability: every bar carries its numbers, and lines through the text rows would compete with them. | Gridlines as on the columns. Details on demand: would help estimate a length that is already printed | assumed |
| P14 | A nonzero share that rounds to zero reads "<1%" (Taxi at Dallas/Fort Worth: 3 strikes) | Integrity: "0%" beside 3 strikes would read as none. | "0%" in whole percent. Integrity: contradicts the count next to it | assumed |
| P15 | The phase panel adds no unit line and neither do the month panels: each title names its measure and the axis prints % | Expressiveness: "Strikes per year by month", "Strikes by month and year" and "Share of strikes by phase" already say the unit. | A unit after each title. Separability: the same words twice in one line | assumed |
| P16 | Changing the airport keeps the selected month | Task: the same month can be checked at the next airport without selecting it again. | Clearing it. Eyes over memory: a fresh page, but one more click | assumed |
| P17 | Pointing at a column or its table column highlights both; hover lines give month, per year, strikes and years, a cell's count, or a phase's strikes and share (with the month's when selected) | Linked views: the same month is found in the other chart without counting columns. Details on demand: years on record stay off the chart. | No hover link. Gestalt connection: alignment alone already connects them, more quietly | doc |
| P18 | Austin-Bergstrom is flagged only on its name in the selector, by pointer or keyboard: "Airline flights from 23 May 1999" | Details on demand: 88 of its 144 strikes predate that date, which changes where a plan applies, without a note on every chart. Cost: easy to miss | A line in the year table. Task: serves no part of the question and rests on a date from outside the data | doc |
| P19 | Slate for columns and bars, a pale to dark slate ramp for cells, vermillion for the selection only; no colour per phase | Pop-out: the only hue on the page is the selection. | A colour per phase. Separability: seven hues that carry nothing position does not | doc |

**Upstream-fit**

| Outer block | Still served? | Evidence |
|---|---|---|
| Domain: the question and its real need | yes (assumed) | the columns set the calendar, the bars what patrols protect, at any of 50 airports |
| Persona: readable in their moment of use | yes (assumed) | bars, a month chart and a numbered table; the default airport needs no control; fits 1280 × 720 and 1440 × 900 without scrolling |
| Task: the primary task, right action on the right target | yes (assumed) | peaks over months with single years under them; distribution over phases; month by click |
| Data: attribute types, real counts, aggregate integrity | yes (assumed), one gap | figures pinned by 15 tests on the data file; thin counts stay visible; `phase_share` by `airport` × `month` is not yet listed as a derived attribute in the data abstraction |

## 5. Build

D3 7.9 for the charts inside the page kit (React 19 and shadcn/ui around them), Vite 8 single-file build (`index.html`, 1.87 MB, opens from disk). Model in `src/model/strikes.ts`, data seam `src/data.ts`, one render module per chart in `src/charts/`, `mount(rows, host)` in `src/view.ts`. SVG only, 238 drawn shapes at the default airport. The cell ramp and cell text colour are copied from `colors.md` into `src/charts/ramp.ts`, since `shared.ts` holds only the flat colours.

| # | Decision | Why | Instead of | Source |
|---|---|---|---|---|
| P20 | The page carries the data file as it is (all 14 columns), so any airport can be chosen offline | Task: the persona opens one file from disk and picks any airport. Cost: 1.87 MB (390 kB gzipped) | Dictionary-coded JSON of 7 columns (281 kB, data abstraction section 1). Integrity: smaller, but a second copy of the data to keep true | assumed |

**Checks run**

- Model tests: 15 of 15 pass (`npx vitest run q2-patrols`). Type check: no errors in this folder.
- Screenshots looked at: default, October selected, Denver, Teterboro with January selected, the open selector over Austin-Bergstrom, 1280 × 720, 1024 × 768. The "legend entry off" and "axis dragged" states do not exist here: no legend, and no axis rescales.
- Scripted walk: column, cell and phase hover (July 2002 reads "to 25 Jul"), select by Enter, header click, second click, chip, Esc, Denver (89 cells, years from 1995), the Austin-Bergstrom hover and keyboard focus, type-to-find by name from the start.
- Changed data (airports, phases and months shifted against their dates, then restored): axes, ramp, labels and empty cells followed the data.
- Live-page probe: 87 of 90 checks pass. The three left are all the kit's shadcn selector on the airport change: "Show" and Reset shift because the selector is as wide as the chosen name; an option row is 20 px high, under 24; options are not in the tab order by design (arrow keys and type-to-find reach them, checked). Its two contrast leads are gridlines and bar baselines (context) and the tick's surface-colour edge.
- Fixed while checking: a draw at zero panel size on the way into the stacked layout logged negative rect widths.
- Five-second test: **not run** in this build (no subagent tool); to be run separately.

## 6. Open

Calls made while building, to confirm:

- [ ] P9: month names once, as table headers, or also under the columns?
- [ ] P11: phase numbers in fixed columns above each bar, or at the bar ends?
- [ ] P13: phase chart without gridlines, or with them?
- [ ] P14: "<1%" for a share under 0.5 %, or "0%" as whole percent strictly?
- [ ] P15: no unit line beside the panel titles, or "strikes per year", "strikes", "%"?
- [ ] P16: keep the selected month when the airport changes, or clear it?
- [ ] P20: embed the raw file (1.87 MB), or a reduced coded copy (about 281 kB of data)?

Seen in the prototype, left for `viz-iterate` (the docs are unchanged):

- At 18 of 50 airports some month's strikes are all in one phase, so the share axis runs to 100 % and the year's bars use half the width or less (the encoding's axis rule, P12). The choice would be a fixed wide axis as now, or one fitted to the year that widens when a month is selected.
- The data abstraction does not list `phase_share` by `airport` × `month` as a derived attribute.
- The assumption rows of the block docs (domain, data, task, encoding, colours, shared) are still unconfirmed.

- [ ] Sign-off (section 7) is assumed: do the four answers hold once you have used the page?

## 7. Outcome

**Assumed:** the conductor signed off in the user's place under `viz-auto`; the user has not seen the page.

| Outer block | Still served? | Evidence |
|---|---|---|
| Domain | yes | Months, years and phases for any one of the 50 airports, on one screen |
| Persona | yes (assumed) | Columns, a numbered table and horizontal bars; no specialist chart |
| Task | yes | T5: strikes per year by month with the single years under it; T6: share and count by phase |
| Data | yes | Figures come from the tested model; small airports are thin, and the printed counts show it |

## 8. Link

**Assumed:** built under `viz-auto`; the user has not seen the linked page. `prototypes/link.html` holds [Q1](../q1-targets/decisions.md) and this view as two cards, coordinated by one shared selection on `airport`. This view draws as on its own page, and its picker moves to the linked page's title bar, where it also filters Q1's animal list.

| # | Decision | Why | Instead of | Source |
|---|---|---|---|---|
| P21 | One airport picker drives both cards, opening on the airport with the most strikes; Reset returns both to the start | Linked views: the months, the phases and the animals are always of the same airport. | A picker per card. Eyes over memory: Sam would have to check that both show the same airport | assumed |
| P22 | A selected month stays in this card and does not filter the animal list; the linked page's title bar names it in a chip that clears it | Integrity: one month at one airport leaves a handful of damaging strikes, too few to rank animals. | Filtering the animals to the month too. Task: it would show which animals to expect that month (the file's Q3), which neither view was designed for | assumed |
| P23 | The cards sit side by side from 1420 px wide, this view's two columns narrowed to 1.45 to 1; narrower windows stack them, Q1 first | Separability: the phase names and their numbers stay apart. Cost: at 1280 px the animals and the patrol calendar are not on screen together | Side by side at every width. Separability: below about 1420 px phase names run into their shares | assumed |

**Checks run on the linked page**

- All 50 airports picked in turn: the list's strikes (remainder opened) equal the picker's count, and no two rows share a place.
- Screenshots looked at: default, October selected, Denver, Teterboro, Houston-Hobby (no damaging named animal), all 50 airports, remainder open, the open picker over Austin-Bergstrom, 1420 × 800, 1280 × 720. No console errors.
- Type check passes and the 23 model tests pass; Q1's own page looks pixel for pixel as before at 1440 × 900.
- Found in the kit, not fixed there: `kit/motion.ts` keeps one animation handle for the whole document, so two mounted pages redrawn together leave one half way, rows on top of rows. The linked page moves Q1 450 ms after Q2 to avoid it.
