---
name: viz-integrate
description: >-
  Pull the chosen visualizations together into one application and ship it as running software: the final stage of the suite, combining connecting, placing and shipping into a single skill. Select the chosen design per question and read the target app; trace each persona's user flow (trigger, the moment they consult the charts, the decision that follows); connect the charts into focused linked views (1–3 KPIs and at most three charts each, with drill-down by period, by day/week/month/year granularity and by category filter) the way a dashboard links them; place those views on the right surfaces across the product's screens (overview/dashboard, entity detail page, embedded card, in-context panel, report, alert — not everything is a dashboard) and connect the screens (navigation, drill-across shared selection, progressive disclosure, consistent encoding). Then make it real: decide build-vs-buy (bespoke D3 versus a tool like Metabase, Evidence or Rill), replace inlined data with a live data seam, define each metric once as the single source of truth, emit the charts as components in the user's own framework (React, Vue, Svelte or plain JS) and design system, handle the real states (loading, empty, error, stale, access-denied) and permissions, wire each chart's action end-to-end instead of a stub, deploy it where the real persona reaches it, and instrument adoption so you can prove it changed a decision. Use after viz-prototype has a chosen design for one or more questions, and whenever the user wants a dashboard, KPIs, an overview with drill-down, several charts that work together, a chart put into their app or product, a chart connected to live or refreshing data, turned into a real component, deployed, embedded, shared with real users, or measured for adoption, or asks where a chart should live, how screens connect, or whether to build a chart at all versus buy a BI tool.
---

**The outcome:** the visualizations you chose, pulled together into connected views and shipped as a real application the persona uses. Not a chart per question sitting on disk, but KPIs and linked charts the persona reads together and drills into, placed on the screens of the product where their work already happens, reading live data, leading to actions that do something, deployed where they can open it, and instrumented so you can tell whether it changed anything. This is the last stage of the suite: everything before it produced finished charts to react to; this turns them into one tool that ships.

It does three things, in order:
- **Connect** — combine the chosen charts into focused views: a few KPIs and the two or three charts that explain them, linked so a click in one refines the others, with drill-down by period, granularity and category.
- **Place** — put those views on the surfaces and screens the persona's flow actually takes them to, and connect the screens into one experience.
- **Ship** — make it real software: live data, the user's own framework and design system, the real states, a wired action, a deployment, and usage you can measure.

This closes Munzner's loop. The earlier blocks ran **outside-in** (domain → data/task → encoding); here you run **inside-out**, carrying the finished idioms from **block 3** (interaction: manipulate, facet, reduce — Munzner ch. 11–13) back to the **block 1** domain situation: the persona's moment of use, the decision that follows, the application they already work in. In Munzner's terms this stage is the domain situation's **downstream validation** — does the design fit the workflow, get adopted, and change a decision — which is why it doesn't end at a picture but at deployed, instrumented software. (See [visualization-blocks.md](../viz-domain/references/visualization-blocks.md).)

Detail lives in two references, and this file points into them at each step:
- [views-and-linking.md](references/views-and-linking.md): the **connect** craft — KPIs, the answer path, layout patterns, drill-down and aggregation, and the visual rules a finished view follows.
- [shipping-patterns.md](references/shipping-patterns.md): the **ship** mechanics — build-vs-buy, the data seam, metrics-as-code, framework components, states and scale, the action, deploy and instrument.

**The test:** open the deployed thing as the persona, in their moment of use, and walk their flow from the trigger to the decision.
- Within about five seconds on a view, without clicking, is the most important number the first thing you see, and do the KPIs answer that view's question? Can you get from a surprising number to the period, category or day behind it in at most two interactions?
- Does each chart earn its place — can you say in one sentence why it's there, and would anyone miss it if it were gone?
- Does the view appear at the moment the flow calls for it, on a surface sized for what the persona does there (glance, explore, decide), reached without going looking?
- Does it read today's data, and survive the real world — loading, no rows, a failed query, a user who may not see this data?
- Can they take the action right there, and does it actually do something?
- Would an engineer on this team merge the code, and can you point at a number showing someone used it?

If any answer is no, that is the work — and a wrong-fit or over-full view is a placement or question problem for an earlier block, not a styling one.

**Know what kind it is, and keep the questions off the page.** Before designing any view, decide whether the thing is strategic, analytical or operational, and remember that the domain questions decide what exists but never appear as text on the page. Both rules, and the full view craft, are in [views-and-linking.md §1](references/views-and-linking.md#1-principles).

## 1. Gather, select the chosen designs, and read the app

Read the block docs in `docs/`, every `prototypes/<name>/decisions.md`, any views already built, and `docs/colors.md`. Per question, take the **chosen design** — the first of these that exists, marking everything after the first as **assumed**:
1. the design chosen in section 8 (Outcome) of its `decisions.md`;
2. the ★ Closest design in the latest feedback round (section 7, or `docs/feedback-<folder>.md`);
3. with no rating, the design whose "Best for" in the section 4 table matches the question's main task (section 3) most directly; break ties by the persona's moment of use, and name the runner-up under Open;
4. with no prototype at all, run `viz-prototype` for it first, or build the chart from `docs/encoding.md`.

From `docs/domain-situation.md` pull, per persona, the three things this skill turns into a product: the **moment of use** (what they're doing when they need the answer), the **decision or action that follows**, and the **story order** of the questions (answering one leads to the next).

Then read the target application, in one short interview round (numbered questions, a recommended answer each, in the style of [interview.md](../viz-domain/references/interview.md)):
- **Is there an existing app**, or is it greenfield? If it exists: its framework, charting library if any, design system/tokens, and its main sections — so the charts match it. Detect what you can from `package.json` and the repo before asking.
- **What else is on the screens** where a chart would live — a chart never has the screen to itself in a real product.
- **The entry point:** where does the persona come from just before they'd see this — a home screen, a search, an email alert, a link from a colleague?
- **Go-to or comes-to:** do they want a place they *go to* (a dashboard, a report) or an answer that *comes to them* mid-task (a card, an alert, an inline panel)?

Record answers as decisions (**user**); mark what you infer **assumed**. Missing block docs don't stop you: for a missing `docs/task-abstraction.md`, take each question's tasks from section 3 of its `decisions.md` (assumed) and list the real work under Open; for a missing `docs/colors.md`, write it with `viz-encoding` step 6 from the colours the prototypes already use (assumed).

## 2. Trace the user flow

Before choosing any screen, write the **job** for each persona as a flow, because placement follows the flow, not the other way round:

**trigger → steps the persona takes → the moment they consult the visualization → what they read → the decision or action → where they go next**

Take the trigger, the moment and the action from the domain doc; fill the steps from the interview. Chain the questions: the domain situation already orders them as one story (find the empty stations, then when, then compare with nearby), so the flow moves from the view that answers one question to the one that answers the next. One persona, one flow; a second persona gets its own, and where they cross is a shared screen. Keep to the **critical path** — the one sequence that matters most — not every branch. Write each flow in `decisions.md`.

## 3. Connect the charts into views, and place them on surfaces

Now decide, per question, how the charts combine and where they live. Two moves, both driven by the flow of step 2.

**Connect into views.** Group the questions the persona explores *together in the same moment* into one **linked view**: its 1–3 KPIs, its main chart (the chosen design) and at most two supporting charts, linked so a click in one refines the others, with drill-down by period, granularity and category. Write each view's **answer path** (which numbers answer it → which chart shows the shape → what the persona asks next), pick the layout that fits the question's shape, and set the links and drill-down. The full craft — answer path, layout patterns, juxtapose vs small multiples, the drill-down and aggregation rules, and the visual rules a finished view follows — is in [views-and-linking.md](references/views-and-linking.md). Keep each chosen encoding (mark, channels, colours), adapting only what the panel and linking need (a shared scale, a highlight state), and record each change.

**Place on surfaces.** A visualization is not automatically a dashboard. Match each view or chart to the persona's moment and to whether the task there is to **glance** (is anything wrong?), **explore** (why?) or **decide** (do this now). The wrong surface wastes a good chart — a deep view where they wanted a glance goes unread; a tiny card where they needed to explore sends them to export the data elsewhere.

| Surface | Lives where | Task | Size / interaction | Use when |
|---|---|---|---|---|
| **Overview / dashboard** | a home or monitoring screen the persona goes to | glance, then explore | full screen, linked views, drill-down | they track several things and start their day here — build it as a linked view (above) and treat it as one screen of the app |
| **Entity detail** | the page of one item (a customer, a station, an order) | explore one thing | a panel among other facts about that item | the answer is about a specific record they've navigated to |
| **Embedded card / widget** | inside a list, a feed, a summary row | glance | small, one message, a sparkline or a KPI with trend; click opens the full view | the chart is one signal among many on a crowded screen |
| **In-context panel** | inside a form, a modal, a decision step | decide | shown exactly where the number changes the choice | the persona must act and the chart is the evidence for that one action |
| **Report / export** | a generated page, a PDF, a scheduled email | review, share | static, self-explaining, no interaction | the answer is passed to someone who won't open the app |
| **Alert** | a notification, a banner, an inbox | notice | minimal, the deviation and its recent shape | interrupt the persona only when a value crosses a line |

Questions explored *together* share one screen as linked views; questions the persona reaches at *different moments* go on **separate screens linked by drill-across** (click a row in the overview, its detail screen opens filtered to it). Rule of thumb: questions in the same step of the flow share a screen; questions in consecutive steps are consecutive screens. The connection engine is the same either way — one shared selection.

For each view or chart, write in `decisions.md`: its surface, why it fits this persona's moment and task, and what the surface constrains (size, interactivity, load time). A chart whose surface you can't name has no home yet — that's a flow or question gap for `viz-iterate`, not a screen to force it onto.

**Connect the screens into one product** through four connections, each recorded:
- **Information architecture** — the screens and how they're organized (a nav or sidebar), so the flow becomes something the persona can walk; name each screen and the question(s) it serves.
- **Drill-across** — a selection on one screen carries to another; the single most important thing that makes separate charts feel like one tool. Say what selection carries from where to where.
- **Progressive disclosure** — overview → detail → single record, so the persona goes deeper by moving forward, not by cramming every level onto one page.
- **Consistent visual language** — the same attribute keeps the same colour, mark and scale on every screen (reuse `docs/colors.md`); a category blue in the overview is blue on the detail page.

## 4. Decide build-vs-buy, then build it for real

The views and screens are now specified. Before building bespoke, name why bespoke earns its keep — the most productive move is often *not* to hand-build a chart, since bespoke code is a maintenance liability a tool would carry for you. See [build vs buy](references/shipping-patterns.md#1-build-vs-buy): **buy or configure** a tool (Metabase, Evidence, Rill, an embeddable) when the chart is fairly standard over tabular data and the value is the data, not the picture — hand it the task, encoding and metric specs, and stop; that *is* shipping it. **Build bespoke** when the visualization is part of the product's own value, the encoding is something no template does well, or it must live inside a specific screen and interaction.

On the build path, make it real software, not a standalone HTML file with the data frozen inside — which is what the prototypes were, and exactly why they couldn't ship. Detect the stack from the repo, then, per [shipping-patterns.md](references/shipping-patterns.md):
- **Live data** — replace the prototype's inlined data with a [data seam](references/shipping-patterns.md#2-the-data-seam): the chart keeps its `draw(el, data)` and row shape, but the rows now arrive from a file rebuilt on a schedule, an API, or a query behind a thin backend, and the period/granularity/category become parameters.
- **Metrics once** — define each derived attribute (the `outcome`, the wet spell, "good riding day") a single time, as a [SQL view, a dbt/semantic model or one shared module](references/shipping-patterns.md#3-metrics-as-code) the charts import, so the same metric can't drift between charts or fail to reconcile across granularity.
- **Components in the user's stack** — emit each chart as a [component in their framework](references/shipping-patterns.md#4-framework-handoff) (React, Vue, Svelte or plain JS) and design tokens, with D3 doing the math and the framework owning the DOM; reuse the prototype's draw logic. The linked views and drill-across of step 3 become one shared selection across real components.
- **Real states and scale** — design the [states](references/shipping-patterns.md#5-states-and-scale) the prototype never had (loading, empty, filtered-to-empty, error, stale, and access-denied/permissions enforced server-side), and give each chart a row-count budget (SVG to roughly 10k marks; aggregate server-side or move to canvas/WebGL beyond that).

## 5. Wire the real action

Every view must lead to an action; the prototype could stub it, the product can't, because the action is the value and the last mile where dashboards die — insight that never reaches the operational system changes nothing. Wire at least the one action on the critical path end to end: the trigger, a server-side permission check, the write to the operational system, and a trace you can count later (see [wiring the action](references/shipping-patterns.md#6-wiring-the-action)). A view whose action you still can't make real is a flow or question gap: hand it to `viz-iterate`, don't ship a dead end.

## 6. Deploy where the persona is, and instrument adoption

A chart on your laptop has been seen by no one in the domain doc. Deploy it where the **persona** actually is — a URL they go to, an embed inside the product they already open, or the alert/report channel their moment lives in — matched to the stack and behind the product's own auth. Then make adoption observable: emit a few usage events (opened, filtered, drilled, action taken) and name the **one success metric** that would show the thing changed a decision, not just that a chart rendered (see [deploy and instrument](references/shipping-patterns.md#7-deploy-and-instrument)). That metric is the real downstream validation, and the signal `viz-iterate` reads when a view goes unused.

## 7. Record the decisions

Write `app/<short-name>/decisions.md`: `# Application decisions: <product name>`, then rows `| A<n> | decision | source |` (source **doc**, **data**, **assumed** or **user**, as in `viz-prototype`) in sections:
0. Purpose: the product, the persona, existing app or greenfield, the stack/design system, and which kind it is (strategic, analytical, operational).
1. Flows: per persona, trigger → steps → view consulted → what they read → decision/action → next.
2. Views: per view, its tab/name, the question it answers, the answer path, the layout and why, and per chart why it is needed and how it links to the others.
3. KPIs and drill-down: each KPI with its formula and comparison; the granularities, the aggregation rule per measure, the default and auto-stepping granularity, and the zoom/filter behaviour.
4. Surfaces and screens: per view/chart its surface and why; the screen map and nav; the drill-across (what selection carries where); the progressive-disclosure path; the shared encoding.
5. Build: build-vs-buy and why; the data seam and how it refreshes; each metric's single definition and what imports it; the detected stack and each chart's component; the states handled, the permission model, and the row-count budget.
6. Action: per critical-path view, the action, the system it writes to, and the permission check.
7. Deploy and instrument: where it's deployed, how the persona reaches it, the usage events, and the one success metric.
8. Open: every **assumed** decision as a checklist.
9. Feedback.
10. Outcome.

## 8. Let the user react

Give the user the deployed URL (or how to run it in their repo), then walk them through the **flow**, not the screens in isolation: here's where the persona starts, the view they reach and what its KPIs say, why each chart is there and how a click refines the others, here's today's data and the state when a query is slow or empty, here's the action and what it writes, and here's the event that will tell us they used it. Ask, per flow: does each view answer its question within five seconds; could any chart or KPI go without being missed; does the chart appear where they'd be looking, at the right size; does it read live data they trust and survive the real states; is the component something your team would merge; can they act without leaving; and will the success metric actually tell us it mattered. When they use it for real, the warning signs are concrete now, not imagined: nobody opens a view, people export the data to answer elsewhere, the refresh breaks, a state shows raw errors, the persona can't reach the URL, or the usage events stay flat. An unused view or a flat metric is a flow or question problem, not a code one — hand off to `viz-iterate` (`viz-domain` or `viz-data-abstract`) instead of adding a chart. Revise the same code and `decisions.md` each round, and stop when it's deployed, used, and the success metric moves.

Finish with the deployed URL (or how to run it), each persona's flow in one line, and the success metric to watch. This is the last block, so there is no next skill to run: tell the user to put it in front of the real persona and watch that metric — and that when a view goes unused or the metric stays flat, that's a question or data problem to take back through `viz-iterate`, not another chart.
