# Shipping Patterns

Backs [viz-integrate](../SKILL.md)'s build and hand-off steps. Adapt to the stack you detect in the repo.

## Contents

Before building, read §1. For the hand-off rows, §2, §3 and §5–§7; §4 only when the team is not on React.

1. [Build vs buy](#1-build-vs-buy)
2. [The data seam](#2-the-data-seam)
3. [Metrics as code](#3-metrics-as-code)
4. [Framework handoff](#4-framework-handoff)
5. [States and scale](#5-states-and-scale)
6. [Wiring the action](#6-wiring-the-action)
7. [Deploy and instrument](#7-deploy-and-instrument)

---

## 1. Build vs buy

| Signal | Lean buy / configure | Lean build bespoke |
|---|---|---|
| Audience | internal, reporting, analysts | your product's own customers |
| Where the value is | the data and its freshness | the picture and its interaction |
| Encoding | a standard chart a template does well | the non-standard encoding `viz-encoding` found |
| Placement | a dashboard people go to | inside a specific product screen and flow |
| What the team wants to own | YAML / SQL / a config | a rendering layer in their own stack |

Tools by shape: **Metabase / Looker** (point-and-click BI), **Evidence / Observable Framework** (BI-as-code, git-friendly), **Rill** (YAML semantic layer over an OLAP engine), **Luzmo / Embeddable** (embedded analytics with per-tenant auth). If buy wins, hand the tool the task and encoding from `docs/visualization/task-abstraction.md` and `docs/visualization/encoding/q<n>.md` and the metric definitions of §3, then stop: that is shipping it.

## 2. The data seam

Live rows change only the body of `loadRows()` in `src/data.ts` ([app-stack §3](app-stack.md#3-project-layout)); props and row shape stay. Pick by stack and freshness:

- **A file rebuilt on a schedule.** A job runs the query and writes `data.json` or Parquet; the page fetches it. Simplest; good for daily or hourly reporting.
- **An API endpoint.** `/api/<metric>?from=…&to=…&granularity=…`, a small backend running the query. Fresh on request, carries filters and auth.
- **A warehouse behind a thin backend.** For large data: aggregate server-side (§5).

In every shape the browser receives **aggregated, chart-shaped rows**, the hard-coded parameters (period, granularity, category) become query parameters, and one module does all fetching, errors and caching.

## 3. Metrics as code

Define each derived attribute **once**, where every chart imports it:

- **A SQL view or dbt model** when the data lives in a warehouse; dbt also tests it.
- **A semantic layer** (Rill, Cube, dbt semantic models) when several tools need the same measure with correct roll-ups: it handles aggregation across day/week/month/year ([views-and-linking §5](views-and-linking.md#5-drill-down-and-linking)).
- **One shared module** (`metrics/`) in a front-end-only app: chart and KPI both import it.

The prose definitions in `docs/visualization/data-abstraction.md` are what the code implements.

## 4. Framework handoff

On the default stack the app is already React components ([app-stack §2](app-stack.md#2-d3-inside-react)). On another framework each chart becomes a component there: **D3 owns the math, the framework owns the DOM and lifecycle**: render SVG from D3-computed values, or hand D3 one empty container ref; never both writing the same nodes. Data comes in as props, colours from the product's tokens (reuse `docs/visualization/colors.md`), and the prototype's `draw` logic stays.

- **React, existing repo** already on Recharts/visx/Nivo, standard encoding: prefer that over raw D3.
- **Vue / Svelte:** an element bound by `ref` / `bind:this`, draw in `onMounted` / `$effect` or `watch`, redraw on prop change, tear down on destroy.
- **Angular:** `@Input() data`, draw in `ngAfterViewInit`, redraw in `ngOnChanges`, clean up in `ngOnDestroy`.
- **Plain JS:** wrap `draw` in a custom element that redraws when its `data` property changes.
- **BI tool** (§1 chose buy): translate the encoding into its chart config and the metric into its semantic layer, versioned in the repo.

One place owns selection state (`useSelection()` on the default stack), so drill-across keeps working.

## 5. States and scale

Design at least:

- **loading:** a skeleton sized like the chart, so layout doesn't jump;
- **empty:** a plain message saying so and, if useful, why;
- **filtered to empty:** say which filter, offer to clear it;
- **error:** a retry, never a stack trace or blank panel;
- **stale:** when a refresh failed, say the data may be old;
- **access denied:** users may see only their rows, their tenant, or nothing. Enforce **server-side**, never by hiding marks in the browser.

Row budget, SVG with one node per datum:

| Rows the chart must reflect | Approach |
|---|---|
| up to ~10k | SVG as-is; recompute scale domains from the data, never hard-code |
| ~10k–100k | aggregate or bin server-side and draw the aggregate, or render marks to **canvas** |
| 100k–millions | aggregate server-side; **WebGL** (regl/deck.gl) only if individual points must show; sample or tile overviews |

## 6. Wiring the action

Wire the one action on the critical path all the way through. An action taken outside the software (writing the article, briefing a team) needs no button: name it, and measure it where it happens.

1. **Trigger:** the control the persona uses because of what they saw.
2. **Permission check**, enforced on the server.
3. **The write** to the operational system; confirm, and roll back visibly on failure.
4. **Record** an audit row or event, countable in §7.

If the action can't be real yet, ship the chart read-only *with the gap named in `docs/visualization/application.md`* rather than dressing a stub as done. A permanent dead-end chart is a block-1 problem for `viz-iterate`.

## 7. Deploy and instrument

**Deploy where the persona is**, by the moment of use in `docs/visualization/domain-situation.md`:

- a place they **go to** → a deployed URL (static host, the app's own route, the BI tool's share link);
- an answer that **comes to them** → embedded in the product screen they already open, or pushed as the alert, report or email of that moment.

Use the app's existing deploy pipeline and the product's auth, so someone named in the domain doc can reach it without being handed a file.

**Instrument adoption** through the product's analytics (or a tiny endpoint): `viz_opened`, `viz_filtered`, `viz_drilled`, `viz_action_taken`, with view and persona role. Name the **one success metric** that shows a decision changed, not merely that it rendered: share of target personas opening it weekly, rate at which an open leads to the action, or the downstream outcome of the domain problem. A flat metric sends the design back to `viz-iterate`.
