---
name: viz-dashboard
description: >-
  Turn the chosen designs of several questions into one production-ready D3.js dashboard made of focused views: each view answers one domain question with a few KPIs and at most three linked charts, in a layout chosen for that question (trend plus comparison, part-to-whole, ranking plus detail, relation, events), with drill-down by zooming into a period, switching between daily, weekly, monthly and yearly values, and filtering by category, all without showing the question text. Follows "overview first, zoom and filter, then details on demand" and records why each chart is needed and how the charts connect. Use after viz-prototype has a chosen design for two or more questions, or whenever the user wants a dashboard, KPIs, an overview plus drill-down, a monitoring or reporting page, or several charts that work together instead of one chart.
---

**The outcome:** a dashboard that looks and behaves like a finished product: a few focused **views** (tabs in a nav bar), each answering one domain question deeply. A view shows the 1 to 3 KPIs that give the answer at a glance and at most three charts that explain it, laid out the way that question needs and linked so a click in one chart refines the others. The persona picks the view for what they want to know, reads the answer in the KPIs, and digs from a year to a month to a single day without leaving the view.

**Simple beats complete.** People can follow two or three linked charts; a wall of six panels makes them read none. Every chart in a view must earn its place by answering a part of the question that the others can't. If a question seems to need four charts, it is two questions (two views), or one chart is redundant: cut it. The same holds for KPIs: one to three per view, each a number the question asks for.

**Questions are design input, never page content.** The domain questions decide which views, KPIs and charts exist, but the page never shows them: no question as title, no `Q1`/`Q2` labels, no headline sentences with findings. Tabs and panels get short topic names ("Renewables", "Day-ahead price"). Why each chart is there, and how it connects to the others, is written in `decisions.md` and told to the user in the walkthrough, not printed on the page. Findings change with every filter, so the page shows the data and lets the persona read it.

You are in the interaction part of **block 3, Visual encoding/interaction idiom** of [visualization-blocks.md](../viz-domain/references/visualization-blocks.md): the encodings already exist, this skill decides how the views are combined and linked (Munzner, ch. 11 to 13: manipulate, facet, reduce).

**The test:** open each view as the persona, in their moment of use. Within about five seconds and without clicking, is the most important number the first thing you see (top left), and do the KPIs give the answer to that view's question? Can you say in one sentence why each chart is on the view and what it adds, and would anyone miss it if it were gone? Can you get from a surprising number to the period, category or day behind it in at most two interactions? Would a newcomer read it without having it explained? If any answer is no, simplify the view before adding anything.

**Know what kind of dashboard it is.** Before designing, write one sentence: who it is for, what decision it supports, and which kind it is, from the persona's moment of use in `docs/domain-situation.md`. Each kind needs something different, and mixing them makes a page that does none well:
- **Strategic:** leadership tracking a few KPIs over months or years. Fewest charts, coarse default granularity (month, quarter, year), comparisons against targets or the prior year, little interaction.
- **Analytical:** exploring why something happened. Filters, linked charts and the full drill-down of step 4 earn their place here.
- **Operational:** monitoring a live process. The current state and its deviation from normal first, alerts in strong colour, the finest granularity by default, little history.
Record the kind and the sentence as the first decision; if the domain doc doesn't say, mark it **assumed**.

## 1. Gather the views

Read the block docs in `docs/` and every `prototypes/<name>/decisions.md`. Per question, take the first of these that exists, and mark everything after the first as **assumed**:
1. the design chosen in section 8 (Outcome);
2. the ★ Closest design in the latest feedback round (section 7, or `docs/feedback-<folder>.md`);
3. with no rating at all, the design whose "Best for" in the section 4 table matches the question's main task (section 3) most directly; break a tie by the persona's moment of use, and name the runner-up in Open;
4. with no prototype at all, run `viz-prototype` for it first, or build its view from `docs/encoding.md`.

Keep each chosen encoding (mark, channels, colours), but adapt it to a dashboard panel: a short neutral title, fewer annotations. Change only what the panel and linking need (a shared scale, a shared colour, a highlight state), and record each change.

Missing block docs don't stop you; fill them in this order and record each as a decision:
- **No `docs/task-abstraction.md`:** take each question's main and secondary tasks from section 3 of its `decisions.md`, mark them **assumed**, and don't write the task doc yourself (that is `viz-task-abstract`'s job; list it under Open).
- **No `docs/colors.md`:** write it with `viz-encoding` step 6, starting from the colours the prototypes already use, so every view keeps its look; mark each entry **assumed**. A colour you have to change for the dashboard (a highlight that clashes) goes into that file's Changes, never only into the page.

## 2. Design one view per question

Work through the questions one at a time. For each, write its **answer path** before choosing any chart, in three steps:
1. **The answer:** which number(s) answer the question for the selected period? Those are the view's KPIs (1 to 3). Keep a KPI only if the persona would do something differently when it changed; a number that moves nobody is a vanity metric, so cut it. The most important KPI goes top left.
2. **The shape:** which chart shows how that answer comes about (over time, across categories, between two measures)? This is the view's main chart, the chosen prototype design.
3. **The explanation:** what would the persona ask next on seeing the main chart ("why is this month so high?", "which source made the difference?")? At most two supporting charts answer that, each linked to the main chart.

For each chart, write in `decisions.md` one line on **why it is needed**: which part of the question it answers, and what it shows that the other charts in the view don't. Two charts that answer the same part: keep the clearer one. A chart no step needs: cut it. If two questions end up with the same charts, merge them into one view.

**Layout follows the question.** Each view gets the layout that fits its question's shape, so views look different from each other; don't pour every view into the same grid. Common patterns:

| Question shape | Layout | Charts and how they connect |
|---|---|---|
| How did X change, is it higher than before? | **Trend + comparison:** a full-width time chart, below it a narrower comparison | The trend shows the path; the comparison (period vs reference, before vs after) shows the size of the change. Brushing the trend sets the period the comparison uses. |
| What is X made of, what drives the change? | **Part-to-whole:** composition over time (two thirds wide) beside a breakdown by category (one third) | The composition shows how the mix shifts; the breakdown ranks the parts for the selected period. Clicking a category highlights it over time; brushing time updates the breakdown. |
| Where or who is highest? | **Ranking + detail:** a ranked bar chart beside the time series of the selected item | The ranking finds the top items; the detail shows how the selected one behaved. The top item is pre-selected. |
| Does A go with B? | **Relation:** a scatter plot beside A and B stacked on a shared time axis | The scatter shows the relationship; the time series show when it holds. Brushing points in either highlights the same days in the other. |
| When do extremes happen? | **Events:** a time chart with the events marked, below it a table of the event records | The chart shows when events cluster; the table gives the exact values of the selected ones. |

Combine or adapt patterns when a question needs it, and record the chosen layout and its reason. Put the main chart where the eye starts (top or left) and give it the most room. The view's KPIs and its main chart fit in the first screen on a laptop (about 1440 × 900).

**Overview view (optional).** With three or more views, a first "Overview" tab can show one headline KPI per view, each with a small sparkline, plus at most one chart. Clicking a KPI opens its view with the same period. Skip it when the views' own KPIs already give the overview.

## 3. Juxtapose or superimpose

Wherever a chart shows several series or groups, decide with the rule in [viz-encoding step 3](../viz-encoding/SKILL.md#3-channels): **superimpose** (one chart, one line per group) when there are few groups and the task compares them at the same x; **juxtapose** (small multiples) when there are many groups, lines tangle, or the task is each group's own shape. Small multiples share their axes unless only the shape matters, and then say so on the chart. Partition (which attribute splits the multiples, in which order) follows the attribute ranking of the task. Small multiples count as one chart toward the limit of three.

## 4. Drill-down and linking

Drill-down means the persona can go from the whole range to a year, a month, a week and a single day, and from all categories to one, with the charts redrawn at that level, not greyed out.

- **Zoom into time, don't grey it out.** Selecting a period (a preset such as a year, or brushing a time chart) rescales the time axes of the view to that period and recomputes every scale domain, so a month fills the chart. A slim context strip under the main time chart shows the whole range with the selected window marked. Drag the window to move it, double-click or Reset to zoom out. Keep the full range greyed in the background only where comparing with the rest is the point of the view.
- **Time granularity.** Offer a granularity switch (Day · Week · Month · Quarter · Year, only the levels the data supports and that make sense for the selected period) on every view with a time axis. Inline the finest data and aggregate in the page with `d3.rollup` and the matching `d3.time*` interval (`d3.timeMonday` for ISO weeks): sum quantities (energy, counts), average rates and prices (weighted by volume where the domain does so), and recompute shares as the sum of the part over the sum of the whole, never as a mean of shares. Default to the level that gives roughly 30 to 120 points for the selected period, step it down automatically when the persona zooms in (five years → month, one year → week, one month → day), and let a click override it. Label the axis and tooltip with the level ("week of 3 Jul 2023").
- **Filter by category.** Clicking a category (a source, a country, a bar) filters the other charts of the view and the KPIs to it; clicking again clears it. Selected items stay at full colour, the rest grey out; in the main chart, unselected items only fade (lower opacity, same hue), so the context stays readable. Record that as a View override in `docs/colors.md`.
- **One state, shown and resettable.** One `state` (view, period, granularity, category) for the whole dashboard, shown as chips in the header ("Jul 2023 ×", "Week", "Wind ×") with a reset. Period and granularity carry across views, so switching tabs keeps the context; category filters stay with their view.
- **KPIs compare meaningfully.** Each KPI shows its value for the selected period and a delta against a reference that the domain names (a baseline year, a target) or, by default, the previous period of the same length. When the selection is the reference itself, compare with the previous period instead; never show a delta of a period against itself.
- **Details on demand:** hover gives a tooltip with exact values at the current granularity; clicking a point or bar zooms into it (a month opens its weeks or days) or opens its records in a side panel or table.
- **Default state is useful:** before any click, each view shows the most relevant period at a readable granularity (for example the latest full year by month, with the KPI deltas against the year before), and every chart is filled.

Check every link against the test above; drop a link that serves nothing.

## 5. Build

Write `dashboards/<short-name>/index.html`: one self-contained page, real data inlined at the finest granularity the views need (aggregate to that level in your data script first if the raw data is far finer, for example hourly to daily), D3.js v7 from the pinned CDN (`https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js`), no other library, no build step, no server. Keep one `state` object and one `update()` that recomputes the KPIs and redraws every chart of the current view from it, so everything stays in sync and resizes with the window. Reuse each chart's drawing code from its prototype, adapted to its panel. Put `#view` in the URL so each view can be opened directly.

**Building blocks** (arranged per view as decided in step 2, not as a template):
- **Header bar:** the dashboard's name as a short noun phrase for the subject (for example "Electricity Germany"), never a question; the view nav; the period presets, the granularity switch and the filter chips; data source and last date small at the right or in a footer.
- **KPI tiles:** the view's 1 to 3 KPIs, label, big number with unit, delta, an optional sparkline.
- **Chart panels:** at most three per view, sized by the view's layout; panels in the same row share their height.
- **Details:** a tooltip, a side panel or a table, filled by the selection.

**Trust:** show the data source and the date of the last data point in the header, give every KPI and derived measure a precise definition in a tooltip on its label (what exactly counts, which formula, which reference), and make sure each number matches what the prototypes and your data script print for the same period. One number that disagrees with another report makes people distrust the whole dashboard.

**Text on the page:** only what reading the data needs. Each panel has one short title naming what it shows (2 to 6 words) with the unit, axis labels, direct labels or a compact legend, and tooltips. No question text, no numbering, no narrative subtitles, no finding sentences, no usage hints ("Drag across a chart to…"); a brush cursor, a hover state and the context strip teach the interaction. Event markers (a rule with a one- or two-word label such as "Nuclear exit") are fine where the domain needs them.

**Craft:** follow the craft and encoding rules of [viz-prototype step 3](../viz-prototype/SKILL.md#3-build-one-file) (font, colours from `docs/colors.md`, gridlines, labels on marks, no clipping), but not its titles: that step's question header and headline titles belong to prototypes. Cards on a light neutral page background, generous white space, consistent padding and corner radius, one type scale (KPI numbers largest, panel titles small and bold, axis text smallest), numbers formatted with thousands separators and a sensible precision. Colour is mostly neutral (greys for context, axes and the less important series); strong colour is kept for what matters: the highlighted series, the selection, an alert or a value outside its target. Cut gridlines, borders and labels down to what reading needs. Prefer position and length (bars, lines, dots) over angle, area or colour intensity: no pie charts or gauges for KPIs, no 3D, no dual y-axes; keep the same scale for the same measure wherever charts are compared. Compute every KPI, every delta and the totals at each granularity with your data script, and check the page against what it printed.

**Check before you show it:** take screenshots with a headless browser of every view in its default state, then of each view zoomed into one month at daily granularity and with one category filter, look at each, and fix:
- **too much:** more than three charts or three KPIs on a view, or a chart whose "why needed" line you can't write;
- **text that belongs to a prototype:** any question, `Q<n>`, or finding sentence on the page;
- **wrong drill-down:** a period selection that only greys out instead of zooming, a granularity switch that doesn't change the marks, totals that differ between granularities (the yearly sum must equal the sum of its months), shares averaged instead of recomputed, a KPI compared with itself;
- **clipped marks:** a bar, dot or line that runs past its axis or out of its panel. Compute every scale domain from the data the chart currently shows (`d3.max`, recomputed in `update()`), never a hard-coded number. Say in your check that the largest value fits at each granularity;
- clipped or overlapping labels (especially time-axis ticks at daily granularity), panels of uneven height in a row, empty charts after a filter, and charts that don't react.

Next to it, write `dashboards/<short-name>/decisions.md`: `# Dashboard decisions: <dashboard name>`, then decision rows `| D<n> | decision | source |` (source **doc**, **data**, **assumed** or **user**, as in viz-prototype) in sections:
0. Purpose: who the dashboard is for, the decision it supports, and its kind (strategic, analytical, operational).
1. Views: per view, its tab name, the question it answers, the answer path (answer → shape → explanation), the layout pattern and why, and per chart a row with why it is needed and how it links to the others.
2. KPIs: per view, each figure, its formula and its comparison.
3. Drill-down: granularities per view, the aggregation rule per measure, default and auto-stepping granularity, zoom behaviour.
4. Links: what each click, brush and filter changes, within the view and across views.
5. Changes to the chosen designs.
6. Open: every **assumed** decision as a checklist.
7. Feedback.
8. Outcome.

## 6. Let the user react

Give the user the absolute path of the page, then walk them through each view in two or three sentences: the question it answers, what the KPIs say, why each chart is there and how a click in one refines the other, and how to drill into a week or a day. Ask per view whether it answers its question, whether any chart or KPI could go without being missed, and which number they would act on. Once they use it for real, the warning signs that a view isn't working are that nobody opens it, people export the data to answer their question elsewhere, or they ask what a chart means; any of these sends you back to that view's answer path. A missing explanation is usually a missing question or attribute: hand off to `viz-iterate` (`viz-domain` or `viz-data-abstract`) instead of adding a chart. Revise the same page and `decisions.md` each round, and stop when the user is happy.
