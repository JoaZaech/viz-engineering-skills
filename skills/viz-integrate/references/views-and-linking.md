# Connected Views and Linking

How to pull the chosen charts together into focused, linked views with KPIs and drill-down — the *connect* craft of [viz-integrate](../SKILL.md). A view answers one domain question deeply: the KPIs it needs (up to 4), the charts that explain it, as many as it needs and no more, laid out the way that question needs, and linked so a click in one refines the others. This is **block-3 idiom work** — Munzner ch. 11–13 (manipulate, facet, reduce), the interaction half of the visual-encoding/interaction block, not a production concern. It is executed here, in the integrate stage, only because it needs the finished charts: the encodings already exist; here you combine and link them.

## Contents

1. [Principles](#1-principles): simple beats complete, questions are input not content, the three kinds
2. [The answer path](#2-the-answer-path): KPIs → shape → explanation
3. [Layout](#3-layout): the dashboard's tabs, grid and panels, designed for the persona from the layout brief and walked as them
4. [Juxtapose or superimpose](#4-juxtapose-or-superimpose): several series in one chart or small multiples
5. [Drill-down and linking](#5-drill-down-and-linking): zoom, granularity, filter, shared state
6. [Craft](#6-craft): the visual rules a finished view follows
7. [Faults to catch](#7-faults-to-catch): what to screenshot and fix before showing it

---

## 1. Principles

**Simple beats complete, and read it as the persona.** The persona should grasp a view in about five seconds: the main number first, the shape of it next, with the fewest words on the page. Every added chart costs attention, and a wall of equal panels gets none of them read. Every chart in a view must earn its place by answering a part of the question the others can't. There is no fixed number: two charts that show the same thing are one too many, and detail the reader needs only sometimes opens from a mark instead of taking a panel. The same holds for KPIs: one to three per view, each a number the question asks for.

**Questions are design input, never page content.** The domain questions decide which views, KPIs and charts exist, but the page never shows them: no question as title, no `Q1`/`Q2` labels, no headline sentences with findings. Tabs and panels get short topic names ("Renewables", "Day-ahead price"). Why each chart is there, and how it connects, is written in `decisions.md` and told to the user in the walkthrough, not printed on the page. Findings change with every filter, so the page shows the data and lets the persona read it.

**Know what kind it is.** Before designing, write one sentence from the persona's moment of use in `docs/visualization/domain-situation.md`: who it is for, what decision it supports, and which kind it is. Mixing kinds makes a page that does none well:
- **Strategic:** leadership tracking a few KPIs over months or years. Fewest charts, coarse default granularity (month, quarter, year), comparisons against targets or the prior year, little interaction.
- **Analytical:** exploring why something happened. Filters, linked charts and the full drill-down of §5 earn their place here.
- **Operational:** monitoring a live process. The current state and its deviation from normal first, alerts in strong colour, the finest granularity by default, little history.

Record the kind and the sentence as a decision; if the domain doc doesn't say, mark it **assumed**.

## 2. The answer path

Before choosing any chart for a view, write its answer path in three steps:

1. **The answer:** which number(s) answer the question for the selected period? Label them on the marks; the ones no mark can carry are the view's KPIs (up to 4). Keep a KPI only if the persona would do something differently when it changed; a number that moves nobody is a vanity metric, so cut it. The most important KPI goes top left.
2. **The shape:** which chart shows how that answer comes about (over time, across categories, between two measures)? This is the view's main chart — the chosen prototype design.
3. **The explanation:** what would the persona ask next on seeing the main chart ("why is this month so high?", "which source made the difference?")? Supporting charts answer that, one per follow-up, linked to it as far as the task needs ([Links between views](../../viz-encoding/references/interaction-craft.md#links-between-views)).

For each chart, write in `decisions.md` one line on **why it is needed**: which part of the question it answers, and what it shows the others don't. Two charts that answer the same part: keep the clearer one. A chart no step needs: cut it. If two questions end up with the same charts, merge them into one view.

## 3. Layout

**The app is one finished dashboard:** a header (product name, data source and last data date, the selection chips, Reset), a tab bar with one tab per view, and under each tab a grid of panels on React Grid Layout (the mechanics are in [app-stack §3](app-stack.md#3-project-layout)).

**Design the layout for this persona.** No template fits every project. The best layout is the one that puts what this persona needs where they look first, at the moment they open it, on the screen they open it on. The tables below are starting points; the facts of the project override them. Work in four steps, and write each step in `decisions.md` section 2. The named page structures these steps choose among — single screenfit, tabbed, hierarchical drill, grouped and configurable canvas, narrative scroll — are catalogued in [dashboard-atlas §4](../../viz-encoding/references/dashboard-atlas.md#4-scaling-to-a-dashboard); the selection rules below are the source of truth for which one this persona gets.

### 3.1 The layout brief

Before placing anything, collect the facts that decide the layout into a short **layout brief**, one block per stakeholder (the primary persona first). Give each fact the place it was read from, and mark a fact no doc gives **assumed**:

| Fact | Read from | What it decides |
|---|---|---|
| **User story:** the trigger, the moment they consult it, what they read, the decision, where they go next | the flow from SKILL.md step 2 | the first tab, the tab order, where the drill-across goes |
| **Moment of use:** when, where, which device, how much time, alone or with others | the persona's S row in `docs/visualization/domain-situation.md` | the designed breakpoint, how much fits on one screen, panel density, text size for a shared or wall screen |
| **Day-to-day work and today without it:** the routine this has to fit, the tool they use now | the same S row | familiar arrangements to keep (the order of their spreadsheet's columns, the report they already read top to bottom); fixed or editable |
| **Goal and decision** | the S row and the T rows | which number is the answer (the top-left KPI) and where the action sits |
| **Chart literacy** | the S row (or **assumed**, as in viz-encoding step 1) | how many panels a tab can carry, how large they are |
| **Questions in story order, with the real need behind each** | the Q rows | which questions share a tab (the same moment) and which follow as the next tab |
| **Task ranking** | `docs/visualization/task-abstraction.md` §3 | prominence: the rank-1 primary task's chart is the main chart and gets the most room |
| **Links and idioms** | each `docs/visualization/encoding/q<n>.md` (Idioms), `decisions.md` section 4 (idioms) and 9 (link), `prototypes/link.html` and its feedback | which panels must sit side by side or share an aligned axis, because a click in one refines the other |
| **The chosen designs** | each question's combined prototype (`index.html`) | each panel's shape: the aspect ratio the chart was built at (a trend banked to 45° wants width, a ranked bar list wants height) and the smallest size at which it still reads |

A supporting stakeholder with a different moment of use (a manager who glances at the totals once a week) gets their own tab, laid out from their own brief. One who shares the primary persona's moment shares their tabs. Only make a second layout for a stakeholder when their moment differs.

### 3.2 Tabs from the user story

Each view is one tab. Order the tabs by the **story order** of the questions, so the persona's next question is the next tab. The first tab is the one the trigger lands on: the Overview when there is one (below), otherwise the first question in story order. Questions the persona explores in the same moment share a tab. A question reached at a later moment gets its own tab, and a drill-across switches tab and carries the selection. A supporting stakeholder's tab goes after the primary persona's tabs. Tab names are short topic names (§1).

**Overview tab (optional).** With three or more views, a first "Overview" tab can show one headline KPI per view, each with a small sparkline, plus at most one chart. Clicking a KPI opens its tab with the same period. Skip it when the views' own KPIs already give the overview.

### 3.3 The grid from the persona

The persona sets how each tab's grid behaves. Start from the kind (§1), then let the brief's facts override it:

| Starting point | Grid decision |
|---|---|
| **Strategic** | Few large panels and a prominent KPI row. The layout is **fixed**. |
| **Analytical** | A large main chart with its supporting panels. The layout is **editable**: the persona drags panels by their header, resizes them, and Reset layout restores the designed one. |
| **Operational** | The current state and alerts sit top left, sized for the screen it runs on. The layout is **fixed**. |

- **Designed breakpoint:** lay out the screen from the moment of use first and in full, then derive the others from it. A desk laptop means about 1440 × 900. A wall monitor read from across the room means fewer, larger panels and larger text.
- **Fixed or editable:** follows the day-to-day work. A persona who builds their own reports gets an editable grid. One who opens the same screen every morning, or reads it with others, gets a fixed grid, so everyone sees the same arrangement.
- **Density:** follows literacy and time. A lay persona, or one with a minute between tasks, gets fewer and larger panels with the KPIs as big numbers.

### 3.4 Panels from the question and the prototypes

Within a tab, the question's shape gives the starting arrangement on the 12-column grid. The brief then adjusts it: the rank-1 task's chart gets the most room, linked panels sit next to each other with their shared axis aligned, and each panel takes the shape its prototype was built at. When `link.html` already arranged these charts and the feedback liked it, start from that arrangement. Each tab gets the arrangement that fits its question, so tabs look different. A grid of equal tiles is the shape of no question.

| Question shape | Layout | Grid (12 columns, at the designed breakpoint) | Charts and how they connect |
|---|---|---|---|
| How did X change, is it higher than before? | **Trend + comparison** | the trend 12 wide, the comparison below it 6–12 wide | The trend shows the path; the comparison (period vs reference, before vs after) shows the size of the change. Brushing the trend sets the period the comparison uses. |
| What is X made of, what drives the change? | **Part-to-whole** | the composition 8 wide beside the breakdown 4 wide | The composition shows how the mix shifts; the breakdown ranks the parts for the selected period. Clicking a category highlights it over time; brushing time updates the breakdown. |
| Where or who is highest? | **Ranking + detail** | the ranking 5 wide beside the detail 7 wide | The ranking finds the top items; the detail shows how the selected one behaved. The top item is pre-selected. |
| Does A go with B? | **Relation** | the scatter 6 wide beside A and B stacked, each 6 wide and half its height | The scatter shows the relationship; the time series show when it holds. Brushing points in either highlights the same days in the other. |
| When do extremes happen? | **Events** | the chart 12 wide above the event table 12 wide | The chart shows when events cluster; the table gives the exact values of the selected ones. |

KPIs, when the view needs any, form one group with the most important first, next to the chart they sum up. The main chart goes where the eye starts (top or left) and gets the most room. The tab's KPIs and its main chart fit in the first screen at the designed breakpoint. Combine or adapt the patterns when a question needs it. For every panel, record its span and the fact from the brief that put it there.

### 3.5 Walk it as the persona

Before building, test the layout against the user story by walking it as the persona, in their moment of use, on their device. The layout passes when:

- the trigger lands on the first tab, and the first thing their eye meets there is the number that answers their question;
- each next question in the story is either on the same tab, in the next panel the eye reaches, or one tab to the right;
- every linked pair is visible together without scrolling, so the persona can see the click in one refine the other;
- the action or decision the story ends on is reachable from the panel that prompts it;
- a supporting stakeholder finds their own answer on their tab without passing through the primary persona's detail.

When a step fails, change the layout and walk it again. Record the walk and its result in `decisions.md` section 2.

## 4. Juxtapose or superimpose

Wherever a chart shows several series or groups, decide with the rule in [viz-encoding's idiom step (step 5)](../../viz-encoding/SKILL.md#5-idioms--what-the-persona-manipulates): **superimpose** (one chart, one line per group) when there are few groups and the task compares them at the same x; **juxtapose** (small multiples) when there are many groups, lines tangle, or the task is each group's own shape. Small multiples share their axes unless only the shape matters (then say so on the chart). Which attribute splits the multiples, and in which order, follows the attribute ranking of the task. Small multiples count as one chart toward the limit of three.

## 5. Drill-down and linking

Drill-down means the persona goes from the whole range to a year, a month, a week and a single day, and from all categories to one, with the charts redrawn at that level — not greyed out.

- **Zoom into time, don't grey it out.** Selecting a period (a preset, or brushing a time chart) rescales the time axes to that period and recomputes every scale domain, so a month fills the chart. A slim context strip under the main time chart shows the whole range with the selected window marked; drag it to move, double-click or Reset to zoom out. Keep the full range greyed in the background only where comparing with the rest is the point.
- **Time granularity.** Offer a granularity switch (Day · Week · Month · Quarter · Year — only the levels the data supports and that suit the period) on every view with a time axis (a dataset with no time axis has no granularity switch; its drill-down is by category or item). Keep the finest data available and aggregate up: **sum** quantities (energy, counts), **average** rates and prices (volume-weighted where the domain does so), and recompute **shares** as sum-of-part over sum-of-whole, never as a mean of shares. Default to the level giving roughly 30–120 points for the period, step down automatically on zoom (five years → month, one year → week, one month → day), and let a click override. Label the axis and tooltip with the level ("week of 3 Jul 2023").
- **Filter by category.** Clicking a category filters the view's other charts and KPIs to it; clicking again clears it. Selected items stay full colour, the rest grey out; in the main chart, unselected items only fade (lower opacity, same hue) so context stays readable. Record that as a View override in `docs/visualization/colors.md`.
- **One state, shown and resettable.** One selection (view, period, granularity, category) for the whole thing, shown as chips in the header ("Jul 2023 ×", "Week", "Wind ×") with a reset. Period and granularity carry across views; category filters stay with their view.
- **KPIs compare meaningfully.** Each KPI shows its value for the selected period and a delta against a reference the domain names (a baseline year, a target) or, by default, the previous period of the same length. When the selection *is* the reference, compare with the previous period; never show a delta of a period against itself.
- **Details on demand.** Hover gives exact values at the current granularity; clicking a point or bar zooms into it (a month opens its weeks or days) or opens its records in a side panel or table.
- **Default state is useful.** Before any click, each view shows the most relevant period at a readable granularity (for example the latest full year by month, deltas against the year before), and every chart is filled.

## 6. Craft

Follow the craft and encoding rules of [viz-prototype step 2](../../viz-prototype/SKILL.md#2-build-the-one-combined-prototype) (font, colours from `docs/visualization/colors.md`, gridlines, labels on marks, no clipping). Like a prototype, a view carries no question headline or caption: its identity comes from its tab in the tab bar and the product header (§1, §3), and each panel names itself through its axes, legend and direct labels — a short phrase, never a sentence stating the finding.

- **Layout.** Cards on a light neutral page, generous white space, consistent padding and corner radius, one type scale (KPI numbers largest, panel titles small and bold, axis text smallest — but never below 12px, so nothing is too small to read). Numbers with thousands separators and a sensible precision. Panels in the same row share their height.
- **Colour.** Mostly neutral — greys for context, axes and less important series. Strong colour is reserved for what matters: the highlighted series, the selection, an alert, a value outside its target.
- **Marks.** Prefer position and length (bars, lines, dots) over angle, area or colour intensity: no pie charts or gauges for KPIs, no 3D, no dual y-axes. Keep the same scale for the same measure wherever charts are compared.
- **Text on the page:** only what reading the data needs — one short panel title (2–6 words) with the unit, axis labels, direct labels or a compact legend, tooltips. No question text, no numbering, no narrative subtitles, no finding sentences, no "Drag across a chart to…" hints; a brush cursor, a hover state and the context strip teach the interaction. Event markers (a rule with a one- or two-word label like "Nuclear exit") are fine only for an event `docs/visualization/` or the user named, never one found in the data.
- **Glance, hover, drill.** The default state of each view answers its question with no hover and no click; a tooltip is one line or a small table; anything longer opens on click. Controls follow [interaction-craft.md](../../viz-encoding/references/interaction-craft.md): the widget its attribute calls for, gestures on the chart first, at most three visible per view.
- **Trust.** Show the data source and the date of the last data point; give every KPI and derived measure a precise definition in a tooltip on its label (what counts, which formula, which reference). One number that disagrees with another report makes people distrust the whole thing — so every figure must match what the prototypes and the metric definitions (see [metrics as code](shipping-patterns.md#3-metrics-as-code)) produce for the same period.

## 7. Faults to catch

Screenshot every view in its default state, then with one selection made (when the data has a time axis: zoomed into one period at its finest granularity; always: one category or item selected); look at each, and fix:

- **wordy interaction:** a tooltip that is neither one line nor a small table, a list or sentence inside a tooltip, more than two visible controls on a view, a control that is not one of the standard four or has other options than `docs/visualization/shared-encoding.md` gives it, option labels over two words;
- **too much:** more than four KPIs on a view, or a chart whose "why needed" line you can't write;
- **text that belongs to a prototype:** any question, `Q<n>` or finding sentence on the page;
- **wrong drill-down:** a period selection that only greys out instead of zooming, a granularity switch that doesn't change the marks, totals that differ between granularities (the yearly sum must equal the sum of its months), shares averaged instead of recomputed, a KPI compared with itself;
- **clipped marks:** a bar, dot or line past its axis or panel. Compute every scale domain from the data the chart currently shows (`d3.max`, recomputed on update), never a hard-coded number; confirm the largest value fits at each granularity;
- **wrong layout:** tabs out of story order, a tab of equal tiles, KPIs and main chart below the first screen at the designed breakpoint, a chart that clips or overflows at its panel's minimum size or at a narrower breakpoint, overlapping panels, or (on an editable grid) a brush drag that moves the panel;
- clipped or overlapping labels (especially daily time-axis ticks), panels of uneven height in a row, empty charts after a filter, and charts that don't react.
