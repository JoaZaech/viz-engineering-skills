---
name: viz-integrate
description: >-
  Connect the chosen visualizations into one linked application, place it in the persona's workflow and write the shipping spec (connect → place → hand off; Munzner's downstream validation). Use after viz-prototype has a chosen design, or when the user wants a dashboard with KPIs and drill-down, charts linked together, a chart placed in their product, or a build-vs-buy call (Metabase, Evidence, Rill). Specifies live data, states, the action, deployment and the success metric for the team's build. Not for exploring chart options (viz-prototype) or the unattended end-to-end run (viz-auto).
---

**The outcome:** the visualizations you chose, pulled together into connected views and placed in the persona's workflow, with a clear hand-off to the team's build for the parts that are ordinary production engineering. Not a chart per question sitting on disk, but KPIs and linked charts the persona reads together and drills into, placed on the screens of the product where their work already happens — and a specification of what it takes to ship them (live data, real states, the action, deployment, a success metric) handed to the build rather than hand-coded here. This is the last stage of the suite: everything before it produced finished charts to react to; this turns them into one coordinated tool and says exactly what shipping it requires.

It does three things, in order:
- **Connect** — combine the chosen charts into focused views: a few KPIs and the charts that explain them, linked so a click in one refines the others, with drill-down by period, granularity and category. Where `viz-prototype`'s combined prototype (`index.html`) and optional linked prototype (`link.html`) already prototyped the drill-down and the cross-view coordination, carry those decisions in — don't re-invent the interaction here. Links and drill-down go only where the question's `docs/visualization/encoding/q<n>.md` names them for that task; an extra one needs its own decision row saying why (the default for a task is no idiom).
- **Place** — put those views on the surfaces and screens the persona's flow actually takes them to, and connect the screens into one experience.
- **Hand off** — name what it takes to make it real software (the data seam, single-definition metrics, framework components, the real states, the wired action, the deployment and the success metric), and hand the chosen `app/` to the team's build. The views themselves are built here as a real application in the team's framework (React + D3 by default); live data, the wired action, deploying and instrumenting are ordinary production work that this skill specifies and points at the patterns for, but does not own.

This closes Munzner's loop. The earlier blocks ran **outside-in** (domain → data/task → encoding); here you run **inside-out**, carrying the finished idioms from **block 3** (interaction: manipulate, facet, reduce — Munzner ch. 11–13) back to the **block 1** domain situation: the persona's moment of use, the decision that follows, the application they already work in. In Munzner's terms this stage is the domain situation's **downstream validation** — does the design fit the workflow, get adopted, and change a decision — which is why it doesn't end at a picture but at placed views with a shipping spec. (See [visualization-blocks.md](../viz-domain/references/visualization-blocks.md).)

Detail lives in three references, and this file points into them at each step:
- [views-and-linking.md](references/views-and-linking.md): the **connect** craft — KPIs, the answer path, the dashboard layout (tabs, grid and panels, derived from the persona and the question), drill-down and aggregation, and the visual rules a finished view follows.
- [app-stack.md](references/app-stack.md): the **build** of `app/<name>/` — the React + D3 stack on React Grid Layout, how D3 sits inside React, the project layout, the grid and the single-file build that opens from disk.
- [shipping-patterns.md](references/shipping-patterns.md): the **hand-off** mechanics the build team needs — build-vs-buy, the data seam, metrics-as-code, framework components, states and scale, the action, deploy and instrument.

**The test:** walk the persona's flow through the placed views, in their moment of use, from the trigger to the decision.
- Within about five seconds on a view, without clicking, is the most important number the first thing you see, and do the KPIs answer that view's question? Can you get from a surprising number to the period, category or day behind it in at most two interactions?
- Does each chart earn its place — can you say in one sentence why it's there, and would anyone miss it if it were gone?
- Does the view appear at the moment the flow calls for it, on a surface sized for what the persona does there (glance, explore, decide), reached without going looking?
- Does it read today's data, and survive the real world — loading, no rows, a failed query, a user who may not see this data?
- Can they take the action right there, and does it actually do something?
- Would an engineer on this team merge the code, and can you point at a number showing someone used it?

If any answer is no, that is the work — and a wrong-fit or over-full view is a placement or question problem for an earlier block, not a styling one.

**Know what kind it is, and keep the questions off the page.** Before designing any view, decide whether the thing is strategic, analytical or operational, and remember that the domain questions decide what exists but never appear as text on the page. Both rules, and the full view craft, are in [views-and-linking.md §1](references/views-and-linking.md#1-principles).

## 1. Gather, select the chosen designs, and read the app

Read the block docs in `docs/visualization/` (including each question's `docs/visualization/encoding/q<n>.md` and, for a multi-question project, the `docs/visualization/shared-encoding.md` contract), every `prototypes/<name>/decisions.md` (a settled question's sections 1, 3, 4 and 7 are its **ticket**; the idioms live in section 4, the optional link in section 8), the combined prototype `index.html` and any `prototypes/link.html` already built, any views already built, and `docs/visualization/colors.md`. The combined prototype and the optional linked prototype, where they exist, are your starting point for the drill-down and coordination — productionize them rather than specifying the interaction afresh. Each prototype is a small `src/` project whose **model** (`src/model/`) promotes to `app/<name>/src/metrics.ts` ([metrics-as-code](references/shipping-patterns.md#3-metrics-as-code)): adopt the model and the `data.ts` seam as they are, and rebuild the view as components of `app/<name>/` on the app stack. Per question, take the **chosen design** — the first of these that exists, marking everything after the first as **assumed**:
1. the combination settled in section 7 (Outcome) of its `decisions.md`;
2. with no recorded outcome, the design whose section-4 combination matches the question's main task (section 3) most directly; break ties by the persona's moment of use, and name the runner-up under Open;
3. with no prototype at all, run `viz-prototype` for it first, or build the chart from its `docs/visualization/encoding/q<n>.md`.

From `docs/visualization/domain-situation.md` pull, per persona, the three things this skill turns into a product: the **moment of use** (what they're doing when they need the answer), the **decision or action that follows**, and the **story order** of the questions (answering one leads to the next).

Then read the target application, in one short interview round (numbered questions, a recommended answer each, in the style of [interview.md](../viz-domain/references/interview.md) — attended, the user answers; unattended, you take your own recommended answer and mark it **assumed**, per its two modes):
- **Is there an existing app**, or is it greenfield? If it exists: its framework, charting library if any, design system/tokens, and its main sections — so the charts match it. Detect what you can from `package.json` and the repo before asking. Greenfield takes the stack in [app-stack.md](references/app-stack.md).
- **What else is on the screens** where a chart would live — a chart never has the screen to itself in a real product.
- **The entry point:** where does the persona come from just before they'd see this — a home screen, a search, an email alert, a link from a colleague?
- **Go-to or comes-to:** do they want a place they *go to* (a dashboard, a report) or an answer that *comes to them* mid-task (a card, an alert, an inline panel)?

Record answers as decisions (**user**); mark what you infer **assumed**. Missing block docs don't stop you: for a missing `docs/visualization/task-abstraction.md`, take each question's tasks from section 3 of its `decisions.md` (assumed) and list the real work under Open; for a missing `docs/visualization/colors.md`, write it with `viz-encoding` step 6 from the colours the prototypes already use (assumed).

Done when every question has a chosen design, each persona's moment-of-use, following decision and story order are pulled from the domain doc, and the target app's stack and entry point are recorded or marked **assumed**.

## 2. Trace the user flow

Before choosing any screen, write the **job** for each persona as a flow, because placement follows the flow, not the other way round:

**trigger → steps the persona takes → the moment they consult the visualization → what they read → the decision or action → where they go next**

Take the trigger, the moment and the action from the domain doc; fill the steps from the interview. Chain the questions: the domain situation already orders them as one story (find the empty stations, then when, then compare with nearby), so the flow moves from the view that answers one question to the one that answers the next. One persona, one flow; a second persona gets its own, and where they cross is a shared screen. Keep to the **critical path** — the one sequence that matters most — not every branch. Write each flow in `decisions.md`.

Done when each persona has one critical-path flow written, trigger to next step.

## 3. Connect the charts into views, and place them on surfaces

Now decide, per question, how the charts combine and where they live. Two moves, both driven by the flow of step 2.

**Connect into views.** Group the questions the persona explores *together in the same moment* into one **linked view**: the KPIs it needs, its main chart (the chosen design) and the supporting charts it needs, linked so a click in one refines the others, with drill-down by period, granularity and category. Write each view's **answer path** (which numbers answer it → which chart shows the shape → what the persona asks next). Then design the dashboard's layout for the persona ([views-and-linking §3](references/views-and-linking.md#3-layout)). Collect a **layout brief** per stakeholder from the user story, the domain situation, the questions, the task ranking, the idioms and the chosen prototypes. Derive the tabs, each tab's grid and its panels from that brief, then **walk** the layout as the persona until their story runs through it without a detour. Then set the links and drill-down. The full craft — answer path, layout patterns, juxtapose vs small multiples, the drill-down and aggregation rules, and the visual rules a finished view follows — is in [views-and-linking.md](references/views-and-linking.md). Keep each chosen encoding (mark, channels, colours), adapting only what the panel and linking need (a shared scale, a highlight state), and record each change.

**Place on surfaces.** A visualization is not automatically a dashboard. Match each view or chart to the persona's moment and to whether the task there is to **glance** (is anything wrong?), **explore** (why?) or **decide** (do this now). The wrong surface wastes a good chart — a deep view where they wanted a glance goes unread; a tiny card where they needed to explore sends them to export the data elsewhere.

| Surface | Lives where | Task | Size / interaction | Use when |
|---|---|---|---|---|
| **Overview / dashboard** | a home or monitoring screen the persona goes to | glance, then explore | full screen, linked views, drill-down | they track several things and start their day here — build it as a linked view (above) and treat it as one tab of the app |
| **Entity detail** | the page of one item (a customer, a station, an order) | explore one thing | a panel among other facts about that item | the answer is about a specific record they've navigated to |
| **Embedded card / widget** | inside a list, a feed, a summary row | glance | small, one message, a sparkline or a KPI with trend; click opens the full view | the chart is one signal among many on a crowded screen |
| **In-context panel** | inside a form, a modal, a decision step | decide | shown exactly where the number changes the choice | the persona must act and the chart is the evidence for that one action |
| **Report / export** | a generated page, a PDF, a scheduled email | review, share | static, self-explaining, no interaction | the answer is passed to someone who won't open the app |
| **Alert** | a notification, a banner, an inbox | notice | minimal, the deviation and its recent shape | interrupt the persona only when a value crosses a line |

Questions explored *together* share one tab as linked views; questions the persona reaches at *different moments* go on **separate tabs linked by drill-across** (click a row in the overview, its detail tab opens filtered to it). Rule of thumb: questions in the same step of the flow share a tab; questions in consecutive steps are consecutive tabs. The connection engine is the same either way — one shared selection.

For each view or chart, write in `decisions.md`: its surface, why it fits this persona's moment and task, and what the surface constrains (size, interactivity, load time). A chart whose surface you can't name has no home yet — that's a flow or question gap for `viz-iterate`, not a screen to force it onto.

**Connect the screens into one product** through four connections, each recorded:
- **Information architecture** — the dashboard's tabs, in the story order of the questions, so the flow becomes something the persona can walk; name each tab and the question(s) it serves.
- **Drill-across** — a selection on one screen carries to another; the single most important thing that makes separate charts feel like one tool. Say what selection carries from where to where.
- **Progressive disclosure** — overview → detail → single record, so the persona goes deeper by moving forward, not by cramming every level onto one page.
- **Consistent visual language** — the same attribute keeps the same colour (from `docs/visualization/colors.md`, defined in `viz-encoding` step 7), mark and scale on every screen; a category blue in the overview is blue on the detail page.

**Decide build-vs-buy before you build** ([build vs buy](references/shipping-patterns.md#1-build-vs-buy)): buy or configure a tool when the charts are standard and the value is the data (hand it the specs and stop, as in step 4); otherwise build bespoke. An unattended run always builds the default app and records the buy alternative as an **assumed** note in `decisions.md`, so there is always a `dist/index.html` to walk.

**Build the views as an app** in `app/<name>/`, on the stack and layout of [app-stack.md](references/app-stack.md): a finished dashboard where each tab is a view component, its KPI and chart panels placed on its grid from `layouts.ts`. The tab bar is the information architecture, one URL state carries the tab and the selection across a drill-across, and `colors.ts` is the shared visual language.

**Every chart fits any data.** It shows its title, names, values with units and dates, nothing else. A label on a mark is `value unit`, on marks set before the rows are read (every bar, highest, lowest, latest, selected). A highlighted area or threshold start is a rule on the loaded rows (a percentile) or a number from outside the data, never a range read off today's rows. Full rule: [interaction-craft.md](../viz-encoding/references/interaction-craft.md#what-pages-share-and-what-is-their-own).

Done when every view has its charts, links and drill-down set, every panel's place is traced to a fact in the layout brief and the persona walk passes, every view or chart has a named surface it fits, the screens are connected by nav, drill-across, progressive disclosure and shared encoding, and the app passes the build-and-check of [app-stack.md §4](references/app-stack.md#4-build-and-check).

## 4. Hand off to the build

The views, screens and placement are now specified — that is this skill's output. What remains is ordinary production engineering, which the team's build owns; this skill's job is to **specify** it clearly and hand it over, not to hand-code it. Decide build-vs-buy, then write the shipping spec as decisions in `app/<name>/decisions.md`, each pointing at the pattern that implements it in [shipping-patterns.md](references/shipping-patterns.md):

- **Build vs buy** — decided in step 3 before the build; write its reason here: why bespoke earns its keep, since the most productive move is often *not* to hand-build a chart ([build vs buy](references/shipping-patterns.md#1-build-vs-buy)). **Buy or configure** a tool (Metabase, Evidence, Rill, an embeddable) when the chart is fairly standard over tabular data and the value is the data, not the picture — hand it the task, encoding and metric specs, and stop. **Build bespoke** when the visualization is part of the product's own value, the encoding is something no template does well, or it must live inside a specific screen and interaction.
- **The shipping spec** (on the build path) — name each of these so the build can implement it; the app bundles its data at build time, so each is new work:
  - **Live data** — the [data seam](references/shipping-patterns.md#2-the-data-seam): the charts keep their props and row shape, only `src/data.ts` changes, rows arrive from a scheduled file, an API or a query, and period/granularity/category become parameters.
  - **Metrics once** — each derived attribute defined a single time as a [SQL view, dbt/semantic model or shared module](references/shipping-patterns.md#3-metrics-as-code) the charts import, so it can't drift or fail to reconcile across granularity.
  - **Components in the stack** — on the default stack the app's components are the hand-off; for a team on another framework, name the [port of each chart](references/shipping-patterns.md#4-framework-handoff), D3 still doing the math and the framework owning the DOM, the step-3 links one shared selection.
  - **Real states and scale** — the [states](references/shipping-patterns.md#5-states-and-scale) the prototype never had (loading, empty, filtered-to-empty, error, stale, access-denied), and a row-count budget per chart (SVG to ~10k marks; aggregate or move to canvas beyond that).
  - **The action** — every view leads to an action, the last mile where dashboards die; specify the one critical-path action end to end — trigger, server-side permission check, write to the operational system, a countable trace ([wiring the action](references/shipping-patterns.md#6-wiring-the-action)).
  - **Deploy and instrument** — where the persona actually reaches it (a URL, an embed, the alert/report channel), behind the product's auth; the usage events to emit; and the **one success metric** that would show the thing changed a decision, not just that a chart rendered ([deploy and instrument](references/shipping-patterns.md#7-deploy-and-instrument)). That metric is the real downstream validation, and the signal `viz-iterate` reads when a view goes unused.

A view whose action or home you still can't name is a flow or question gap, not a build task: hand it to `viz-iterate`, don't ship a dead end.

Done when build-vs-buy is decided with a reason, and the shipping spec — data seam, single-definition metrics, framework components, real states, the critical-path action and where it deploys with its one success metric — is written as decisions the build can follow.

## 5. Record the decisions

Write `app/<name>/decisions.md`, following [decisions-template.md](references/decisions-template.md): `# Application decisions: <product name>`, then decisions as `| A<n> | decision | source |` rows across its sections 0–10 (Purpose, Flows, Views, KPIs and drill-down, Surfaces and screens, Build, Action, Deploy and instrument, Open, Feedback, Outcome).

Done when every section of the template is filled or marked none, and every **assumed** decision appears in Open.

## 6. Let the user react

**Unattended** (`viz-auto` runs you): there is no one to walk through it. Skip the walk-through, run only the upstream-fit check below, and let the conductor's hand-back stand in for the reaction; every call you would have confirmed is already an **assumed** row in Open. **Attended:** walk the user through the **flow**, not the screens in isolation: here's where the persona starts, the view they reach and what its KPIs say, why each chart is there and how a click refines the others, and — from the shipping spec — where it would read live data, the states it must survive, the action it writes, and the event that would tell us they used it. Ask, per flow: does each view answer its question within five seconds; could any chart or KPI go without being missed; does the chart appear where they'd be looking, at the right size; is the placement and the shipping spec right for how your team builds. When it's built and used for real, the warning signs are concrete: nobody opens a view, people export the data to answer elsewhere, the persona can't reach it, or the usage events stay flat. An unused view or a flat metric is a flow or question problem, not a code one — hand off to `viz-iterate` (`viz-domain` or `viz-data-abstract`) instead of adding a chart. Revise the views and `decisions.md` each round, and stop when the placement and the shipping spec are right.

**Before you ship, run the [upstream-fit check](../viz-domain/references/visualization-blocks.md#the-upstream-fit-check)** on the placed views: do they still serve the outer blocks — the domain question and the real need, the persona and their moment of use, the primary tasks, the data? Record the answers in the app's `decisions.md` section 8 (Open), under the assumed rows. If any fails, the fault is in that outer block: re-open it with `viz-iterate`, don't patch it here. (This is the immediate check before shipping; the downstream check — is it actually used? — comes after, below.)

**You are here → what to do next.** This is the last block of the suite, so there is no next skill to run (print this note only when the user called this skill directly). The connected, placed views and their shipping spec are in `app/<name>/`; hand that to your build to make it real software, put it in front of the real persona, and watch the one success metric. When a view goes unused or the metric stays flat, that's a question or data problem — take it back through `viz-iterate`, not another chart.
