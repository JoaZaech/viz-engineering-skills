---
name: viz-integrate
description: >-
  Build the chosen visualizations into one application for the persona (a view per design, one shared context), place it where they work and spec how to ship it. Use after viz-prototype has a chosen design; when the user wants a dashboard or app from their charts; when an app reads as separate pages or unrelated tabs; to place a chart inside their product; or for a build-vs-buy call (Metabase, Evidence, Rill). Not for exploring chart options (viz-prototype) or the unattended end-to-end run (viz-auto).
---

# Integrate

Turn the chosen charts into one application, the **workspace**: each design stays whole in its own **view**, and the views share a **context** (what the persona has selected) so that moving between them feels like one tool. It is built for the persona's work and for [data that grows](references/views-and-linking.md#38-data-that-grows): the rows in hand are a snapshot, so the controls, wording and layout around the charts stay generic, read true and keep their size when more arrive. What production needs beyond that (live data, states, action, deployment, a success metric) is specified for the team's build.

This is Munzner's downstream validation: does the design fit the persona's flow, get used and change a decision ([visualization-blocks.md](../viz-domain/references/visualization-blocks.md)).

**The record** is `docs/visualization/application.md`, beside the other block docs. Open it before step 1 from [application-template.md](references/application-template.md) and write each result into it the moment you have it, so a reader without this conversation learns what the application is and why.

## 1. Study everything

Read, before deciding anything:
- `docs/visualization/` (block docs still in `docs/` [move there](../viz-domain/references/visualization-blocks.md) first): domain situation, data abstraction, task abstraction, every `encoding/q<n>.md`, `shared-encoding.md`, `colors.md`;
- every `prototypes/<name>/decisions.md` (a settled question's sections 1, 3, 4 and 7 are its **ticket**; section 4 holds the idioms, section 8 the link);
- `prototypes/link.html`, when there is one, as evidence of which coordination the user liked. The layout is planned fresh.

Then **look at every prototype**: screenshot its `index.html` at the persona's screen size, work one of its controls and screenshot again, and read the pictures. The docs say what was decided; only the page shows what it needs in space, what can be selected on it and what it shares with the others.

Each prototype's model (`src/model/`) moves unchanged into `app/<name>/src/metrics/`, one file per prototype ([metrics as code](references/shipping-patterns.md#3-metrics-as-code)), with its `data.ts` seam. Its charts [move unchanged](references/app-stack.md#2-d3-inside-react); the frame around them is built.

Per question take the **chosen design**, the first that exists. Any but the first is a question for the interview round below (unattended, **assumed**):
1. the combination settled in section 7 (Outcome) of its `decisions.md`;
2. the section-4 combination that matches its main task (section 3) most directly; the persona's moment of use breaks a tie, and the runner-up goes under Open;
3. none yet: run `viz-prototype` for the question, or build from its `encoding/q<n>.md`.

Then learn the target in one interview round, in the two modes of [interview.md](../viz-domain/references/interview.md) (attended, the user answers; unattended, your recommended answers stand as **assumed**):
- an existing app (framework, chart library, design tokens, sections; read `package.json` first) or greenfield;
- what else is on the screens where a chart would live;
- where the persona comes from just before;
- a place they **go to**, or an answer that **comes to them** mid-task.

A missing doc is no stop: without `task-abstraction.md`, take tasks from section 3 of each `decisions.md` and list the gap under Open; without `colors.md`, write it with `viz-encoding` step 7 from the colours in use.

Done when you have seen every chosen design on screen and noted for each what it shows, what can be selected on it and the smallest size it reads at; each persona's moment of use, decision and story order are quoted from `domain-situation.md`; and stack and entry point are recorded.

### Research what the persona works in

A "normal application" means, to the persona, what they already work in. Name it from the persona up, from the domain doc and the interview:

- **their tools**: what they open on a workday, starting with where their data comes from
- **their product**: what they make with it (an article, a report, a shift handover), and a published example of one
- **the neighbours**: other applications people in their job use on the same subject

Search the web for all three, open three to five that cover them, **screenshot and look**, working one control so the screen holds real content. From the tools, note the frame: navigation and its grouping, the controls above a chart, how time or items are picked, how one moves between charts and compares. From the product, note how a figure is stated (unit, comparison, date, source credit) and what has to leave the app to get there. Keep search terms generic: no names, project text or data from the user. Skip a site that blocks automated browsers or opens only after you accept terms or cookies, and name it in the record. Without network, say so and mark the conventions **assumed**.

Done when the record lists the tools, product example and neighbours looked at, and each convention to take or reject with its reason.

## 2. Trace the flow

Write one flow per persona:

**trigger → steps → the moment they consult the visualization → what they read → decision or action → where next**

Keep to the critical path. The domain doc orders the questions as one story; that order becomes the order of the views.

Done when each persona's flow runs from trigger to next step and every primary question is on it.

## 3. Plan, agree, build

**Plan first.** Name the [kind](references/views-and-linking.md#1-principles), then follow [views-and-linking §2–3](references/views-and-linking.md#2-the-answer-path) in order. The plan opens with the application's goal in one sentence: what the persona gets done across all the questions together. Its menu, controls and ways of working follow the conventions taken in step 1.

**Agree before building.** Attended, show the plan in a short form (goal, menu, what each view holds, what is shared, what changes from today) and grill the user on it in [interview.md](../viz-domain/references/interview.md)'s rounds, asking only what the docs and prototypes leave open. Code starts once they confirm the plan; their answers become **user** rows.

A design keeps its charts, their arrangement, its marks, channels, colours and the idioms of its `encoding/q<n>.md`. The app owns the frame: titles, navigation, the shared context, and the place and component of every control. The context needs no per-question warrant; any other added link or idiom gets its own decision row.

**Place.** Match the workspace, and anything that lives outside it, to the persona's moment:

| Surface | Task | Shape | Use when |
|---|---|---|---|
| **Workspace** | glance, then explore | full screen, linked views | they investigate things that share a time, item or category |
| **Entity detail** | explore one thing | a panel among facts about that item | the answer is about one record they navigated to |
| **Card** | glance | one message; click opens the full view | one signal among many on a crowded screen |
| **In-context panel** | decide | beside the choice it changes | the chart is the evidence for one action |
| **Report** | review, share | static, self-explaining | the reader will never open the app |
| **Alert** | notice | the deviation and its recent shape | a value crossing a line should interrupt them |

One screen is the default. A second screen holds what shares no key with the workspace or is met at a different moment; a drill-across carries the context there, and each attribute keeps its colour, mark and scale. Record each screen's surface, why it fits, and what it constrains. A chart with no nameable surface goes to `viz-iterate`.

**Build.** First decide [build vs buy](references/shipping-patterns.md#1-build-vs-buy): when the charts are standard and the value is the data, hand the tool the specs, record that, and stop. Otherwise build `app/<name>/` with shadcn/ui on [app-stack.md](references/app-stack.md); inside an existing app with its own component library, use theirs. If your skills list has no `shadcn` skill, ask the user to run `npx skills add shadcn/ui -g` before you build; unattended, build with the shadcn CLI alone and list the missing skill under Open. An unattended run always builds, and records the buy option as **assumed**. Every chart holds for [any data](../viz-encoding/references/interaction-craft.md#what-pages-share-and-what-is-their-own): names, values, units and dates only. As soon as the first view draws, give the app its [theme](references/theme.md), chosen from the colours in `colors.md`.

Done (a lone card, panel or alert skips the first two) when every chosen design is whole in its view, a selection made in one view still holds in the next, each chart pins to the [board](references/views-and-linking.md#37-the-board), the [theme](references/theme.md) is picked and recorded, the [walk](references/views-and-linking.md#36-walk-it-as-the-persona) passes, and the [build and check](references/app-stack.md#4-build-and-check) passes.

## 4. Hand off

Write the shipping spec as decision rows in the record:

- **Build vs buy**, with its reason.
- **Live data** through the [data seam](references/shipping-patterns.md#2-the-data-seam): props and row shape stay, `src/data.ts` changes.
- **Metrics once**: each derived attribute [defined in one place](references/shipping-patterns.md#3-metrics-as-code).
- **Components**: on the default stack they are the hand-off; on another framework, the [port of each chart](references/shipping-patterns.md#4-framework-handoff).
- **States and scale**: the [states the prototypes lack](references/shipping-patterns.md#5-states-and-scale) and a row budget per chart.
- **Action**: the one critical-path [action end to end](references/shipping-patterns.md#6-wiring-the-action). An action taken outside the software is named and needs no button.
- **Deploy and instrument**: where the persona reaches it, the usage events, and the **one success metric** that shows a decision changed ([pattern](references/shipping-patterns.md#7-deploy-and-instrument)).

Done when each bullet has its row. A view whose action or home stays unnamed goes to `viz-iterate`.

## 5. Close the record

Done when every section of the template is filled or marked none, Outcome says what was built, checked and left unchecked, and every **assumed** row appears in Open.

## 6. Let the user react

**Unattended** (`viz-auto` runs you): run the upstream-fit check below; the conductor's hand-back stands in for the reaction.

**Attended:** walk the user through the flow: the opening numbers, the theme beside its runners-up, each view, why each chart is there, what a selection carries to the next view, then from the spec the live data, states, action and usage event. Ask: does each view answer within five seconds; could anything go unmissed; is it where they would look, at the right size; does the spec fit how the team builds? Revise and ask again until they accept placement and spec.

In real use, an unopened view, exports to answer elsewhere or a flat metric point to the question or the data: send them to `viz-iterate` rather than adding a chart.

**Upstream-fit:** run the [check](../viz-domain/references/visualization-blocks.md#the-upstream-fit-check) on the placed views and record the answers in section 8 (Open). A failure belongs to that outer block: re-open it with `viz-iterate`.

**You are here → what to do next** (print only when the user called this skill directly). The workspace is in `app/<name>/`, its shipping spec in the record. Hand both to your build, put it in front of the persona and watch the success metric.
