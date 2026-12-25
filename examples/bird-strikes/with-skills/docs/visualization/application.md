# Application decisions: Wildlife strikes

| | |
|---|---|
| **Status** | draft: 21 assumptions, listed in section 8. Built and revised unattended; no user has seen the app |
| **App** | `app/wildlife-strikes/`, shipped as `app/wildlife-strikes/dist/index.html` (opens from disk) |

## 0. Purpose

**Goal.** Sam names the animals to target and sets one airport's patrol calendar and focus for the coming season.

| # | Decision | Source |
|---|---|---|
| A1 | Product: a desk app for Sam, the wildlife hazard management coordinator for the 50 airports (domain O1). Greenfield. React and TypeScript on Vite, shadcn/ui (radix, nova), D3 7, one HTML file | assumed |
| A2 | Kind: analytical. A season-planning session with linked views and little data change, not monitoring | assumed |
| A3 | Conventions taken: the airport is picked by name in the title row, as a search by airport; months run January to December across columns. Rejected: a spreadsheet export, which the request does not ask for. Both are marked assumed, since no looked-at site could be worked | assumed |

**What Sam works in.** Sites tried on 2026-12-25 with generic search terms:

| Kind | Site | Result |
|---|---|---|
| Tool (source) | wildlife.faa.gov, FAA Wildlife Strike Database | Landing page seen. The search page answered 403, so no control was worked |
| Product | faa.gov wildlife pages (strike reports) | Skipped: Access Denied to automated browsers |
| Product | tc.canada.ca, bird and mammal strike statistics | Skipped: human check |
| Neighbour | ebird.org bar charts | Skipped: bot check |
| Neighbour | support.ebird.org, bar chart help article | Read, with a picture of a species-by-month chart; no control to work |

## 1. Flows

One persona. The domain doc's story is the view order: "Q1 says which animals matter across the file; Q2 takes one airport and says in which months and phases of flight it is struck".

| Step | Sam | View | Reads | Then |
|---|---|---|---|---|
| Trigger | the coming season's patrol plan is due | | | opens the file |
| 1 (Q1) | looks across all airports | Targets | Canada goose 106 damaging of 190 (56%), Rock pigeon 43 of 232 (19%), Red-tailed hawk 28 of 100 (28%); 727 damaging strikes name no animal, against 334 that do | settles the animals to target |
| 2 (Q2) | picks an airport | Patrols | at Dallas/Fort Worth: October 10.4 a year against 2.3 in January; Approach 377 of 908 (42%) | sets the calendar and what patrols protect |
| 3 | clicks a month or a phase row, when one focus may not hold all year | Patrols | that month's phase shares on the year's bars, or that phase's months | adjusts the month's focus |
| 4 | asks which animals this airport has | Targets, the airport picked in the list (it stands second, after all airports) | the airport's ranking | adds local targets |
| Next | writes the plan and agrees it with airport staff (outside the app) | | | |

## 2. Workspace

### Layout brief

| Fact | Read from | What it decides |
|---|---|---|
| User story: the flow above | section 1 | Targets opens first, then Patrols |
| Moment of use: "At their desk, on a laptop, before the coming season's patrol plan for one airport; an hour or less, alone" | domain S1 (assumed, O1) | 1440 × 900 designed; readable with no hover |
| Today: filters and pivots in a spreadsheet, one airport at a time | domain S1 | one airport picker; months and phases in the words of the file |
| Decision: "Name the animals to target and set the patrol calendar and focus for an airport" | domain S1, T1 to T3 | the menu carries the top animal, peak month and top phase |
| Chart literacy: bars, month charts, tables | domain O2 (assumed) | no new chart type |
| Task ranking: T2, then T5 and T6 | task-abstraction §3 | view order |

### View inventory

| View | What it shows | Can be selected | Obeys | Smallest readable |
|---|---|---|---|---|
| Targets (Q1, from prototype `q1-targets`) | ranked damaging strikes by animal: ten named, a remainder row, four unidentified; all strikes and damaging share | the remainder row (opens) | airport, when one is picked there | 1024 × 640 (its prototype); here 1280 × 720 |
| Patrols (Q2, from prototype `q2-patrols`) | strikes per year by month, month by year table, share by phase | a month, a phase | airport | 1280 × 720 |

### Answer paths

| Question | View and context | Number | Shape | Follow-up |
|---|---|---|---|---|
| Q1 | Targets, all airports | damaging strikes, at each bar | ordered bars | "which of these here?": the airport in the picker |
| Q2 | Patrols, one airport | strikes per year at each column; share and count at each phase | columns, table, bars | "does the focus hold this month?": month click; "when is this phase struck?": phase click |

Each chart earns its place: the ranked bars give the target list; the month columns give the calendar; the year table says whether single years agree; the phase bars give what patrols protect and pick the phase the calendar counts.

### Context and decisions on the workspace

| Key | Control | Targets reads and writes | Patrols reads and writes |
|---|---|---|---|
| airport | searchable list in the title row, strike counts beside names; on Targets it starts with `All 50 airports` | reads it once one is picked for it | reads it |

| # | Decision | Source |
|---|---|---|
| A4 | Two views in a side menu, Targets and Patrols, not one screen. By default Q1 pools all airports and shares no key with Q2; side by side the two designs need about 1420 px (the linked prototype's P23) | assumed |
| A5 | **Targets opens on all 50 airports.** This settles the difference between `link.html`, which opens filtered to one airport (P18), and task O3 and domain O9, which choose targets across all airports first. The primary task T2 is over all airports, and at 28 airports no named animal has 3 or more damaging strikes, at 6 none has any | doc |
| A6 | The airport choice is added to Q1's design. It uses the linked prototype's filter (P17): counts, shares, order, block totals and scale become the airport's | assumed |
| A7 | Picking an airport while on Targets narrows Targets to it. An airport picked on Patrols leaves Targets on all airports, where the airport is listed second in the picker | assumed |
| A8 | The selected month and phase belong to Patrols: they stay in the address across view switches, show as chips in its title row, and do not filter the animals (linked prototype P22). Targets says it covers `all months`, and with a month selected, `not only` that month | assumed |
| A9 | View, airport, Targets' airport choice, month, phase and open remainder live in the address; defaults are left out, Back works, and an airport no longer in the rows falls back to the default | doc |
| A10 | No Reset button: the chips, the picker's `All 50 airports` and the remainder row each undo themselves. This drops the pages' Reset (Q1 P16, link P21) | assumed |
| A11 | The default airport is the one with most strikes in the rows (Dallas/Fort Worth, 908), from a searchable list instead of the prototype's dropdown | doc |
| A12 | One control per view says whose data it shows: the title row's picker, which on Targets reads `All 50 airports` until an airport is picked. There is no separate all-or-one switch | assumed |
| A13 | Austin-Bergstrom keeps its flag, "Airline flights from 23 May 1999", on pointer or keyboard focus on its name in the picker | doc |
| A14 | No board: Sam does not collect charts side by side; the plan is written outside the app | assumed |
| A15 | Q3 (animals by month) and Q4 (time of day) are not built: they are assumed questions with no primary task, design or prototype | assumed |

### Navigation, names and headline figures

Menu "Wildlife strikes": **Targets** (top named animal and its damaging strikes, or "No named animal"; the airports it covers) and **Patrols** (peak month with strikes a year; top phase with its share; the airport). Controls: the airport picker, the month and phase chips. Titles come from the designs; the Targets title reads its years from the rows.

### Theme

| Candidate | Result |
|---|---|
| Warm neutrals, the prototypes' | **picked** |
| Cool slate | rejected: its blue-grey surfaces and inks sit close to the slate data bars |
| Neutral zinc | not picked: it moves away from the page colours recorded in `colors.md`, for no gain |

| Variable | Hex | Reason |
|---|---|---|
| page / card and menu | `#f7f6f3` / `#ffffff` | the card stands clear of the page |
| head, text, faint | `#222222`, `#555555`, `#6b6b6b` | contrast on card 15.9, 7.5, 5.3 |
| primary and ring | `#333333` | dark grey, no data hue; white on it 12.6 |
| band (current menu entry) | `#efe7e3` | `#222222` on it 13.0; its small line uses `#555555` |

Data marks on the card are all at least 3:1 (figures and colour-blind distances in `colors.md`). Without colour the selected month is carried by the chip, the bold month name and the table outline.

| # | Decision | Source |
|---|---|---|
| A16 | Theme: the prototypes' warm neutrals, light only, with shadcn's sidebar variables read from the same values | assumed |

### Layout

Menu 14 rem at the left; title row (title, month and phase chips, airport picker); then the view, filling the window. Designed at 1440 × 900, both views also fit 1280 × 720 without page scroll. No phone layout.

### Walk

Walked on the built app in one session without reloading: it opens on Canada goose 106 against Rock pigeon 43; Patrols is one menu entry away; a month, a phase and an airport picked there stay; the menu figures follow the airport (Targets' figure only when an airport is picked for it, A7); a saved address reopens the same screen; Back undoes a step. The story ends on writing the plan, which happens outside the app.

No grilling rounds: the run was unattended, so each open call is an **assumed** row.

## 3. KPIs and drill-down

| Figure | Formula | Comparison |
|---|---|---|
| Top target | first named animal by $\mathrm{damaging\_strikes}$, ties counted as "+n" | the next bar in the ranking |
| Peak month | largest $\mathrm{strikes\_per\_year} = \mathrm{strikes} / \mathrm{years\_covered}$; tied months listed | the other columns |
| Top phase | largest $\mathrm{phase\_share}$ at the airport | the other bars |

| # | Decision | Source |
|---|---|---|
| A17 | Menu figures show no change against a previous period: no question compares periods and there is no period control | assumed |

Granularity is fixed at calendar month, with all years together; counts sum, shares are part over whole. Drill: a month click lays its phase shares over the year's; a phase click counts that phase alone in the month columns and year table; the remainder row opens its animals; hover gives damage levels and size on Targets and a month's strikes and years on Patrols.

## 4. Surfaces and screens

| Screen | Surface | Why it fits | Constrains |
|---|---|---|---|
| Targets | workspace view | Sam investigates animals that share the airport key with Patrols | one list, full width |
| Patrols | workspace view | the same session, one airport | three panels in one window |

Drill-across carries the airport. Shared encoding follows `shared-encoding.md`: `Strikes` with thousands separators, per-year figures with one decimal, shares in whole percent; colours from `colors.md` through `src/shared.ts`.

## 5. Build

| # | Decision | Source |
|---|---|---|
| A18 | **Build vs buy:** build. The request is an app that opens from disk, with no server or account, and the month tick on phase bars and the linked year table are not a BI template's defaults. A BI tool is the alternative if the reports move to a shared server | assumed |
| A19 | **Live data:** only `loadRows()` in `src/data.ts` changes; row shape and props stay. A newer export replaces `data/birdstrikes.csv` followed by `npm run build`; an API or a file fetched on a schedule needs hosting | assumed |
| A20 | **Metrics once:** `src/metrics/ranking.ts` is the prototype's model byte for byte; `strikes.ts` is the prototype's with an optional phase on `months` and `cells`; `headlines.ts` builds the menu figures from them. Both views and the menu import these, with their tests | doc |
| A21 | **Components:** the React app is the hand-off. The views' `view.ts` and chart modules, and the kit, started from the prototypes' and are ahead of them (section 9); `prototypes/` shows the earlier design. The app mounts one view at a time, so the kit's single animation handle cannot collide | doc |
| A22 | One chart changed for growth: a year row is never lower than 17 px; with more years than fit, the month-by-year table scrolls under its month names and opens on the latest. Today's 13 years are unaffected | assumed |
| A23 | **States and scale:** loading skeleton, load failure with retry, empty file message, saved airport not in the rows (default), a saved phase with no strike at the airport (empty calendar, its chip clears it), an airport with no damaging named animal ("No named animal"; the chart keeps its headings and unidentified rows). Charts draw aggregates, so marks do not grow with rows; checked with 40,000 rows. Past about 100,000, aggregate before the browser. No stale or access state for a local file; rows that are restricted later must be filtered on a server | assumed |
| A24 | Denver's later start and the Austin-Bergstrom date stay as named facts in the model: they come from outside the data and cannot be derived from the rows | assumed |

| # | Decision | Source |
|---|---|---|
| A28 | **Motion:** a change that puts other data on the page (airport, Targets' airport choice, phase) is shown at once with a 180 ms fade, so no frame has marks half-way between two scales or orders; a change within the same data (opening the remainder) moves the marks. With reduced motion, neither | assumed |

Row budget: Targets at most 37 animals today; Patrols 12 columns, 12 cells per year and 7 bars. The file is embedded: 1.97 MB, 414 kB gzipped.

## 6. Action

| # | Decision | Source |
|---|---|---|
| A25 | **Action:** both views end in a decision taken outside the software: Sam writes the target list, patrol months and phases into the season plan and agrees it with airport staff. No button, no system written to, no permission check | assumed |

## 7. Deploy and instrument

| # | Decision | Source |
|---|---|---|
| A26 | **Deploy:** Sam opens `dist/index.html` from their laptop, a place they go to before planning. A shared address is a static host of the same file | doc |
| A27 | **Instrument:** events `viz_opened`, `viz_filtered` (airport, phase), `viz_drilled` (month, remainder), with the view; none is wired, as a local file has nowhere to send them. **Success metric:** the share of the season's airport patrol plans that name target animals, patrol months and phases taken from the app | assumed |

## 8. Open

- [ ] A1: Is the reader one coordinator at a laptop, in a stand-alone app?
- [ ] A2: Is this a planning tool, not a monitor of current strikes?
- [ ] A3: Are the two conventions right, and is an export wanted after all?
- [ ] A4: Two views in a menu, or both questions on one wide screen?
- [ ] A6: Should Targets offer one airport at all (the question Q1 does not ask for one)?
- [ ] A7: Should an airport picked on Patrols also switch Targets to it?
- [ ] A8: Should a selected month narrow the animals too? A simulated user expected it. It would answer Q3 (animals by month), which is not built (A15), on very few damaging strikes per airport and month. Recommended: keep the label, and take up Q3 if you want animals by month
- [ ] A10: Is a Reset button missed?
- [ ] A12: Is one picker, with `All 50 airports` first on Targets, clear enough?
- [ ] A14: Do you want to collect charts into one page of your own?
- [ ] A15: Do you want animals by month (Q3) or time of day (Q4)?
- [ ] A16: Are the warm neutrals right? `colors.md` has no `## UI theme` table yet
- [ ] A17: Do you want any figure compared with an earlier period?
- [ ] A18: Is an app right, or should this go into a BI tool?
- [ ] A19: Where will newer reports come from, and how often?
- [ ] A22: Is scrolling the year table acceptable once it holds more years than fit?
- [ ] A23: Who may see which airports?
- [ ] A24: Are the two airport dates correct?
- [ ] A25: Is there a system the plan is entered into?
- [ ] A27: Can you count the season's plans that used the app?
- [ ] A28: Is a fade enough when the airport or phase changes, or should the marks move?

**Upstream-fit** (against block docs that nobody confirmed, so assumed)

| Outer block | Still served? | Evidence |
|---|---|---|
| Domain: the question and its real need | yes (assumed) | a damage-ranked target list, and month and phase for any of 50 airports; the same ranking for one airport (domain O9) |
| Persona: readable in their moment of use | yes (assumed) | sorted bars with their numbers, named month columns, a numbered table; the first view answers with nothing set; fits 1280 × 720 |
| Task: the primary task, right action on the right target | yes (assumed) | T2 over all airports by default; T5 and T6 at one airport; T7 by a click on a month or a phase; the per-airport use of task O3 is in the picker |
| Data: attribute types, real counts, aggregate integrity | yes (assumed), with limits | counts match the models' tests; per-airport rankings rest on very few damaging strikes, whose counts are printed; `phase_share` by airport and month is still missing from the data abstraction |

## 9. Feedback

Simulated readers and users (a benchmark of the two views, run on this app's earlier form, not re-run since) and simulated persona users. No real user. Every change below is assumed.

| Evidence | Block | Change |
|---|---|---|
| "Saw DFW in the picker and expected DFW's animals, but Targets showed all 50 airports" (all three sources) | idiom | the all-or-one switch is merged into the picker, which reads what the view shows (A12) |
| Controls moved when the airport was picked or the list narrowed | idiom | same: the switch whose width followed the airport's name is gone |
| "Clicked the Approach row expecting the month charts to show approach strikes, but only a tooltip appeared" | idiom | a phase row counts that phase in the month charts (encoding Q2) |
| "Opened Targets with May selected hoping for May's animals" | labelling; the filter itself is open (A8) | Targets says `all months`, and `not only` a selected month |
| The page does not say what counts as a damaging strike | labelling | column heading `Damaging strikes: any damage recorded` |
| Axis labels below the fold with the remainder open; mid-transition marks disagreed with the axis | encoding | no axis or gridlines on Targets; every bar has its number (encoding Q1) |
| The grey unidentified bars dominate the named ones | colour | outline on a pale fill (colors.md) |
| Rows printed on top of each other while reordering; y ticks bunched | rendering | other data is shown at once with a fade (A28) |
| The unidentified block vanished when the remainder opened | idiom | rows shrink when it opens, so the block stays in view (encoding Q1) |
| Month columns had no month names | labelling | names under the columns |
| Peak month and top phase looked like everything else | colour | darker slate (colors.md) |
| Hover readouts covered cells and bars | idiom | no readout where every figure is printed (encoding Q2) |

Left as they are: a hit target reported under 24 px on the Patrols menu entry (the entry is 207 × 105 px; the label inside it is 20 px high); hover and click not noticed before trying (month, year cell, phase row), which would take on-screen instructions; aggregation time growing faster than rows at 100 times today's data (6 ms at 10 times).

## 10. Outcome

**Built:** `app/wildlife-strikes/`: the two views, a menu with headline figures, one airport picker (with all airports on Targets), month and phase selections on Patrols, state in the address.

**Checked:**
- `npm run build` clean; 31 of 31 tests pass (`npm test`).
- `dist/index.html` opened from disk, no page or console errors. Screenshots of both views, the picker, the open remainder, a phase with and without a month, an empty phase, 1280 × 720.
- Frames at 0, 40, 80, 160 and 400 ms of opening the remainder, changing airport on each view and picking a phase.
- Scripted walk: phase by keyboard, Esc clearing the month then the phase, the phase chip, Back; the picker and the menu in the same place in every state tried.
- All 50 airports on both views: no overlapping rows with the remainder open, 12 month columns with a phase selected.

**Not checked or not done:** no user has seen the app; the benchmark has not been run on this form, and its recorded gestures point at the earlier layout; the five-second test was not run; screen readers and browsers other than Chromium were not tried; the new colours were checked by contrast and colour distance, not by simulated screenshots; the grown-data check was made on the earlier form; usage events are not wired; the research conventions are assumed.
