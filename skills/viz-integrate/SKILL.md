---
name: viz-integrate
description: >-
  Integrate charts into one dashboard or app, with a shipping spec. Use to combine prototypes, to put a chart in the user's product, when an app reads as unrelated tabs, or to decide build vs buy (Metabase, Evidence, Rill).
---

Turn the chosen charts into one **workspace**: each design stays whole in its own **view**, and the views share a **context** (what the persona has selected). The rows in hand are a snapshot: everything around the charts holds for [data that grows](references/views-and-linking.md#38-data-that-grows).

Running unattended (under `viz-auto`, or handed over): also follow [unattended.md](../viz-domain/references/unattended.md#viz-integrate).

**The record** is `docs/visualization/application.md`. Open it before step 1 from [application-template.md](references/application-template.md) and write each result into it as you get it.

## 1. Study everything

Read `docs/visualization/` (block docs still in `docs/` [move there](../viz-domain/references/visualization-blocks.md#files-on-disk) first), every `prototypes/<name>/decisions.md` (sections 1, 3, 4, 7 are a settled question's **ticket**; 8 the link) and `prototypes/link.html` if present (which coordination the user liked; plan the layout fresh). Then **look at every prototype**: screenshot its `index.html` at the persona's screen size, work one control, screenshot again, and read the pictures for the space it needs, what can be selected and what it shares.

Each prototype's `src/model/` moves into `app/<name>/src/metrics/` with its `data.ts` seam; a definition two models share is merged into one, with its tests, and both import it. Its charts [move unchanged](references/app-stack.md#2-d3-inside-react).

Per question take the **chosen design**, the first that exists (any but the first is an interview question):
1. the combination in section 7 (Outcome) of its `decisions.md`;
2. the section-4 combination closest to its main task (section 3); the moment of use breaks a tie, the runner-up goes under Open;
3. none yet: run `viz-prototype` for it, or build from its `encoding/q<n>.md`.

Then learn the target in one round of [interview.md](../viz-domain/references/interview.md): an existing app (framework, chart library, design tokens, sections; read `package.json` first) or greenfield; what else is on those screens; where the persona comes from just before; a place they **go to** or an answer that **comes to them** mid-task.

A missing doc is no stop: without `task-abstraction.md`, take tasks from each `decisions.md` section 3 and list the gap under Open; without `colors.md`, write it with `viz-encoding` step 7 from the colours in use.

Done when every chosen design is seen and noted (what it shows, what can be selected, smallest readable size), each persona's moment of use, decision and story order are quoted from `domain-situation.md`, and stack and entry point are recorded.

### Research what the persona works in

Name **their tools** (opened on a workday, starting with the data's source), **their product** (article, report, handover; find a published example) and **the neighbours** (other applications in their job on this subject). Search the web, open three to five that cover all three, **screenshot and look**, working one control so the screen holds real content. Note the tools' frame (navigation, controls above a chart, picking time or items, comparing), how the product states a figure (unit, comparison, date, source) and what has to leave the app. Search terms stay generic: no names, project text or user data. Skip and name a site that blocks automated browsers or needs terms or cookies accepted. Without network, say so and mark the conventions **assumed**.

Done when the record lists what was looked at and each convention taken or rejected, with its reason. A site where no control could be worked was not looked at; with fewer than two, mark the conventions **assumed**.

## 2. Trace the flow

One flow per persona: **trigger → steps → the moment they consult the visualization → what they read → decision or action → where next**, critical path only. The domain doc's question order is the view order.

Done when each flow runs from trigger to next step with every primary question on it.

## 3. Plan, agree, build

**Plan.** Name the [kind](references/views-and-linking.md#1-principles), then follow [views-and-linking §2–3](references/views-and-linking.md#2-the-answer-path) in order. The plan opens with the app's goal in one sentence: what the persona gets done across all the questions. Menu, controls and ways of working follow the conventions taken in step 1.

**Agree.** Show the plan in short (goal, menu, what each view holds, what is shared, what changes from today) and grill the user in rounds on what docs and prototypes leave open. Code starts once they confirm; their answers become **user** rows.

A design keeps its charts, arrangement, marks, channels, colours and the idioms of its `encoding/q<n>.md`. The app owns the frame: titles, navigation, shared context, and each control's place and component. The context needs no per-question warrant; any other added link or idiom gets its own decision row.

**Place.** Match the workspace, and anything outside it, to the persona's moment:
- **Workspace** (full screen, linked views): they investigate things sharing a time, item or category.
- **Entity detail** (a panel among facts about an item): the answer is about one record they navigated to.
- **Card** (one message; click opens the view): one signal among many on a crowded screen.
- **In-context panel** (beside the choice it changes): the evidence for one action.
- **Report** (static, self-explaining): the reader will never open the app.
- **Alert** (the deviation and its recent shape): a value crossing a line should interrupt them.

One screen is the default; asked for a dashboard, open on an overview of every question (the [start page](references/views-and-linking.md#34-the-frame-and-navigation)). A second holds what shares no key with the workspace or is met at a different moment; a drill-across carries the context, and each attribute keeps its colour, mark and scale. Record each screen's surface, why it fits and what it constrains. A chart with no nameable surface goes to `viz-iterate`.

**Board.** When the persona needs to collect charts (keep a chosen set from several views side by side, as their own dashboard or report), read [board.md](references/board.md) before planning it. Record yes or no, with the reason.

**Build.** First [build vs buy](references/shipping-patterns.md#1-build-vs-buy): when the charts are standard and the value is the data, hand the tool the specs, record that, and stop. Otherwise build `app/<name>/` with shadcn/ui on [app-stack.md](references/app-stack.md); inside an existing app with its own component library, use theirs. If your skills list has no `shadcn` skill, ask the user to run `npx skills add shadcn/ui -g` first. Every chart holds for [any data](../viz-encoding/references/interaction-craft.md#what-pages-share-and-what-is-their-own) (read that section before you build). As soon as the first view draws, give the app its [theme](references/theme.md), chosen from `colors.md`.

Done when every chosen design is whole in its view and a selection made in one view still holds in the next, a shared filter or legend choice counting where no chart selects a mark (a lone card, panel or alert skips these two), the board works if there is one, the theme is picked and recorded, and the [walk](references/views-and-linking.md#36-walk-it-as-the-persona) and [build and check](references/app-stack.md#4-build-and-check) pass.

## 4. Hand off

Write the shipping spec for the team's build as decision rows in the record, one per bullet, each on its section of [shipping-patterns.md](references/shipping-patterns.md):
- **Build vs buy** (§1), with its reason.
- **Live data** (§2): props and row shape stay, `src/data.ts` changes.
- **Metrics once** (§3).
- **Components** (§4): on the default stack they are the hand-off; on another framework, port each chart.
- **States and scale** (§5): the states the prototypes lack, and a row budget per chart.
- **Action** (§6): the one critical-path action end to end; one taken outside the software is named and needs no button.
- **Deploy and instrument** (§7): where the persona reaches it, usage events, and the **one success metric** that shows a decision changed.

Done when each bullet has its row. A view whose action or home stays unnamed goes to `viz-iterate`.

## 5. Close the record

Done when every template section is filled or marked none, Outcome says what was built, checked and left unchecked, and every **assumed** row is in Open.

## 6. Let the user react

Run the [upstream-fit check](../viz-domain/references/visualization-blocks.md#the-upstream-fit-check) on the placed views into section 8 (Open); a failure belongs to that outer block: reopen it with `viz-iterate`.

Walk the user through the flow (opening numbers, theme beside its runners-up, each view and why each chart is there, what a selection carries, then live data, states, action, usage event). Ask: does each view answer within five seconds; could anything go unmissed; is it where they would look, at the right size; does the spec fit how the team builds? Revise until they accept placement and spec.

In real use, an unopened view, exports to answer elsewhere or a flat metric point to the question or the data: `viz-iterate`, not another chart.

Called directly, end with: the workspace is in `app/<name>/`, its spec in the record; hand both to your build, put it in front of the persona, watch the success metric.
