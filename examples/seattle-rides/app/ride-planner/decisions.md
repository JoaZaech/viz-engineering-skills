# Application decisions: Ride Planner

The two chosen prototype designs pulled into one shipped application for Dana, the volunteer ride organizer. Source legend: **doc** = settled by a block doc in `docs/` or a prototype `decisions.md`; **data** = computed from `data.csv`; **assumed** = my judgement where neither decides; **user** = the user said so.

## 0. Purpose

| # | Decision | Source |
|---|---|---|
| A1 | Product: **Ride Planner**, a single self-contained web app that helps Dana set the 2027 weekend ride calendar one December evening at a laptop. | doc |
| A2 | Persona: Dana (domain doc S1) — rides most weekends, no statistics background, plans once a year and shares one chart with ~40 members. | doc |
| A3 | Greenfield, no existing app: plain HTML/CSS/JS + D3 v7.9.0 (pinned), IBM Plex Sans, light neutral surface, cards. No framework/build step, since this is a standalone example in the repo. | user |
| A4 | Kind: **analytical with a strategic overview**. The Season screen is the strategic glance (a few KPIs, coarse monthly granularity); Month detail and the category/period filters are the analytical drill-down. | doc |
| A5 | Chosen designs (no ratings recorded, so viz-integrate's fallback 3 — "Best for" match to the main task): Q1 → **Months bars** (good days/month); Q2 → **Lengths histogram** (wet-spell length). Supporting charts ported: Q1 **Years** reliability lines, Q2 **Tomorrow** continuation line. | doc |

## 1. Flows

| # | Decision | Source |
|---|---|---|
| A6 | **Dana's critical path:** trigger (December, blocking out next year's rides) → opens the Season screen → reads the KPIs and the Months bars to pick the May–Sep core season → clicks a month to open Month detail and learn what happens when it rains there (how long spells last, whether tomorrow stays wet) → moves to the Calendar and assigns long rides to the good weekends, pencilling indoor fallbacks on the wet ones → publishes the calendar. | doc |
| A7 | The screens follow the domain story order: pick the season (Q1) → what to expect when it rains (Q2/Q4) → the planning output. Q3 (reliability) and Q5 (wettest months) are reached inside those screens, not as separate screens. | doc |

## 2. Views

| # | Decision | Source |
|---|---|---|
| A8 | **Season** (overview). Answer path: KPIs give the season's size, best and wettest month → the Months bars show the shape of the year → "is a month steady enough to commit to?" is answered by the reliability lines beside it. Layout: ranking/part-to-whole — KPI row, then main bars (1.9fr) beside the smaller reliability lines (1fr), same height. | doc |
| A9 | Months bars needed: the magnitude comparison across 12 months on aligned length (T1). Reliability lines needed: they show the per-year spread the single bar hides (T3) — the only chart that answers "can I trust the average". | doc |
| A10 | **Month detail** (entity detail of the selected month). Answer path: KPIs give that month's good days, wet days and typical wet-spell length → the Lengths histogram shows how long rain lasts here → the continuation line answers "once it's raining, is tomorrow still wet?" (the postpone-or-cancel call). Layout: two equal panels. | doc |
| A11 | Lengths histogram needed: summarizes the spell-length distribution for the month (T2). Continuation line needed: the day-by-day postpone call (T4), which the histogram does not show. Both filtered to spells touching the month; a month calendar strip was the alternative but these two answer "what happens when it rains here" more directly. | doc |
| A12 | **Calendar** (planning output). The 2027 weekend grid; each Saturday shaded by its month's expected outcome mix (a 4-segment bar). This is where the decision/action lives, so it carries no analytical chart — just the mix and the assign action. | assumed |

## 3. KPIs and drill-down

| # | Decision | Source |
|---|---|---|
| A13 | Season KPIs: **Good riding days, May–Sep** = Σ good days over May–Sep ÷ 4 = **104**, delta vs Oct–Apr (27). **Best month** = July, 22.5 good days, delta vs May–Sep average (20.9). **Wettest month** = December, 20 wet days, delta vs the driest month (July, 3). | data |
| A14 | Month-detail KPIs (for the selected month): **good days** ÷ 4 and **wet days** ÷ 4, each delta vs the monthly average (10.9 good / 13 wet); **typical wet spell** = median length of spells touching the month, with the share ≤3 days and the spell count. | data |
| A15 | Every scale domain is computed from the data with `d3.max`/`d3.median` on each redraw; nothing hard-coded. Granularity is month (the only level the planning task needs). The reliability chart keeps years apart; the bars average over 4 years. | doc |
| A16 | Drill-down: selecting a **month** (click a Season bar) highlights it, marks its column on the reliability chart, and carries to Month detail. The **category** filter (Good/Wet/Too cold/Too hot) redraws the Season bars to that outcome's days-per-month in its own colour (so Q5 "wettest months" is one click away) and dims non-matching weekends on the Calendar. Both shown as resettable chips; a Reset clears them. Charts redraw, never grey-out-only. | doc |
| A17 | Each KPI label carries an `ⓘ` with a precise definition tooltip (what counts, the formula, the reference). The data source and the four-year-average note are in the footer. | doc |

## 4. Surfaces and screens

| # | Decision | Source |
|---|---|---|
| A18 | Three screens, a top topic nav: **Season** (glance → explore), **Month detail** (explore one month), **Calendar** (decide). Topic headings only — no question text, no "Q1/Q2", no "?" heading anywhere on the page. | doc |
| A19 | Drill-across: the selected **month** carries Season → Month detail (click a bar opens that month); **month + category** persist in the shared selection across screens as chips. | doc |
| A20 | Progressive disclosure: Season (whole year) → Month detail (one month's rain behaviour) → Calendar (individual weekends). | doc |
| A21 | Consistent encoding: outcome colours from `docs/colors.md` on every screen (Good `#3f9a5b`, Wet `#3b6ea5`, Too cold `#8aa7bd`, Too hot `#e08a2e`); the length ramp `#c6d9ec…#1f4e79` on the histogram; reference `#9aa0a6`; a category keeps its colour on every screen. | doc |

## 5. Build

| # | Decision | Source |
|---|---|---|
| A22 | Build-vs-buy: **bespoke D3**. The Months bars and the filtered Lengths histogram are part of the product's value and the interaction (shared selection, drill-across, the weekend planner) is specific; a BI template would not carry the assign-a-ride action or the calendar mix. | assumed |
| A23 | Data seam: the 1,461 rows are still inlined as a compact `RAW` array `[date, precipitation, temp_max]`, but the charts keep their `draw(el)` + aggregate shape, so in production `RAW` is replaced by a fetched/queried feed without touching the draw code. | doc |
| A24 | Metrics once: `outcome` per day (Wet if precip>0, else Too cold <15°C, else Too hot >30°C, else Good), wet spells (runs of precip>0), good/wet days per month, and the spell aggregates are each derived a single time at the top of the script and imported by every chart — no metric is recomputed per chart. | doc |
| A25 | States: the default state is fully populated before any click (Season all-months, Month detail defaults to October, Calendar all weekends). Empty-safe: domains fall back to a minimum when a filter yields few rows; every month has ≥9 spells so no Month-detail chart is empty. Row-count budget is tiny (1,461 days, 204 spells, ~52 weekends) — well under the SVG limit. | assumed |

## 6. Action

| # | Decision | Source |
|---|---|---|
| A26 | Critical-path action: on the **Calendar**, clicking a weekend toggles a planned ride (a client-side state change — a planned set + a live count "N rides planned for 2027"). | user |
| A27 | In production this writes the ride to the **club's shared calendar** (the operational system), behind a server-side permission check that only the organizer can assign, and emits a trace to count later. | assumed |

## 7. Deploy and instrument

| # | Decision | Source |
|---|---|---|
| A28 | Deploy: a static page Dana opens at a URL (here, `app/ride-planner/index.html`); routing is by hash (`#season`, `#month`, `#calendar`) with `?month=` / `?cat=` presets so any state is linkable/screenshotable. | assumed |
| A29 | Instrument: emit events `screen_opened`, `month_selected`, `category_filtered`, `ride_assigned`. **Success metric:** the 2027 long rides land in the May–Sep season and rides-assigned on wet weekends carry an indoor fallback — i.e. the calendar changed versus planning by memory, not just that a chart rendered. | doc |

## 8. Open (assumed decisions to confirm)

- [ ] A12 — the Calendar shades each weekend by its **month's** 4-year outcome mix (no per-date forecast); confirm that's the right granularity for planning.
- [ ] A13/A16 — the KPI reference choices (vs Oct–Apr, vs monthly average, vs the driest month) read as "sensible references" for Dana.
- [ ] Month detail defaults to **October** when opened without a selection (a representative wet shoulder month); confirm, or default to the selected/best month.
- [ ] A27 — the production write target is the club's shared calendar with an organizer-only permission check.
- [ ] The 2012–2015 archive is treated as a typical year with no climate trend (carried from the prototypes).

## 9. Feedback

| Round | Screen | Note |
|---|---|---|
| — | — | Awaiting the user's reaction to the shipped app. |

## 10. Outcome

First integration. All three screens render cleanly in the default state and after selecting a month/category; numbers match the prototypes (104 good days May–Sep, July 22.5, December 20 wet, 204 spells / 73% ≤3 days, continuation 66/61/67/69/63/71/82%). Chosen for shipping pending the user's walkthrough.
