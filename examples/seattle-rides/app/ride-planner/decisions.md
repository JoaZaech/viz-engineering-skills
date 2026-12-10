# Application decisions: Ride Planner

The finished application (block 7, viz-integrate) for the Seattle Weekend Riders example. It pulls the chosen designs from the earlier blocks into one connected, hash-routed app that Dana uses to set the 2027 weekend calendar. Sources: **doc** (block docs in `docs/`), **data** (recomputed from `raw.json`), **assumed** (my inference, listed in §8), **user** (fixed by the example premise / the build spec).

## 0. Purpose

| # | Decision | Source |
|---|---|---|
| A0.1 | Product: **Ride Planner**, a single self-contained HTML page (D3 v7, IBM Plex Sans), no build step, no framework. | user |
| A0.2 | Persona: **Dana**, volunteer organizer of a ~40-member weekend cycling club, one December evening at a laptop, setting the 2027 calendar in ~30 min. | doc (domain-situation) |
| A0.3 | Greenfield: no existing app. The deliverable is the standalone tool itself, so the prototypes' inlined-data pattern is kept but structured behind a data seam (§5). | assumed |
| A0.4 | Three screens, one per phase of the flow, each a different **kind**: Season = **strategic** glance; Month detail = **analytical** entity detail; Calendar = **operational** decision/output. The domain questions decide what exists but never appear as text on the page (nav shows topic headings only). | doc (skill §1) |

## 1. Flows

| # | Decision | Source |
|---|---|---|
| A1.1 | **Critical path (Dana):** trigger (December, time to publish next year's rides) → open **Season** → read KPIs (104 good days May–Sep; best July; wettest Dec) and the Months bars to pick the reliable season, check the reliability lines that the average holds → click a month → **Month detail** carries that month (drill-across `?month=`), read spell lengths + Tomorrow to plan for rain → **Calendar** → pencil rides onto weekends in the good months → publish. | doc (domain story: pick the season → trust it → handle the rain → plan the backups) |
| A1.2 | One persona, one flow. Members only read the published result, so there is no second flow — a single coherent product, not one chart per audience (domain D1). | doc |

## 2. Views

| # | Decision | Source |
|---|---|---|
| A2.1 | **Season** view (overview). Answer path: KPIs say *how big and where* the season is → Months bars show *the shape* of the year (where it starts/ends, read against the 20-day rule) → reliability lines answer *can I trust it* → Dana asks *which month exactly*, clicks a bar. Layout: KPI row, then a 2-col grid (wide Months bars + narrower reliability lines). | doc (encoding T1 design A; idioms: select→linked detail) |
| A2.2 | **Month detail** view (entity detail of the selected month). Answer path: KPIs say *how good/wet this month is vs average* and *the typical wet spell* → Lengths histogram shows *the spell-length distribution touching the month* → Tomorrow line answers *if it's already rained, postpone or cancel*. Layout: KPI row, then 2-col grid (histogram + Tomorrow line). | doc (encoding T2 design A; idioms: brush→multiform) |
| A2.3 | **Calendar** view (planning output). No analytical chart — just the 2027 weekend grid, each Saturday a 4-segment `outcome` mix bar, and the assign action. This is where the decision is committed, not explored. | doc (task T1 real need: put the long rides in reliable months) |
| A2.4 | Each chart earns its place: Months bars = the season (T1); reliability lines = the only chart answering "trust the average" (T3); histogram = postpone-vs-cancel bulk (T2); Tomorrow = the same-day call (T4); calendar mix = the per-month failure split (T5/B) at the point of commitment. Nothing duplicated. | doc (task ranking) |

## 3. KPIs and drill-down

| # | Decision | Source |
|---|---|---|
| A3.1 | **Season KPIs:** Good riding days May–Sep = `Σ good4(May..Sep)` = 104 (Δ vs Oct–Apr = 28.8); Best month = argmax good4 = July (22.5); Wettest month = argmax wet4 = December (20.25). Each has an ⓘ with its exact definition/formula (native `title`). | data + doc |
| A3.2 | **Month-detail KPIs** (for the selected month): good4 (Δ vs 12-month avg 11.08), wet4 (Δ vs avg 12.98), typical wet-spell length = median of spells touching the month, with share ≤3 days and spell count. | data + doc |
| A3.3 | `good4`/`wet4` = count of Good/Wet days in a month ÷ 4 years. `outcome(day)`: precip>0→Wet; else tmax<15→Too cold; else tmax>30→Too hot; else Good. Metrics derived **once** at the top of the script; every chart reads the derived objects. | data (build spec) |
| A3.4 | Drill-down: **by category** (Good/Wet/Too cold/Too hot chips → Season bars redraw to that outcome's days/month in its own colour; Calendar dims below-average months); **by granularity** month→(per-year) via the reliability chart and month→detail via select; **period** is fixed at the 4-year pooled average (domain D4: treat 2012–2015 as one typical stretch, no trend), so there is no time-period zoom. | doc |
| A3.5 | Every scale domain comes from the data (`d3.max`/`d3.median`), nothing hard-coded; bars rescale on filter to the current series. | data (build spec) |

## 4. Surfaces and screens

| # | Decision | Source |
|---|---|---|
| A4.1 | Surfaces: Season = overview/dashboard (glance→explore); Month detail = entity-detail page of one month (explore one thing); Calendar = in-context decision surface (decide/act). | doc (surface table) |
| A4.2 | Screen map + nav: top topic nav — **Season / Month detail / Calendar** — hash-routed (`#season`, `#month`, `#calendar`). Topic headings only; no question text, no "Q1/Q2", no "?" headings. | user |
| A4.3 | **Drill-across:** selecting a month on Season (click a bar) sets `state.month`, highlights that bar, marks the month on the reliability chart (vertical line + per-year dots), and carries into Month detail via `#month?month=N` (the Month nav href is rewritten live). | doc (idioms D1) |
| A4.4 | **Progressive disclosure:** Season (all 12 months) → Month detail (one month) → Calendar (the committed weekends). Deeper by moving forward, not by cramming levels onto one page. | doc |
| A4.5 | **Consistent encoding:** one `outcome` palette (`#3f9a5b`/`#3b6ea5`/`#8aa7bd`/`#e08a2e`) and one blue length ramp on every screen, loaded once from `docs/colors.md`; never picked on the page. | doc (colors) |

## 5. Build

| # | Decision | Source |
|---|---|---|
| A5.1 | **Build, not buy:** the per-day `outcome`, wet-spell and continuation-rate derivations and the custom weekend-mix calendar are not what a Metabase/Evidence template does well, and the tool must ship as one file Dana opens with no infrastructure. | assumed |
| A5.2 | **Data seam:** `RAW` is inlined as `[date, precip, tmax]` rows (files open via `file://`, so no fetch). Kept in exactly that row shape so it can later be swapped for a NOAA feed without touching any `draw()` — each chart reads the *derived* objects, not `RAW`. | user (build spec) |
| A5.3 | **Metrics once:** `classify()`, `days`, `monthOut`, `relData`, `spells`, `cont` are computed a single time at the top and imported by every chart; the same metric cannot drift between views or granularities. | doc (shipping-patterns §3) |
| A5.4 | Each chart is a `draw(selectionEl)` reading derived data + `state` (filter/selection), so RAW↔feed and chart↔DOM are separable. Plain-JS/D3 components (no framework, per A0.1). | user |
| A5.5 | **States:** default/empty handled — every screen is fully populated before any click (Season highlights nothing, Month detail defaults to October, Calendar shows all weekends). Filtered-to-empty months draw a zero-height bar, not an error. Row budget is tiny (1,461 rows → 12 bars / 7 lines / ~52 weekends), well within SVG. Loading/error/stale/access-denied are N/A for a single static file (noted in §8). | assumed |

## 6. Action

| # | Decision | Source |
|---|---|---|
| A6.1 | Critical-path action: **assign a ride to a weekend.** Clicking a Saturday in the Calendar toggles it in a client-side `planned` Set and updates a live "Planned rides for 2027: N" count. Wired end-to-end within the single-file scope (state + re-render + count). | doc (task real need) |
| A6.2 | In a hosted version this write would go to the club's shared calendar behind the product's auth; here the operational system is the in-page planned set (the publishable output). The permission check is out of scope for a local file (noted in §8). | assumed |

## 7. Deploy and instrument

| # | Decision | Source |
|---|---|---|
| A7.1 | Deployment: the self-contained `index.html`, opened via `file://` or served statically — the "one December evening at a laptop" moment needs nothing more. | doc + assumed |
| A7.2 | Usage events to emit in a hosted version: `season_opened`, `month_selected`, `filter_applied`, `ride_assigned`. | assumed |
| A7.3 | **Success metric:** *share of long rides on the 2027 calendar that land in May–Sep* (the reliable season) vs the prior gut-planned year — the number that shows the tool changed the decision, not just that a chart rendered. | assumed |

## 8. Open (assumed decisions to confirm)

- [ ] A0.3/A5.5: greenfield single-file; loading/error/stale/access-denied states are stubbed as N/A — revisit if this is embedded in a real web app.
- [ ] A3.4: "matching" for the Calendar dim = a month's share of the filtered outcome ≥ the across-month average share. Simple and data-driven, but confirm it's the read Dana wants.
- [ ] A6.2: the ride-assign write targets an in-page set; a real deploy needs the club calendar integration + server-side permission check.
- [ ] A7.3: the success metric is proposed, not yet measured against a baseline year.
- [ ] Tomorrow/continuation line uses the **global** 204-spell continuation rate (robust), not per-month (thin). Confirm the general rule is what Dana wants on the month page.

## 9. Feedback

| Date | Who | Note | Change |
|---|---|---|---|
| 2026-12-10 | — | Initial build from the regenerated block docs; no user feedback round yet. | — |

## 10. Outcome

Shipped: `app/ride-planner/index.html` + this file. Three connected screens, one shared selection (month) and one category filter driving redraws across views, consistent `outcome` colours, a wired assign action with a live count. Self-verified headless (Playwright, `file://`): each screen loads with no console/page errors; the known KPI values appear (104 May–Sep good days, July 22.5, December 20.25, 204 spells / 73% ≤3); clicking a Season bar selects+marks the month, and a category chip redraws the bars. Next: put it in front of Dana and watch the success metric (A7.3); an unused view or a flat metric is a question/flow problem for `viz-iterate`, not another chart.
