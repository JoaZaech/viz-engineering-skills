# Application record template

The record for the shipped application, written to `docs/visualization/application.md`.

Start it with `# Application decisions: <product name>`, then number every decision as a table row `| A<n> | decision | source |` (source **doc**, **data**, **assumed** or **user**, as in `viz-prototype`) in these sections:

0. **Purpose** — the goal in one sentence; the product, the persona, existing app or greenfield, the stack/design system; which kind it is (strategic, analytical, operational); what the persona works in (tools, product example, neighbours, any site skipped) and each convention taken or rejected.
1. **Flows** — per persona, trigger → steps → view consulted → what they read → decision/action → next.
2. **Workspace** — the layout brief per stakeholder (each fact with where it was read from); the view inventory (one row per chosen design: what it shows, what can be selected, what context it obeys, smallest readable size); each question's answer path; the context (each key, its control, how each view reads and writes it); the navigation and its headline figures; the names of menu entries and controls; the [theme](theme.md) (candidates, pick and why, contrast figures); the layout (designed screen); the board (yes or no and why; if yes, what its pins keep); why each chart is needed; then the walk and its result; then every grilling round (question, recommended answer, the user's answer).
3. **KPIs and drill-down** — each headline figure with its formula and comparison; the granularities, the aggregation rule per measure, the default and auto-stepping granularity, and the zoom/filter behaviour.
4. **Surfaces and screens** — per screen its surface and why; when there is more than one, the drill-across (what selection carries where); the shared encoding.
5. **Build** — build-vs-buy and why; the data seam and how it refreshes; each metric's single definition and what imports it; the detected stack and each chart's component; the states handled, the permission model, and the row-count budget.
6. **Action** — per critical-path view, the action, the system it writes to, and the permission check.
7. **Deploy and instrument** — where it's deployed, how the persona reaches it, the usage events, and the one success metric.
8. **Open** — every **assumed** decision as a checklist (`- [ ] A<n> …`), then the **Upstream-fit** answers (domain, persona, task, data; the check in [visualization-blocks.md](../../viz-domain/references/visualization-blocks.md#the-upstream-fit-check)) for the placed views.
9. **Feedback.**
10. **Outcome** — what was built, what was checked and how, what was not.
