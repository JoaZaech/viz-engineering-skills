# Application decisions template

The record for the shipped application, written to `app/<name>/decisions.md`.

Start it with `# Application decisions: <product name>`, then number every decision as a table row `| A<n> | decision | source |` (source **doc**, **data**, **assumed** or **user**, as in `viz-prototype`) in these sections:

0. **Purpose** — the product, the persona, existing app or greenfield, the stack/design system, and which kind it is (strategic, analytical, operational).
1. **Flows** — per persona, trigger → steps → view consulted → what they read → decision/action → next.
2. **Views** — the layout brief per stakeholder (each fact with where it was read from); the tab order and why (story order, the tab the trigger lands on); per view, its tab name, the question it answers, the answer path, its grid (designed breakpoint, fixed or editable, each panel's span with the brief fact that placed it), and per chart why it is needed and how it links to the others; then the persona walk and its result.
3. **KPIs and drill-down** — each KPI with its formula and comparison; the granularities, the aggregation rule per measure, the default and auto-stepping granularity, and the zoom/filter behaviour.
4. **Surfaces and screens** — per view/chart its surface and why; the tab map; the drill-across (what selection carries where); the progressive-disclosure path; the shared encoding.
5. **Build** — build-vs-buy and why; the data seam and how it refreshes; each metric's single definition and what imports it; the detected stack and each chart's component; the states handled, the permission model, and the row-count budget.
6. **Action** — per critical-path view, the action, the system it writes to, and the permission check.
7. **Deploy and instrument** — where it's deployed, how the persona reaches it, the usage events, and the one success metric.
8. **Open** — every **assumed** decision as a checklist (`- [ ] A<n> …`; copy each into `docs/questions-for-user.md` too when the run was autonomous, keyed `app A<n>`), then the **Upstream-fit** answers (domain, persona, task, data; the check in [visualization-blocks.md](../../viz-domain/references/visualization-blocks.md#the-upstream-fit-check)) for the placed views.
9. **Feedback.**
10. **Outcome.**
