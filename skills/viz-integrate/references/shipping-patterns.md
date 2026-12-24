# Shipping Patterns

How to turn a disposable D3 prototype into software that runs in a product. Each section backs the *ship* steps of [viz-integrate](../SKILL.md): the patterns are concrete, but adapt them to the stack you detect in the repo rather than forcing one.

## Contents

1. [Build vs buy](#1-build-vs-buy): when bespoke D3 earns its keep, and when a tool wins
2. [The data seam](#2-the-data-seam): replace inlined data with a live source
3. [Metrics as code](#3-metrics-as-code): define each metric once so charts can't disagree
4. [Framework handoff](#4-framework-handoff): the chart as a component in Vue, Svelte, Angular, plain JS, or a BI tool, when the team isn't on React
5. [States and scale](#5-states-and-scale): the states a product chart must survive, and the row-count budget
6. [Wiring the action](#6-wiring-the-action): turn the stubbed action into a real write
7. [Deploy and instrument](#7-deploy-and-instrument): put it where the persona is, and measure adoption

---

## 1. Build vs buy

Bespoke D3 is code someone maintains forever. An existing tool carries the rendering, interaction, auth and refresh for you, in exchange for less control over the picture. Choose by what the visualization *is for*, not by what is fun to build.

| Signal | Lean buy / configure | Lean build bespoke |
|---|---|---|
| Audience | internal, reporting, analysts | your product's own customers |
| Where the value is | the data and its freshness | the picture and its interaction |
| Encoding | a standard chart a template does well | the non-standard encoding you ran `viz-encoding` to find |
| Placement | a dashboard people go to | inside a specific product screen and flow |
| What the team wants to own | YAML / SQL / a config | a rendering layer in their own stack |

Tools worth naming, by shape: **Metabase / Looker** (point-and-click BI, internal), **Evidence / Observable Framework** (BI-as-code: Markdown or JS + SQL, git-friendly, data team owns it), **Rill** (YAML semantic layer over an OLAP engine, fast slice-and-dice), **Luzmo / Embeddable** (embedded analytics inside your app with per-tenant auth). If buy wins, hand the tool the task and encoding from `docs/visualization/task-abstraction.md` and `docs/visualization/encoding/q<n>.md`, and the metric definitions from §3 — then stop; that *is* shipping it.

## 2. The data seam

The app bundles its rows at build time through `src/data.ts` ([app-stack §3](app-stack.md#3-project-layout)). A product's data changes, so the rows must arrive from a source. Keep the chart's contract identical — the same props and the same row shape it already expects — and change only the body of `loadRows()`. That way the encoding you validated is untouched; only its supply changes.

Three shapes, pick by the stack and how fresh the data must be:

- **A file rebuilt on a schedule.** A build job runs the query, writes `data.json` (or Parquet), and the page fetches it. This is the Evidence / Observable Framework model. Simplest to operate, fresh to the last build. Good for daily/hourly reporting.
- **An API endpoint.** The chart `fetch`es `/api/<metric>?from=…&to=…&granularity=…`; a small backend runs the query. Fresh on request, carries filters and auth. Good for an app that already has a backend.
- **A query behind a thin backend / warehouse.** For large data, the backend aggregates server-side (see §5) and returns only what the chart draws. The chart never sees raw rows.

Whatever the shape, the browser receives **aggregated, chart-shaped rows**, not the raw table, and the parameters that used to be hard-coded (period, granularity, category) become query parameters. Centralize the fetch in one module so every chart gets data the same way, errors the same way, and caches the same way.

## 3. Metrics as code

Each prototype re-implements its derived attributes in its own JavaScript, so "revenue", "active user" or "good riding day" can mean subtly different things in two charts, and totals stop reconciling across granularity. Define each metric **once**, in one place the charts import, so they physically cannot disagree:

- **A SQL view or dbt model** when the data lives in a warehouse: the definition is the view; every chart queries it. dbt also tests it (not null, unique, accepted values).
- **A semantic layer** (Rill YAML, Cube, dbt's semantic models) when several tools need the same measure with correct roll-ups: you define `measure`, `dimension` and time grains once, and aggregation across day/week/month/year is handled by the layer. That is exactly the "yearly sum must equal the sum of its months" guarantee the view-linking craft otherwise asks you to check by hand (see [views-and-linking.md](views-and-linking.md#5-drill-down-and-linking)).
- **One shared module** (a `metrics.ts`) when it is a front-end-only app with no warehouse: both the chart and any KPI import `goodRidingDay(row)` and `wetSpells(rows)` from it; nothing redefines them inline.

The block docs already state these definitions in prose (`docs/visualization/data-abstraction.md`). This step makes that prose the executable single source of truth.

## 4. Framework handoff

The app is already React components on the default stack ([app-stack.md](app-stack.md)); this section is for a team on another framework, where each chart becomes a component in theirs. The division of labour is constant: **D3 owns the math — scales, shapes, axes, layout — and the framework owns the DOM and the component lifecycle.** Don't let both write to the same nodes; either let the framework render the SVG from D3-computed values, or hand D3 one empty container ref and let it own the inside. Pass the data in as props/inputs, pull colours from the product's design tokens (reuse `docs/visualization/colors.md`), and keep the prototype's `draw` logic.

- **React.** As built: [app-stack §2](app-stack.md#2-d3-inside-react). If an existing repo already uses Recharts/visx/Nivo and the encoding is standard, prefer that over raw D3.
- **Vue / Svelte.** Same split: a template element bound by `ref`/`bind:this`, draw in `onMounted`/`$effect` (Svelte 5 runes) or `watch`, redraw on prop change, tear down on destroy. Svelte's reactivity makes the "recompute scale domain from current data" rule cheap.
- **Angular.** A component with `@Input() data`, draw in `ngAfterViewInit`, redraw in `ngOnChanges`, clean up in `ngOnDestroy`.
- **Plain JS / web component.** Wrap `draw` in a custom element (`<trend-chart>`) that reads a `data` property and redraws on change; drops into any page or framework with no build.
- **Config in a BI tool** (§1 chose buy): there is no component — translate the encoding into the tool's chart config and the metric into its semantic layer, and version that config in the repo so it is reviewable like code.

Keep one place that owns selection state (`useSelection()` on the default stack), so drill-across (a click in one chart filtering another) works the same way the connected views and screens link, now across real components.

## 5. States and scale

**Real states.** On disk a chart only ever has its one dataset. In a product it has many conditions, and each is a thing to *design*, not a bug to patch. Handle at least:

- **loading** — a skeleton or spinner sized like the chart, so layout doesn't jump;
- **empty (no rows at all)** — a plain message saying so and, if useful, why (no data yet, out of range);
- **partial / filtered-to-empty** — the filter returned nothing: say which filter, offer to clear it (this is the "empty chart after a filter" the craft checklist flags);
- **error** — a failed or timed-out query shows a retry, never a raw stack trace or a blank panel;
- **stale** — show the "as of" time; if a refresh failed, say the data may be old rather than silently showing yesterday's;
- **access-denied / permissions** — the user may see only their rows, their tenant, or nothing. Enforce this **server-side** (row filters, a semantic layer's access policies), never by hiding marks in the browser; the chart just renders whatever the authorized query returns.

**Scale budget.** Inlined SVG with one node per datum is fine to roughly **10k marks**. Past that it gets slow and the page bloats:

| Rows the chart must reflect | Approach |
|---|---|
| up to ~10k | SVG as-is; recompute scale domains from the data (`d3.max`), never hard-code |
| ~10k–100k | aggregate or bin server-side and draw the aggregate; or render marks to **canvas** |
| 100k–millions | aggregate server-side so the browser gets chart-shaped rows; **WebGL** (regl/deck.gl) only if individual points must show; sample or tile for overviews |

The guiding move is almost always to **aggregate upstream**: a chart shows a shape, and a shape needs bins or summaries, not a million raw points shipped to the browser.

## 6. Wiring the action

The persona looks at the chart to *do* something; that action is the product's value and the last mile where dashboards fail, because the insight never reaches the system that acts. Wire the one action on the critical path all the way through. An action the persona takes outside the software (writing the article, briefing a team) needs no button here: name it, and measure it where it happens.

1. **Trigger** — the control the persona uses because of what they saw (a button, a row action, a filter hand-off to another screen, "create task", "adjust budget", "notify").
2. **Permission check** — can this user take this action, enforced on the server.
3. **The write** — call the operational system (your API, a ticketing tool, a workflow). Optimistic UI is fine, but confirm, and roll back visibly on failure.
4. **Record** — leave a trace (an audit row, an event) so the action is auditable and countable in §7.

If you genuinely cannot make the action real yet (the operational system isn't there), say so and ship the chart read-only *with the gap named in the app's record (`docs/visualization/application.md`)*, rather than dressing a stub as done. A permanent dead-end chart is a block-1 problem for `viz-iterate`, not a styling fix.

## 7. Deploy and instrument

**Deploy where the persona is.** From `docs/visualization/domain-situation.md`, the persona's moment of use decides the surface:

- a place they **go to** → a deployed URL (a static host for the file-rebuilt-on-schedule shape; the app's own routes for a component; the BI tool's share link for the buy path);
- an answer that **comes to them** → embedded inside the product screen they already open, or pushed as the alert/report/email their operational moment lives in.

Match the host to the stack (the app's existing deploy pipeline is usually the right answer) and keep the same auth as the rest of the product. The point is that someone named in the domain doc can reach it without you handing them a file.

**Instrument adoption**, because so far "does it work?" has only been answered by the user reacting to a mockup. Emit a few events through whatever analytics the product already has (or a tiny endpoint if none):

- `viz_opened`, `viz_filtered`, `viz_drilled`, `viz_action_taken` — with the view and the persona role.

Then name the **one success metric** that shows the thing changed a decision, not merely rendered: the share of target personas who open it weekly, the rate at which an open leads to the wired action, or the downstream outcome the domain problem was about (fewer rained-off rides, faster response to empty stations). A flat success metric is the real downstream-validation failure Munzner's loop is about, and the signal that sends the design back to `viz-iterate`.
