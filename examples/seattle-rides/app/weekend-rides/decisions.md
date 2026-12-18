# Application decisions: Weekend rides

Built unattended (`viz-auto` stage: viz-integrate steps 1-5). Nobody was available, so every judgement call is **assumed** and listed in section 8 (Open). Sources: **doc** (a block doc or a prototype's decisions.md), **data** (read from `data.csv` or the app), **assumed**, **user** (none: the user was not asked anything). Project root `examples/seattle-rides/`; the app is `app/weekend-rides/`, its single-file build `dist/index.html`.

## 0. Purpose

| # | Decision | Source |
|---|---|---|
| A1 | **Product.** "Weekend rides": a two-tab dashboard that gives a cycling club's weekend-ride coordinator the evidence for her two decisions: which months get rides (calendar) and what to promise when rain cancels a ride (rain-out rule). Data: NOAA daily weather, Seattle, 2012-01-01 to 2015-12-31, 1,461 days, bundled as `data/data.csv`. | doc |
| A2 | **Persona.** Dana (S1), 46, hospital nurse and volunteer ride coordinator of a ~60-member club; laptop at home, alone, 20-30 minutes, once or twice a year before the season and after a cancelled ride; reads bar and line charts and a calendar, nothing statistical. Sam (S2, a member who reads the published rule on a phone) gets no screen: see A13. | doc |
| A3 | **Greenfield stack.** There is no existing app, repo stack or design system to detect (the app interview was answered from the repo), so the default of app-stack.md is used: React 19 + TypeScript on Vite, D3 v7 from npm, React Grid Layout v3, Tailwind v4 with shadcn/ui (`shadcn init -d` succeeded: style base-nova, neutral theme; components copied into `src/components/ui/`: tabs, card, toggle-group, tooltip, skeleton, button), `vite-plugin-singlefile`. | assumed |
| A4 | **Kind of dashboard.** One sentence: Dana, once or twice a year at a laptop, decides which months get rides and what the rain-out rule says. It is an **analytical** tool used rarely, with the few interactions of the idiom doc (select a season, two switches), not a monitoring or leadership screen. | assumed |
| A5 | **Go-to, not comes-to.** She goes to a page (a URL or the opened file) for a planning session; the answer that "comes to" members is the published rule, outside the app (A13, A47). | assumed |
| A6 | **Entry point and neighbours.** She arrives from a bookmark or a link in the club's shared folder, with nothing else on the screen (no host product, no other sections): the dashboard is the whole page, so charts get the full width. | assumed |

## 1. Flows

| # | Decision | Source |
|---|---|---|
| A7 | **Flow 1, trigger and decision (Dana, calendar).** Trigger: a Sunday evening in February at the kitchen table, filling in next season's calendar. Decision: which months get weekend rides and how many; drop or thin out the worst months. | doc |
| A8 | **Flow 1, steps in the app.** Opens the app (lands on **Months**) → reads the three KPIs (good weekend days overall, how many months are full-schedule, how many to thin out) → reads the 12 columns in calendar order against the two dashed lines (moves a line to try her own drop line, or switches to Best to worst to read rank) → hovers a column to see its four years if a month is a "maybe" → clicks a month to pick its season → follows **Rain rule for <season> →** for the next question. | assumed |
| A9 | **Flow 2, trigger and decision (Dana, rain-out rule).** Trigger: the evening after a Saturday ride was cancelled by rain (or the same planning session, once the calendar is set). Decision: the rule, "if Saturday is cancelled we ride Sunday / we ride next weekend / no make-up", and how long to hold a free date. | doc |
| A10 | **Flow 2, steps in the app.** Lands on **Rain rule** (from the tab, or carried there by the season link) → reads the three KPIs (rain over by tomorrow, next week a good day, Sunday good after a rained-out Saturday) → reads the histogram of rainy days left and the two share bars beside the Sunday bars → picks a season on the Sunday bars (the other chart re-filters), switches Weekday to Saturday to see the 61 cases the Sunday bars count, or Split by next week to see 42 % against 32 % → writes the rule outside the app. | assumed |
| A11 | **Where Flow 2 goes next.** The rule and the calendar go to members in the club chat and shared calendar, written by Dana from the numbers on screen; see the action (A47) and the deploy (A50). | doc |
| A12 | **Story order Q1 → Q3 → Q5.** The domain story orders the questions Q1 (months), Q3 (how long does the rain last), Q5 (is Sunday good); the tabs and the panels on Rain rule follow it left to right. Q2, Q4 and Q6 are not primary (task doc ranks 4-6) and have no view; Q2's first step (the four years of a month) is the column tooltip, Q4's seasonal reading is the season filter on Q3. | doc |
| A13 | **No screen for Sam.** S2 reads only the coordinator's published rule (domain T5, task doc "Context" task and its O8: "only something done with the numbers"). The three KPI cards of Rain rule are the one headline number per branch of the rule that she copies into the chat; no second layout. | doc |

## 2. Views

### Layout brief (Dana; Sam shares none of it: A13)

| # | Fact | Read from → what it decides | Source |
|---|---|---|---|
| A14 | **Moment of use:** laptop, kitchen table, alone, 20-30 min, planning | domain doc persona row S1 → designed breakpoint `lg` (≥ 1200 px, 12 columns), laid out and checked at **1440 × 900**; KPIs and the main chart fit that first screen | doc |
| A15 | **Chart literacy:** bar and line charts and a calendar, no statistics | domain O14, task doc → at most 3 KPIs and 1-3 charts per tab; no box plots, no scores; big KPI numbers; every chart a bar or a dot on a 0-100 % or count scale | doc |
| A16 | **Questions in story order** | domain story, conductor brief → tab order Months, Rain rule; Q1 alone on the first tab (a different moment: calendar), Q3 and Q5 share the second (the same moment: after a cancellation) | doc |
| A17 | **Task ranking:** T1 first, T3 second, T5 third | task doc section 3 → the month chart is the main chart of its tab (full width, 15 rows); on Rain rule, Q3 gets the left 8 columns, Q5 the right 4 | doc |
| A18 | **Links and idioms:** one season selection over all three charts; Q3's Saturday chip is the T3↔T5 join | `docs/idioms.md` cross-view table, `shared-encoding.md`, `prototypes/link.html` → Q3 and Q5 sit side by side so a click on a Sunday bar visibly refilters Q3 in the same screen; the selection travels to the other tab in the URL | doc |
| A19 | **Chosen designs:** Q1 design 1 (columns in calendar order), Q3 design 1 (histogram + two share bars), Q5 design 1 (bars per season) | each `prototypes/<q>/decisions.md` section 8 (all three chosen unattended there) → each panel's shape and size: Q1 wide (12 columns + group names need ~1000 px), Q3 wide, Q5 narrow (4 bars, ≥ 450 px) | doc |
| A20 | **Fixed, not editable, grids.** The starting point for an analytical tab is an editable grid; here both tabs are fixed (no dragging, resizing or saved layout). | assumed |

Why A20: Dana opens the same arrangement once or twice a year, builds no reports of her own and has the same three panels every time; `docs/idioms.md` D14 also rules out anything stored in the browser, which an editable layout would need.

### Tabs, grids and panels

| # | Decision | Source |
|---|---|---|
| A21 | **Tab order and why.** **Months** first (the trigger of Flow 1 lands there: the calendar comes first in the story), **Rain rule** second (reached from the first by the season link, or directly after a cancellation). Tab names are topic names; no question text, no `Q1`/`Q3` labels anywhere on the page. | assumed |
| A22 | **Split of the link prototype's page into two tabs.** `link.html` shows all three cards at once and fits 900 px; the app asks for KPIs first, so one page would carry six numbers and three charts. Two moments (setting the calendar, applying the rule after a cancellation) become two tabs, each with its own 3 KPIs and its charts on the first screen; the shared season selection and the Saturday chip are in the URL and the header chips, so nothing is lost across the tab switch. | assumed |
| A23 | **Tab Months: answer path.** Answer: three KPIs, top-left **Good weekend days** (231 of 417, 55 %; for a selected season its own share against all seasons), then **Full-schedule months** (5 of 12) and **Thin-out months** (4 of 12). Shape: the 12 columns, four year dots per column, dashed lines at 70 % and 40 % with group names. Next question: "what does the rain rule look like for these months?" → the season link. | assumed |
| A24 | **Tab Months: grid (lg, 12 columns × rows of 30 px, gap 12 px, fixed).** `k1`, `k2`, `k3` each 4 columns × 3 rows on row 0 (KPIs first, equal width: three numbers of equal weight; the most important is left); `months` 12 × 15 below (A17: rank-1 task gets the full width and the rest of the screen). Minimum sizes: KPIs 3 × 3, chart 8 × 11 (below ~520 px wide or ~210 px high the chart renders nothing rather than clip). md (≥ 768 px, 8 columns): KPIs 3 + 3 + 2 columns, chart 8 × 15. sm (1 column): everything stacked in reading order. | assumed |
| A25 | **Tab Rain rule: answer path.** Answer: three KPIs in the order of the rule, **Rain over by tomorrow** (40 %), **Next week a good day** (36 %), **Sunday good after a rained-out Saturday** (26 %). Shape: Q3's histogram of rainy days left beside its two share bars, and Q5's four bars with the overall 26 % line. Next question: "is that the same in winter?" → pick a season (any of the two charts). | assumed |
| A26 | **Tab Rain rule: grid.** lg: KPIs 4 + 4 + 4 columns × 3 rows; `rainlength` (Q3 histogram + share bars, one panel because it is one chosen design) 8 × 15 at left; `sunday` (Q5) 4 × 15 at right: story order left to right, the 1.5 : 1 proportion `link.html` used, Q3 wider because rank 2 beats rank 3 (A17). md: KPIs 3 + 3 + 2, Q3 8 × 15, Q5 8 × 13 below it. sm: stacked. Minimums Q3 6 × 11, Q5 4 × 11. | assumed |

### Charts: why each is needed and how it links

| # | Decision | Source |
|---|---|---|
| A27 | **Months columns (Q1).** Needed: the only view that ranks all 12 months on `good_share` with the level, the break lines and the spread of the four years; without it nothing answers T1. Links: a click on a column, a month label or a season bracket selects its season (the grain is the season, a month only the handle: idioms D1); the selected season's three columns get a 2 px ink outline and bold labels and the bracket prints `65 of 106 weekend days good · 61%`; nothing is hidden, dimmed or recoloured. | doc |
| A28 | **Rain length (Q3).** Needed: the distribution of rainy days left on the 137 cancelled weekend days and, on one 0-100 % scale beside it, the two shares the rule is written from (over by tomorrow 40 %, next week good 36 %); the Saturday chip is the join to Q5. Links: the only chart whose data a selection changes: a selected season filters the 137 days to its own (51 / 35 / 12 / 39), the count axis stays at 60, a dashed ghost of the all-seasons columns stays behind, both share bars get a dashed tick at the all-seasons share and `k of n` is recomputed; the readout names the base. | doc |
| A29 | **Sunday bars (Q5).** Needed: whether "we ride Sunday instead" is a promise worth making, per season, with the case count printed (2 of 23 in winter, only 6 cases in Jun-Aug). Links: a click on a bar or a cell selects its season (ink outline and bold label; the other bars and the 26 % line stay); Q5 is always the 61 rained-out Saturdays, which is exactly what Q3's Saturday chip reduces Q3 to. | doc |
| A30 | **Idioms built** (all of `docs/idioms.md` except what it rules out): T1: the Calendar order / Best to worst switch (300 ms move, ties share a rank), the two break lines moved by drag or arrow keys with Reset lines, column tooltip with the four labelled years, season selection with focus outline and bracket readout; T3: Plain / Split by next week, Both / Saturday / Sunday chip, hover or focus detail including the seven values inside 7+, the season filter with ghost and ticks, the thin-evidence flag (under 10 days: hatch, dashed outline, "fewer than 10 days"); T5: Bars / One cell per weekend, bar and cell tooltips (the Saturday's date and why the Sunday was not good), the selection outline. Not built, as the doc says: zoom, pan, small multiples, multi-select, re-aggregation per month, filter by year. | doc |
| A31 | **Break lines survive a tab change.** The sort, the split, the cells switch, the weekday chip and the moved lines are kept in the URL with the season, so a switch of tab, a reload or a copied link keeps them. (`idioms.md` D12 says view settings survive selection and clearing; the URL makes them survive the tab too.) | assumed |
| A32 | **Controls sit in the panel header above the chart**, not under it (as prototype P32): the whole row is one Tab sequence and the chart keeps the height. The three switches are real toggle buttons (shadcn toggle group) with words Dana uses (Calendar order, Best to worst, Plain, Split by next week, Both, Saturday, Sunday, Bars, One cell per weekend). | doc |

### Deviations from the prototypes

| # | Decision | Source |
|---|---|---|
| A33 | **Season selection and the tab live in the URL hash** (`#tab=rain&season=Mar–May`), no router, so it works from `file://`, a drill-across is a link and any state is shareable. `docs/idioms.md` D14 says "no URL hash"; app-stack.md (one selection in the URL) takes precedence for the app. Still nothing in `localStorage` or any browser storage. | assumed |
| A34 | **Year-dot hover labels (interactive P28) are not carried over**; the column tooltip lists the four years, each labelled, as in `link.html` (P37). | assumed |
| A35 | **Cells mode keeps one tab stop per season** (the bottom cell, Enter selects the season) and no arrow-key walk between cells, as in `link.html` (P38); a single cell's date and reason are reachable by hover. | doc |
| A36 | **Q3's season chips are gone**: the season is set by the shared selection (a chart, or cleared by the header chip, Reset or Esc), as in `link.html` (P39). | doc |
| A37 | **Esc and Reset clear the season and the Saturday chip.** Idioms clear only the season; here the weekday chip is also a visible header chip ("Saturdays only ×") and one Reset takes both away, so a forgotten chip cannot silently shrink Q3's base. Sort, split, cells and the lines are view settings and survive Reset. | assumed |
| A38 | **Typeface.** The prototypes load IBM Plex Sans from Google Fonts; the app uses Geist (bundled by `@fontsource-variable/geist`, shadcn's default) so the file opens offline with no request. | assumed |
| A39 | **Chart text** is never under 12 px (SVG `fontSize` ≥ 12, Tailwind `text-xs` and up); the prototype's one 12.5 px size is 12 or 13 here. A key line states what a bar and a dot are (`Bar: four years together · ○ one year, left to right 2012 → 2015`), as the prototype's key did; there is no other hint text. | assumed |

### Persona walk

| # | Decision | Source |
|---|---|---|
| A40 | **Walk as Dana at 1440 × 900, both flows** (screenshots of Months and Rain rule in default and selected states): (1) Months opens with `55 %` top-left, then `5 of 12` and `4 of 12`, and the columns below, all inside the first screen without scrolling: pass. (2) The next question (the rule for these months) is one click on **Rain rule for Mar–May →** or one tab to the right, with the season already carried and shown as a header chip: pass. (3) Every linked pair is visible together: on Rain rule a click on a Sunday bar refilters the histogram and shares beside it; Months' selection shows on its own columns and on the KPIs. (4) The decision (a rule with three numbers) is read from the three KPI cards; writing it to members happens outside the app (A47, the gap is named): pass with the action gap. (5) Sam finds nothing to pass through: no second layout. **Result: passes; two fixes made in the walk:** the grid's CSS transforms made `position: fixed` tooltips appear far off-page (the tooltip is now portalled to `<body>`), and the Sunday panel's switch wrapped onto its own line next to the readout (the readout now sits inline with the switch). | assumed |

## 3. KPIs and drill-down

| # | Decision | Source |
|---|---|---|
| A41 | **KPIs, Months.** (1) *Good weekend days* = good weekend days ÷ weekend days in the selection (all seasons: 231 of 417 = 55 %; Mar-May 65 of 106 = 61 %); compared with **all seasons** when a season is selected, with nothing shown when nothing is selected (the data is four years pooled, there is no previous period to compare with and the selection is never compared with itself). (2) *Full-schedule months* = months whose printed whole percent is at or above the upper line (70 % by default), counted within the selection (5 of 12; Mar-May 1 of 3). (3) *Thin-out months* = months under the lower line (40 %; 4 of 12). Both counts follow the moved lines and name their months. Definitions in a tooltip on each label. | doc (formulas), assumed (which three) |
| A42 | **KPIs, Rain rule.** (1) *Rain over by tomorrow* = cancelled weekend days with `wet_days_left` = 1 ÷ cancelled weekend days (55 of 137 = 40 %). (2) *Next week a good day* = cancelled days whose same weekday one week later is a good riding day ÷ cancelled days that have a day a week later (49 of 136 = 36 %; 2015-12-27 has none and is left out). (3) *Sunday good after a rained-out Saturday* = weekends with a good Sunday ÷ rained-out Saturdays (16 of 61 = 26 %). (1) and (2) follow Q3's filters (season, weekday: with Saturdays 22 of 61 and 24 of 61), (3) follows the season. Each shows `k of n`, the all-seasons value in brackets when a season is selected, and "under 10 days" / "only 6 cases" when the base is thin. | doc |
| A43 | **Drill-down is by category, not time.** The data has a calendar month pooled over four years, no time axis to zoom: **no granularity switch, no brush, no auto-stepping**. Drill-down is: all seasons → one season (a click) → one month's four years (tooltip) → one weekend (the cells in Q5 with their dates). The default state is all seasons, calendar order, lines at 70 / 40, Plain, Both, Bars: every chart filled. | doc |
| A44 | **Aggregation rule per measure** (checked in `metrics.test.ts`): shares are always sum-of-part over sum-of-whole, never a mean of shares (a month is Σ good ÷ Σ weekend days over the four years; a season is the same over its days); counts add up across groups: the seasons sum to 231 of 417 good weekend days, 137 cancelled days and 61 rained-out Saturdays. A season is each day's own month's season; a weekend (Q5) is its Saturday's month's season, so one Sunday (2013-12-01) is in Dec-Feb in Q3 and with its Saturday in Sep-Nov in Q5 (idioms O8); every printed base is the real one. | data |
| A45 | **Thin evidence:** a base under 10 items gets the hatch with a dashed outline and its count in words (Jun-Aug in Q5 with 6 cases; Q3's share bars under the Saturday chip with a season in Jun-Aug; Split mode columns 4 and 6); the line is `shared-encoding.md` O2's 10. | doc |

## 4. Surfaces and screens

| # | Decision | Source |
|---|---|---|
| A46 | **Surfaces.** Both tabs are an **overview / dashboard** surface: a page she goes to (A5), glance then explore, full laptop screen, linked panels. Months: the glance is the three KPIs, the explore is the columns (constraint: the 12 columns and group names need ~1000 px width, so it never drops below the `md` layout without scrolling). Rain rule: the glance is the three KPIs, the explore is the two charts and the switches (constraint: the Q3 histogram and share bars need ~520 px; Q5 at least ~300 px wide). No entity-detail panel (nothing is a record she navigates to), no embedded card or in-context panel (nothing else on her screen), no alert (nothing monitored), and **no report or export surface is built**: the published rule is Dana's own message (A47). | assumed |
| A47 | **Information architecture and the connections.** Tab bar in story order (Months, Rain rule). **Drill-across:** the season (and the Saturday chip) travel with the tab in the URL hash; a link **Rain rule for <season> →** appears on Months when a season is selected; the header chips (`Season: Mar–May ×`, `Saturdays only ×`) and Reset show and clear the selection on every tab. **Progressive disclosure:** KPIs → chart → hover or focus detail (a month's four years, a bin's 7+ contents, a weekend's date and why Sunday failed). **Shared visual language:** `src/colors.ts` is `docs/colors.md`: Good `#2E9E6B` for good days, good Sundays and next-week-good on both tabs, Rained-out `#1D4F91` for cancelled days, Neutral for the rest, ink outline for the selection, dashed Reference-line for ghosts and ticks; the month axis is Dec → Nov and every share is 0-100 % on every screen. | doc |

## 5. Build

| # | Decision | Source |
|---|---|---|
| A48 | **Build vs buy: bespoke, and the buy alternative.** Built (an unattended run always builds). The alternative a team could choose instead is **Evidence** or **Observable Framework** (BI-as-code, data team owns it): the month bars with a KPI row are standard, and the value is the data. Bespoke earns its keep here because the picture is the product: the year dots on the bar, the movable break lines, the hatched thin-evidence flag, the ghost layer and the Saturday join between two charts are what no BI template does. If the club's tech person prefers a tool, hand it `docs/task-abstraction.md`, `docs/encoding.md` and the metric definitions in A52 and stop. | assumed |
| A49 | **Detected stack and components.** Greenfield (A3). Each chosen design is one component in `src/charts/`: `MonthColumns.tsx` (Q1), `RainLength.tsx` (Q3), `SundayBars.tsx` (Q5), with their shared SVG helpers in `common.tsx`; D3 computes scales (`scaleBand`, `scaleLinear`, `d3-array`), React renders the marks as JSX, the grid item gives the size (`useSize` over `ResizeObserver`) and one tooltip element per chart is driven by hover and focus state. One view per tab in `src/views/`, grids in `src/layouts.ts`, the selection in `src/selection.ts`. | doc |
| A50 | **The data seam and how it refreshes.** `src/data.ts` exports `loadRows()`: today it parses the bundled `data/data.csv` (`?raw` import), so the build needs no server and `dist/index.html` opens from disk against the real data. For a refresh the build team replaces only the body of `loadRows()` with a `fetch` (a file rebuilt on a schedule, or an API returning the daily rows); the charts keep their props. At four years of daily history the browser gets the raw 1,461 rows (≈ 48 KB, well under the 10 k-mark budget, no aggregation needed); with a longer history the aggregates of `metrics.ts` move to the server and the browser gets the same chart-shaped rows (month × year cells, cancelled days, Saturday cases). | data |
| A51 | **Metrics once.** Every derived attribute is defined a single time in `src/metrics.ts` and imported by the charts, the KPIs and the tests, nothing inline: good day (`precipitation < 1`, `temp_max ≥ 10`, `wind < 6`), rained out (`≥ 1 mm`), weekend day, season, month stats (month × year cells), `wet_days_left`, `spell_length`, `next_week_good`, the two shares, the Saturday cases and their reasons, thin-evidence threshold, break-line groups. `npm test` (vitest, `src/metrics.test.ts`) checks them against the documented figures: 1,461 days, 417 weekend days, 231 of 417 good, Mar-May 65 of 106, Dec-Feb 18 of 101, Jun-Aug 93 of 106, Sep-Nov 55 of 104, Mar 18 of 38, 137 cancelled days with 55 over by tomorrow and 49 of 136 next week good, bins 55 / 33 / 13 / 5 / 11 / 7 / 13, 61 Saturdays 23 / 16 / 6 / 16, 22 and 24 of 61 for Saturdays, 16 of 61 good Sundays and 2 of 23, 4 of 16, 4 of 6, 6 of 16. **4 of 4 pass.** For a warehouse the same definitions become a SQL view or dbt model the charts query. | data |
| A52 | **States handled and specified.** Built: **loading** (skeleton sized like the page), **error** (message and a Try again button, never a stack trace), **empty** (the data file has no days) and **filtered-to-empty** (a panel message if a weekday-and-season filter leaves no rows; with the real data the smallest base is 6). **Stale:** the header always prints the data range and the day count ("1 Jan 2012 to 31 Dec 2015 · 1,461 days of history, not a forecast"); with a live feed it shows the last refresh time and says "may be old" when the refresh failed. **Access-denied:** specified, not built (a single-tenant club tool): enforce row filters server-side, the charts render whatever the authorised query returns. The three charts have at most 12, 7 and 61 marks. | assumed |
| A53 | **Row-count budget.** SVG with one node per mark is fine to about 10 k marks; the three charts draw at most 12 columns plus 48 dots, 7 bins plus 2 bars (and 7 split segments), 4 bars or 61 cells. The 1,461 raw rows are never drawn. | data |
| A54 | **Accessibility and input.** Every control is a real button; marks that select or inform are focusable (`role=button` or `img` with an `aria-label` that carries the same text as the tooltip), Enter or Space selects, the break lines are `role=slider` with arrow keys, Esc clears, focus rings are the ink outline; no fact depends on hover alone. Touch not checked. | assumed |

## 6. Action

| # | Decision | Source |
|---|---|---|
| A55 | **The critical-path action is publishing the rule and the calendar to the club; it is not wired.** No operational system exists in the brief (no ride log, no club chat or calendar integration: domain O13). Shipped **read-only, with the gap named**, not a stub dressed as done. Spec for the build: **trigger** a *Share rule* button in the Rain rule header that composes the current text (the three branch numbers with `k of n`, the season, and the months at or above the full-schedule line) for Dana to review; **permission check** server-side, only the coordinator role may publish; **write** a post to the club's group chat webhook and an update to the shared calendar (or an e-mail to the member list), with a visible confirmation and a visible rollback on failure; **record** an audit row and the `viz_action_taken` event (A57). Until then Dana copies the numbers by hand. | assumed |

## 7. Deploy and instrument

| # | Decision | Source |
|---|---|---|
| A56 | **Where she reaches it.** A URL on the club's own site or shared drive behind the club's existing sign-in, a static host rebuilt when the weather file is refreshed (the "file rebuilt on a schedule" shape). Until then the checked-in `dist/index.html` opens from disk. | assumed |
| A57 | **Usage events** (through whatever analytics the host has, or a small endpoint), each with the view and the role: `viz_opened` (tab), `viz_filtered` (a season or the Saturday chip set), `viz_drilled` (the season link or a tab switch with a season carried), `viz_action_taken` (Share rule published). None are emitted by this build. | assumed |
| A58 | **The one success metric:** of the coordinator's planning sessions (an open that includes a season selection), the share that end in a published calendar or rain-out rule within 7 days (`viz_action_taken` after `viz_opened`); a flat value means the views do not change what she publishes, which sends the work back to `viz-iterate` (domain or data), not to another chart. The outcome the domain cares about (fewer wasted make-up dates) cannot be counted until a ride log exists (domain O13). | assumed |

## 8. Open

Every **assumed** decision above, as a checklist for the user (copy each into `docs/questions-for-user.md` keyed `app A<n>` when the run was autonomous). Answer "yes" or give the correction.

- [ ] A3 Greenfield: no existing app or design system, so React + TypeScript + Vite, D3 v7, React Grid Layout, Tailwind and shadcn/ui (base-nova). Is there a stack the club's helper already uses?
- [ ] A4 The dashboard is an analytical planning tool used once or twice a year, not a strategic or monitoring one.
- [ ] A5 She goes to a page for a planning session; nothing is pushed to her (no alert, email or report built).
- [ ] A6 She reaches it from a bookmark or shared-folder link, and nothing else is on the screen.
- [ ] A8 Her steps inside Months: KPIs, columns against the break lines, optional line moves or sort, tooltip for a "maybe" month, pick a season, follow the season link.
- [ ] A10 Her steps inside Rain rule: KPIs, histogram and share bars beside the Sunday bars, pick a season, the Saturday chip, Split by next week, then write the rule outside the app.
- [ ] A20 Both grids are fixed (no dragging, resizing or saved layout), although the analytical default is editable.
- [ ] A21 Tab order Months then Rain rule, with topic names and no question text on the page.
- [ ] A22 Months and Rain rule are two tabs, where `link.html` showed all three charts on one page.
- [ ] A23 Months answer path: Good weekend days first, then Full-schedule and Thin-out month counts, then the columns, then the season link.
- [ ] A24 Months grid: three KPIs 4 columns wide, the month chart 12 × 15 below (md: 3 + 3 + 2 and 8 × 15; sm stacked).
- [ ] A25 Rain rule answer path: three KPIs in the order of the rule, then the charts, then a season pick.
- [ ] A26 Rain rule grid: Q3 panel 8 columns left, Q5 panel 4 right (md: Q5 below), KPIs 4 + 4 + 4.
- [ ] A31 View settings (sort, split, cells, weekday chip, moved lines) also ride in the URL so they survive a tab switch or reload.
- [ ] A33 The tab and the season are kept in the URL hash (idioms D14 said "no URL hash"); nothing in browser storage.
- [ ] A34 The year-dot hover labels of the interactive prototype are not carried over; the column tooltip lists the four labelled years.
- [ ] A37 Esc and Reset clear both the season and the Saturday chip (idioms clear only the season).
- [ ] A38 Geist (bundled) replaces the prototypes' IBM Plex Sans so the file opens offline.
- [ ] A39 All chart text is at least 12 px; the key line under the title is kept, with no other hint text.
- [ ] A40 The persona walk and its result (passes; two fixes made during it).
- [ ] A41 The three Months KPIs: Good weekend days, Full-schedule months (70 % or more), Thin-out months (under 40 %), compared with all seasons only when a season is selected.
- [ ] A46 Both tabs are an overview/dashboard surface; no entity detail, embedded card, in-context panel, alert or report/export surface is built.
- [ ] A48 Build-vs-buy: bespoke built; the buy alternative is Evidence or Observable Framework if the team prefers a tool.
- [ ] A52 States built (loading, error with retry, empty, filtered-to-empty) and states only specified (stale refresh time, access-denied); the budget rows.
- [ ] A54 Keyboard and accessibility model (real buttons, focusable marks with labels, slider keys on the lines); touch not checked.
- [ ] A55 The action (publishing the rule and calendar to the club) is specified but not wired; the app ships read-only. Which system should it write to?
- [ ] A56 Deploy as a URL on the club's site or shared drive behind the club's sign-in, rebuilt when the weather file refreshes.
- [ ] A57 Usage events viz_opened, viz_filtered, viz_drilled, viz_action_taken (none emitted by this build).
- [ ] A58 Success metric: the share of planning sessions that end in a published calendar or rain-out rule within 7 days.

### Upstream-fit check (the placed views against the outer blocks; all four answers are **assumed**: the docs they rest on are drafts)

| Outer block | Still served? | Evidence |
|---|---|---|
| **Domain:** the question and the real need | yes | Months answers Q1's real need (months and rides per month, the drop line): the 12 shares with their break lines and the Full-schedule / Thin-out counts that move with the lines. Rain rule answers Q3's real need (which fallback to put in the rule, how long to hold a free date): the days-left histogram, "over by tomorrow 40 %" against "next week good 36 %" (the trap that the rain ending says little about next week), and Q5's per-season Sunday promise (2 of 23 in winter). Neither tab drifts to a neighbouring question; Q2, Q4, Q6 are served only as by-products (the labelled four years, the season filter) and Dana's calendar-budget need for lost weekends (Q6) has no view, as the task doc ranks it 5th. |
| **Persona:** readable in her moment of use | yes | Everything on the page is a count, a share or a number of days with its base printed (`k of n`); no distribution vocabulary, no score. Every control is a click on a mark or a switch with her own words. KPI labels carry their definition in a tooltip. Her device is the laptop the grids were designed and checked for (1440 × 900); the phone moment of Sam is not served by a screen (A13). Risk: the dashed break lines can be dragged, the one gesture she otherwise does not need (keys and Reset lines are the safety net). |
| **Task:** the right action on the right target | yes | T1 (compare and rank 12 months, then locate the break points): the columns on one fixed scale, the sort and the lines. T3 (summarize the distribution, then compare two shares): the histogram and the two bars on one 0-100 % scale. T5 (identify, then compare per season with the count): the bars, `k of n`, the 26 % line and the thin flag. No idiom turned a task into another. |
| **Data:** supports it, counts and aggregate integrity | yes | Every figure on screen was recomputed by `metrics.ts` from `data.csv` and checked against the reference table of `docs/idioms.md` (see section 10). The shares are Σ part ÷ Σ whole; the bases are printed (417, 137 / 136, 61, 6). One difference with the data card was found and kept: the card prints Aug as 0.87 and the app prints 86 % (32 of 37 = 86.49 %), the same value rounded down; nothing else differs. Four years of history is enough to see an odd year, not to quote odds; the header says "history, not a forecast". |

No outer block fails, so nothing is re-opened with `viz-iterate`.

## 9. Feedback

None yet: nobody has seen the app (unattended run). When the user has tried it, write the verdict per flow here and revise the views and this file in place: does each view answer its question within five seconds, could any chart or KPI go without being missed, does it sit where Dana looks, is the shipping spec right for how the team builds.

## 10. Outcome

Built and checked, not yet reacted to.

- **Build:** `npm run build` (type-check with `tsc -b`, then Vite) finishes with no errors; `dist/index.html` (≈ 730 kB, JS, CSS, the Geist font and `data.csv` inlined) opens from `file://` with no console error and no network request. `npm test`: 4 of 4. `npm run lint` (oxlint): no errors.
- **Numbers checked on screen** in headless Brave from `dist/index.html`, every KPI and chart label against `docs/idioms.md`'s reference table and the data card: all match (231 of 417; Dec-Feb 18 of 101, 17 of 51, 7 of 50, 2 of 23; Mar-May 65 of 106, 12 of 35, 19 of 35, 4 of 16; Jun-Aug 93 of 106, 9 of 12, 10 of 12, 4 of 6; Sep-Nov 55 of 104, 17 of 39, 13 of 39, 6 of 16; 55 of 137; 49 of 136; 16 of 61; Saturdays 61 with 23 / 16 / 6 / 16; 22 and 24 of 61).
- **Screenshots looked at:** both tabs at 1440 × 900 in the default state, with a season selected, with Saturday + Split + One cell per weekend + Dec-Feb, Months in Best to worst with Jun-Aug, a column tooltip, a Sunday-bar tooltip, a dragged break line, the drill-across link, keyboard focus on a line handle, Esc clearing, both tabs at 1000 × 760 (`md`) and 600 px (`sm`). Faults pass of views-and-linking §7: no tab over three KPIs or three charts; no question or `Q<n>` on the page; no clipped mark (every scale domain is computed from the data or fixed by contract: 0-100 %, count axis 60 = the largest bin rounded up); no wrong drill-down (no time axis); labels clear at `lg` and `md`; at `sm` (< 768 px, not the persona's device) the 12 month labels and percents touch.
- **Not done or not checked:** the action is not wired (A55); live data, deploying and instrumenting are the team's (A50, A56-A58); the loading and error states are built but were not seen on screen (the bundled data resolves at once); touch input, other browsers than Chromium (Brave) and a screen reader were not tried; no editable grid (A20).
