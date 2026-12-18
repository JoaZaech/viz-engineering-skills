# Application decisions: Weekend rides

Run unattended by `viz-auto`: every row marked **assumed** is a call nobody has confirmed. All are listed again in section 8.

## 0. Purpose

| # | Decision | Source |
|---|---|---|
| A1 | Product: a two-screen planning app for the Seattle cycling club's January meeting. It answers "which months can we schedule rides in?" and "when rain cancels a ride, how long until it stops?" from four years of daily weather | doc |
| A2 | Persona: Hannah, the volunteer coordinator, on a laptop with a shared screen, reading everyday charts only; the committee watches (`docs/domain-situation.md`) | assumed |
| A3 | Kind: **strategic** (a yearly planning decision), not operational: the data is history and can't call a go/no-go for one weekend | assumed |
| A4 | Greenfield, no existing app or design system: React 19 + TypeScript on Vite, D3 v7 for scales and shapes, Tailwind 4, HashRouter, one self-contained `dist/index.html` that opens from disk (the stack in `viz-integrate/references/app-stack.md`) | assumed |
| A5 | UI primitives (Card, Segmented, Kpi) are hand-written; the shadcn CLI was not run (its `init` is interactive and the app needs three primitives) | assumed |

## 1. Flows

| # | Decision | Source |
|---|---|---|
| A6 | Flow: trigger (January planning meeting) → **Months** screen → reads the best, the weakest and how many months clear the bar → picks a month the committee argues about → **Rain dates** screen carrying that month → reads how many of its rained-out days end by tomorrow and how many last 5+ days → decision: the calendar months and the rain-date rule (next-day, next weekend or cancel) | assumed |
| A7 | The app opens on Months with nothing selected; nobody has to choose before they see an answer | assumed |

## 2. Views

| # | Decision | Source |
|---|---|---|
| A8 | **Months**: the question "which months can we count on?", answered by calendar columns of the share of good days with one dot per year, the riding-season bracket and a Calendar/Ranked toggle; the chosen design from `prototypes/q1-months` | doc |
| A9 | **Rain dates**: the question "how long until the rain stops?", answered by grouped columns (Apr–Oct vs Nov–Mar) of rained-out days by days until it stops, 5+ folded; the chosen design from `prototypes/q4-rain-wait` | doc |
| A10 | Layout: KPI row on top (three numbers answer the question before any chart is read), the chart left at two-thirds, a detail card right; the number of views is two because there are two primary tasks | assumed |
| A11 | Link: the selected month is the one shared dimension (`docs/shared-encoding.md`); it lives in the URL (`?month=3`) so a view can be bookmarked or pasted to the committee | assumed |

## 3. KPIs and drill-down

| # | Decision | Source |
|---|---|---|
| A12 | Months KPIs: **Best month** (highest share of good days, compared with the all-year share of 54 %), **Months at 75 % or more** (count and which), **Weakest month** (lowest share, same comparison). Deltas are in percentage points against the all-year share | assumed |
| A13 | The 75 % cut-off is the planner's "worth scheduling" bar; it is an invented round number and the KPI moves with it (5 of 12 at 75 %, 7 of 12 at 55 %) | assumed |
| A14 | Rain-date KPIs: dry by tomorrow after a rained-out day, Apr–Oct (52 %) and Nov–Mar (31 %, −21 pts), and the share of 5+ day waits in Nov–Mar (26 %, +20 pts against Apr–Oct) | assumed |
| A15 | Aggregation rule: shares are pooled over the four years (sum of good days ÷ sum of days, never a mean of monthly percentages); the wait is counted from every rained-out day, not once per spell | assumed |
| A16 | One granularity (month) and one drill-down: a month, then its year-by-year table; no zoom, no date range filter (the domain asks nothing below a month) | assumed |
| A17 | A month with fewer than 15 rained-out days (July has 7) shows its n and a warning "Only 7 rained-out days" instead of hiding the overlay | assumed |

## 4. Surfaces and screens

| # | Decision | Source |
|---|---|---|
| A18 | Surface: a standalone page on the laptop and shared screen, not embedded in another product; sidebar of two items, a selection chip with Reset in the top bar | assumed |
| A19 | Drill-across: "Rain dates for March →" carries the month to the second screen; "← Good days in March" carries it back. Nothing else is carried | assumed |
| A20 | Progressive disclosure: KPIs → chart → one month's detail card; the thresholds and source sit in the footer on every screen | assumed |
| A21 | Shared encoding follows `docs/colors.md`: green for good days, season gold vs grey, one highlight colour for the selected month; the same month is the same colour wherever it shows | doc |

## 5. Build

| # | Decision | Source |
|---|---|---|
| A22 | Build vs buy: **build**. Two non-standard charts (calendar columns with year dots, grouped waits with a month overlay) linked on a month; a BI tool would need both custom. The audience is one committee, so the cost is small | assumed |
| A23 | **Data seam**: `src/data.ts` `loadRows()` is the only place that reads data; today it parses the bundled `data/data.csv` (1,461 daily rows, 2012–2015). **To ship:** replace its body with a fetch of the live source (the NOAA daily series or the club's own export), keep the row shape `{date, precipitation, temp_max, wind}`, and refresh on load. Nothing else in the app knows where rows come from | doc |
| A24 | **Metrics once**: `src/metrics.ts` holds the thresholds (1 mm, 10 °C, 6 m/s, Apr–Oct), the good-day and rained-out rules, `days_until_dry`, `monthStats` and `waitStat`; every KPI, chart and table imports them, so the number on a KPI can't differ from the chart | doc |
| A25 | **States**: loading (skeleton cards), error (a notice with the message; **no retry button yet**: the live seam should add one), empty month ("No rained-out days in <month>") and thin sample (A17). A year missing from the live data is not handled. Only the loading and ready states were seen in the headless check; the error and empty states are in the code but unexercised | assumed |
| A26 | **Row budget**: 1,461 rows today; the app computes everything in the browser, which should hold to about 100 k rows (an estimate, never measured; 1,461 rows build and render instantly). Beyond that, aggregate by month on the server and send 12 + 506 records | assumed |
| A27 | Permission model: none; the data is public weather and the app has no user accounts | assumed |
| A28 | Charts are React components that render with D3 scales and shapes ("D3 computes, React renders"), sized by a `useSize` hook; text on bars carries a halo so an overlay line can't strike a label | assumed |

## 6. Action

| # | Decision | Source |
|---|---|---|
| A29 | The critical-path action is the committee's decision (the months and the rain-date rule), made in the room; the app has no write path. **Left for the user's build** if wanted: an "Export the season plan" button that writes the chosen months and the rain-date rule to the club calendar or a shared doc, with the coordinator as the only writer | assumed |

## 7. Deploy and instrument

| # | Decision | Source |
|---|---|---|
| A30 | Deploy: as a static page (the single `dist/index.html`) on the club's shared drive or any static host; the coordinator emails the link. Hosting is the user's call and was not done | assumed |
| A31 | Usage events to log if deployed: screen opened, month selected, Calendar/Ranked toggled, drill-across clicked. None are wired | assumed |
| A32 | **Success metric:** the committee settles the season's months and its rain-date rule in the January meeting itself, with no follow-up request for another chart. Measured by asking the coordinator after the meeting | assumed |

## 8. Open

Every row below is **assumed**; check it off once the user has confirmed it.

- [ ] A2 Persona and moment of use (the biggest: it drives every design)
- [ ] A3 Strategic, history-only
- [ ] A4 Greenfield React + D3 stack, single-file build
- [ ] A5 Hand-written UI primitives instead of the shadcn CLI
- [ ] A6, A7 The flow and the default screen
- [ ] A10, A11 Layout, and the month carried in the URL
- [ ] A12, A13 The three Months KPIs and the 75 % bar
- [ ] A14 The three rain-date KPIs
- [ ] A15 Pooled shares, wait counted from every rained-out day
- [ ] A16, A17 One drill-down; thin-sample threshold of 15 days
- [ ] A18–A20 Standalone surface, drill-across carries only the month
- [ ] A22 Build rather than buy
- [ ] A25, A26, A27 States, row budget, no permissions
- [ ] A28 Component approach
- [ ] A29 No write action
- [ ] A30–A32 Where it deploys, which events to log, the success metric

## 9. Feedback

None yet.

## 10. Outcome

Not shipped. Not measured.
