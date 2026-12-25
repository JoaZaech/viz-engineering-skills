# Prototype decisions: Q1: Which animals actually cause damage, so we know what to target?

## 1. Domain situation

**Read-back.** Sam, the wildlife hazard management coordinator for the 50 airports (assumed persona), sits at a laptop before the coming season's plan, alone, with an hour or less. The real need is a short list of animals to target, picked by the damage they do and not by how often they are hit. The page has to let Sam conclude: target Canada goose first (106 damaging of 190 strikes, 56%), then Rock pigeon (43 of 232, 19%) and Red-tailed hawk (28 of 100, 28%); White-tailed deer does damage most often when struck (20 of 34, 59%); and 727 damaging strikes name no animal (428 medium, 178 large, 117 small birds, 4 bird or bat), against 334 that do. Sam reads bar charts, month-by-month charts and tables, not specialist statistical graphics. Primary task: {discover extremes, `damaging_strikes` across `animal`, unidentified ones included}.

Stakeholder: the same coordinator. Main question: Q1, the request's first. Tone: a plain working list, names and figures only. All block docs are unconfirmed drafts, so what rests on their assumption rows is marked assumed here.

| # | Decision | Why | Instead of | Source |
|---|---|---|---|---|
| P1 | The page opens on the ranked list of animals by damaging strikes, with nothing to set first | Task: the shortlist of target animals is what Sam takes away, and the request asks for the animals that cause damage, not the ones hit most | Ranking by all strikes. Task: European starling (319 strikes, 21 damaging) would rank above Canada goose (190 strikes, 106 damaging) | doc |
| P2 | Designed for one desk session on a laptop, using only bars and a table of figures | Task: Sam picks animals from one ranking and reads how many strikes each rests on. Expressiveness: bars and columns are forms Sam already reads | A scatter of strikes against share. Effectiveness: it would show share better, but needs a log axis for 3 to 3,572 strikes and 37 labels | assumed |

## 2. Data abstraction

10,000 strike reports, 1990-01-08 to 2002-07-25, grouped by `animal` over all airports and years. 1,061 damaging. 37 animal values: 33 named (1,991 strikes, 334 damaging) and 4 unidentified (8,009 strikes, 727 damaging). 28 have at least one damaging strike. Derived: `animal`, `identified`, `strikes`, `damaging_strikes`, `damaging_share`, damage-level counts (Minor 549, Substantial 311, level not stated 201), size classes per animal. No value is missing in the fields used. Unit: strikes.

| # | Decision | Why | Instead of | Source |
|---|---|---|---|---|
| P3 | A damaging strike is any strike whose damage field is not None, every level counted once | Integrity: 201 damaged rows carry Medium, C or B, which have no place in an order, so a weighted count would invent one | Counting Substantial only. Task: it would drop 750 of the 1,061 damaging strikes, though goose and pigeon stay first and second among named animals | assumed |
| P4 | Animals are species as reported; the four unidentified values keep their own rows, bird or bat apart from medium birds | Integrity: 727 damaging strikes name no animal, and no row claims a species the report did not give | Grouping gulls. Task: Herring, Ring-billed and Laughing gull together have 39 damaging strikes and would rank third among named animals | assumed |
| P5 | All 50 airports and all years together; the years in the title are read from the rows | Task: Q1 asks which animals matter across the file. Integrity: per airport, 28 airports have no named animal with 3 or more damaging strikes | An airport filter or a period control. Details on demand: it would offer lists resting on one or two strikes | assumed |
| P6 | The 24 exact copies of a row count as separate strikes | Integrity: the file has no report ID, so nothing shows that a copy is the same event | Dropping them. Integrity: it would remove reports that may be real | assumed |

## 3. Task abstraction

Primary: T2, discover the extremes of `damaging_strikes` across `animal`, over all airports, with the unidentified part read in the same comparison. Beside it, T3: for each shortlisted animal, identify `damaging_share`, the `strikes` behind it, damage levels and size.

| # | Decision | Why | Instead of | Source |
|---|---|---|---|---|
| P7 | T2 is read from bar length and row order; T3 from the same row and its hover | Effectiveness: the extremes task gets position on one scale, the lookup gets printed figures. Eyes over memory: Sam never carries a name to a second chart | A second chart for share. Linked views: it would repeat the same names to show one figure each | assumed |

## 4. The visualization

One view: an ordered horizontal bar chart of damaging strikes per animal, a named block of ten above an unidentified block of four on one scale, with `All strikes` and `Damaging share` as number columns, and a remainder row that opens.

| # | Decision | Why | Instead of | Source |
|---|---|---|---|---|
| P8 | Horizontal bars from zero, named animals in one block above the unidentified ones, both on one scale, each ordered by damaging strikes | Effectiveness: length on a common baseline shows Canada goose at 106 against 43 for the next. Gestalt enclosure: the two blocks keep reports without a name from reading as targets. Cost: comparing a named with an unidentified bar spans the gap between the blocks | One merged ranking. Task: it would open with three rows that name no animal (428, 178, 117) | assumed |
| P9 | All strikes and damaging share as number columns in the same rows | Integrity: 59% for White-tailed deer is read with the 34 strikes it rests on. Effectiveness: one quantity is drawn, so no second scale competes with it. Cost: animals struck rarely but damaged often do not stand out | All strikes as a bar with the damaging part filled. Effectiveness: with strikes up to 3,572 the damaging parts would shrink and lose their order | assumed |
| P10 | Ten named animals, then a row 23 other animals that opens them and closes again | Overview: the ten hold 301 of the 334 named damaging strikes, and none of the other 23 has more than 6. Details on demand: no animal is lost | All 33 named rows at once. Overview: the unidentified block would fall below the window | assumed |
| P11 | Named bars blue, unidentified bars grey; the block headings name them, so there is no legend | Gestalt similarity: the hue repeats the block split. Separability: hue does not disturb length | One colour for all. Pop-out: it would make the 428 bar look like the top target | assumed |
| P12 | Each block heading carries its damaging total, 334 and 727, as a number without a bar | Task: Sam sees that most damaging strikes name no animal. Integrity: a total drawn as a bar would set the scale and flatten the animals | A KPI for the unidentified total. Gestalt proximity: the figure would sit away from the rows it sums | assumed |
| P13 | Hover on a row shows its damaging strikes as Minor, Substantial and Level not stated, plus the size class for a named animal; two sizes are written Small / Medium | Details on demand: the levels and size stay available without adding columns; T2 counts all levels alike | Stacked level segments. Effectiveness: upper segments would float on different baselines | assumed |
| P14 | Ordered by number of damaging strikes, ties by share then name, with no switch to order by share | Task: the target list is about damage done, and the share is beside every bar | A rank by share. Task: White-tailed deer (20 of 34) would lead Canada goose (106 of 190) | assumed |
| P15 | Opened rows keep the same height and the list scrolls, with the column headings held at the top | Eyes over memory: rows already read do not resize, and the headings still name the columns. Cost: the unidentified block and the axis leave the window until Sam scrolls | Shrinking all rows to fit. Effectiveness: 38 lines in a 640 px window would leave about 13 px a row | assumed |

**Upstream-fit** (against unconfirmed drafts, so assumed)

| Outer block | Still served? | Evidence |
|---|---|---|
| Domain | yes | A short list of targets ordered by damage, with the unnamed part in view. The per-airport list guessed in domain O9 is not offered |
| Persona | yes | Sorted bars and a table; the answer is on the untouched page at 1440 × 900 and at 1024 × 640 |
| Task | yes | Extremes of `damaging_strikes` over every `animal` value; T3 figures in the same rows and hover. Targeting at one airport (task O3) is not served |
| Data | yes | Counts computed from the 10,000 rows and pinned by tests; unidentified species stated as unknown |

## 5. Build

TypeScript, D3 7.9.2, the shared page kit (one panel, no title of its own, no controls, KPIs or legend), Vite single file. Model in `src/model/ranking.ts`, data read in `src/data.ts`, view in `src/charts/ranking.ts`. SVG.

| # | Decision | Why | Instead of | Source |
|---|---|---|---|---|
| P16 | The remainder row is the toggle: a click, Enter or Space opens and closes it, a chevron shows which way, and the page's Reset icon also closes it | Details on demand: the control sits where the hidden animals belong | A separate button in the title bar. Gestalt proximity: it would sit away from the rows it opens | assumed |

**Checks run**

- Tests: 8 of 8 pass (`npx vitest run q1-targets`), including the figures of the answer sentence and altered rows. Type check passes.
- Screenshots looked at (in `probe/`): default, remainder open, open and scrolled, hover, and a 1024 × 640 window. The page has no legend and no rescaling axis, so those two of the four states do not apply.
- Changed data (damage values shifted against their rows, one species turned unidentified, one renamed longer): order, block totals, remainder count, name column width and axis followed. The data file read was restored.
- Keyboard: Tab reaches the remainder row, Enter and Space toggle it, focus stays on it, Reset closes it from a scrolled list.
- Probe: 44 of 45 checks pass. The one failure, "no label is cut off" with the remainder open (88 labels), is taken as a false alarm: the listed labels are the axis ticks scrolled below the window, and `open-scrolled.png` shows the rows below the fold reachable by scrolling. The design allows the opened list to scroll. The probe prints only six of the 88, so the rest were not checked one by one.
- Probe lead: gridlines at 1.3:1 contrast, as gridlines should be.
- Strings on the start page: title, names, column headings, values, the unit; none is other text.
- Five-second test: not run here (no subagent tool); it is run separately.
- Limit: the damage levels and size class need a pointer. Keyboard users get the levels only through each row's screen-reader label.

## 6. Open

- [ ] P2: Is the reader one coordinator at a laptop who is comfortable with bars and tables only, or also patrol crews or airport managers?
- [ ] P3: Does every damage value other than None count alike (1,061), or should Substantial weigh more (311)?
- [ ] P4: Should gulls be one target (39 damaging, third among named) or stay as three species (19, 17, 3)?
- [ ] P5: One list for all 50 airports, or also per airport, where 28 have no named animal with 3 or more damaging strikes?
- [ ] P6: Are the 24 identical rows separate strikes (counted) or duplicates (to drop)?
- [ ] P7: Is the damaging count the first thing to read, with share, levels and size only beside it?
- [ ] P8: Should unidentified birds stay in their own block, or be ranked among the named animals?
- [ ] P9: Is a printed share enough, or must rarely struck, often damaged animals (Turkey vulture, 15 of 33) stand out?
- [ ] P10: Is ten the right short list (301 of 334), or five or all 33?
- [ ] P11: Are blue for named and grey for unidentified right?
- [ ] P12: Should the two block totals stay (334, 727)?
- [ ] P13: Is hover enough for damage level and size, or should either be a column?
- [ ] P14: Rank by number of damaging strikes (goose first) or by share (deer first)?
- [ ] P15: When all animals are open, is scrolling acceptable, or should all 38 lines fit at once in smaller rows?
- [ ] P16: Is clicking the remainder row clear enough as the way to see the other 23 animals?

- [ ] Sign-off (section 7) is assumed: do the four answers hold once you have used the page?

## 7. Outcome

**Assumed:** the conductor signed off in the user's place under `viz-auto`; the user has not seen the page.

| Outer block | Still served? | Evidence |
|---|---|---|
| Domain | yes | Ten named animals in order of damaging strikes, with the unnamed 727 on the same scale; a fresh reader gave the target and its figures from the screenshot alone. One airport at a time (domain O9) is not offered |
| Persona | yes (assumed) | One ranked bar chart and two number columns, inside the bar-and-table literacy the domain doc guesses; fits 1440 × 900 |
| Task | yes | T2: the extremes of damaging strikes are the top rows, unidentified rows compared on one scale |
| Data | yes | Counts and shares are computed by the tested model from the 10,000 rows; 69% of damaging strikes name no species, shown as its own block |

## 8. Link

**Assumed:** built under `viz-auto`; the user has not seen the linked page. `prototypes/link.html` holds this view and [Q2](../q2-patrols/decisions.md) as two cards, coordinated by one shared selection on `airport`, the contract's "filter, Q2 to Q1" candidate. The airport picker is the linked page's own. Picking an airport redraws Q2 and then filters this list to that airport. The page on its own is unchanged.

| # | Decision | Why | Instead of | Source |
|---|---|---|---|---|
| P17 | On the linked page the chosen airport filters this list: counts, shares, order, top ten, block totals and axis are those of the airport | Linked views: one pick answers which animals, which months and which phases. Task: the patrol plan is for one airport, so its targets sit beside its calendar. Cost: counts are small, and at 6 airports no named animal has a damaging strike | Linking by `animal`, this list to Q2. Integrity: one animal at one airport leaves too few strikes to show a season, and Q2's design holds no animal | assumed |
| P18 | A switch in this card's title row, This airport or All 50 airports, opens on This airport; All 50 airports restores this question's own list while Q2 stays on its airport | Overview: the list across the file is one click away. Task: the target list was designed over all airports | Always filtering to the airport. Task: the answer to this question's own wording, all airports together, would be gone from the page | assumed |
| P19 | The damaging-strikes axis fits the list shown, so it rescales with the airport | Effectiveness: at an airport with a handful of damaging strikes the bars still differ visibly. Cost: bar lengths cannot be compared between airports, only the printed numbers | One axis at the all-airport maximum of 428. Effectiveness: an airport's bars would be a few pixels long | assumed |

Build: `src/view.ts` now holds the page and `mount(rows, host)`, and filters when a host sets `show` to an airport name; `src/main.ts` calls it. The linked page's sources are in `prototypes/link/`.
