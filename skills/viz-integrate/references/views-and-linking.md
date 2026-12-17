# Connected Views and Linking

How to pull the chosen charts together into focused, linked views with KPIs and drill-down — the *connect* craft of [viz-integrate](../SKILL.md). A view answers one domain question deeply: the 1–3 KPIs that give the answer, at most three charts that explain it, laid out the way that question needs, and linked so a click in one refines the others. This is **block-3 idiom work** — Munzner ch. 11–13 (manipulate, facet, reduce), the interaction half of the visual-encoding/interaction block, not a production concern. It is executed here, in the integrate stage, only because it needs the finished charts: the encodings already exist; here you combine and link them.

## Contents

1. [Principles](#1-principles): simple beats complete, questions are input not content, the three kinds
2. [The answer path](#2-the-answer-path): KPIs → shape → explanation
3. [Layout patterns](#3-layout-patterns): a layout per question shape
4. [Juxtapose or superimpose](#4-juxtapose-or-superimpose): several series in one chart or small multiples
5. [Drill-down and linking](#5-drill-down-and-linking): zoom, granularity, filter, shared state
6. [Craft](#6-craft): the visual rules a finished view follows
7. [Faults to catch](#7-faults-to-catch): what to screenshot and fix before showing it

---

## 1. Principles

**Simple beats complete, and read it as the persona.** The persona should grasp a view in about five seconds: the main number first, the shape of it next, with the fewest words on the page. People can follow two or three linked charts; a wall of six panels makes them read none. Every chart in a view must earn its place by answering a part of the question the others can't. If a question seems to need four charts, it is two questions (two views), or one chart is redundant: cut it. The same holds for KPIs: one to three per view, each a number the question asks for.

**Questions are design input, never page content.** The domain questions decide which views, KPIs and charts exist, but the page never shows them: no question as title, no `Q1`/`Q2` labels, no headline sentences with findings. Tabs and panels get short topic names ("Renewables", "Day-ahead price"). Why each chart is there, and how it connects, is written in `decisions.md` and told to the user in the walkthrough, not printed on the page. Findings change with every filter, so the page shows the data and lets the persona read it.

**Know what kind it is.** Before designing, write one sentence from the persona's moment of use in `docs/domain-situation.md`: who it is for, what decision it supports, and which kind it is. Mixing kinds makes a page that does none well:
- **Strategic:** leadership tracking a few KPIs over months or years. Fewest charts, coarse default granularity (month, quarter, year), comparisons against targets or the prior year, little interaction.
- **Analytical:** exploring why something happened. Filters, linked charts and the full drill-down of §5 earn their place here.
- **Operational:** monitoring a live process. The current state and its deviation from normal first, alerts in strong colour, the finest granularity by default, little history.

Record the kind and the sentence as a decision; if the domain doc doesn't say, mark it **assumed**.

## 2. The answer path

Before choosing any chart for a view, write its answer path in three steps:

1. **The answer:** which number(s) answer the question for the selected period? Those are the view's KPIs (1 to 3). Keep a KPI only if the persona would do something differently when it changed; a number that moves nobody is a vanity metric, so cut it. The most important KPI goes top left.
2. **The shape:** which chart shows how that answer comes about (over time, across categories, between two measures)? This is the view's main chart — the chosen prototype design.
3. **The explanation:** what would the persona ask next on seeing the main chart ("why is this month so high?", "which source made the difference?")? At most two supporting charts answer that, each linked to the main chart.

For each chart, write in `decisions.md` one line on **why it is needed**: which part of the question it answers, and what it shows the others don't. Two charts that answer the same part: keep the clearer one. A chart no step needs: cut it. If two questions end up with the same charts, merge them into one view.

## 3. Layout patterns

**Layout follows the question.** Each view gets the layout that fits its question's shape, so views look different; don't pour every view into the same grid.

| Question shape | Layout | Charts and how they connect |
|---|---|---|
| How did X change, is it higher than before? | **Trend + comparison:** a full-width time chart, below it a narrower comparison | The trend shows the path; the comparison (period vs reference, before vs after) shows the size of the change. Brushing the trend sets the period the comparison uses. |
| What is X made of, what drives the change? | **Part-to-whole:** composition over time (two thirds wide) beside a breakdown by category (one third) | The composition shows how the mix shifts; the breakdown ranks the parts for the selected period. Clicking a category highlights it over time; brushing time updates the breakdown. |
| Where or who is highest? | **Ranking + detail:** a ranked bar chart beside the time series of the selected item | The ranking finds the top items; the detail shows how the selected one behaved. The top item is pre-selected. |
| Does A go with B? | **Relation:** a scatter plot beside A and B stacked on a shared time axis | The scatter shows the relationship; the time series show when it holds. Brushing points in either highlights the same days in the other. |
| When do extremes happen? | **Events:** a time chart with the events marked, below it a table of the event records | The chart shows when events cluster; the table gives the exact values of the selected ones. |

Combine or adapt patterns when a question needs it, and record the chosen layout and its reason. Put the main chart where the eye starts (top or left) and give it the most room. The view's KPIs and its main chart fit in the first screen on a laptop (about 1440 × 900).

**Overview view (optional).** With three or more views, a first "Overview" can show one headline KPI per view, each with a small sparkline, plus at most one chart. Clicking a KPI opens its view with the same period. Skip it when the views' own KPIs already give the overview.

## 4. Juxtapose or superimpose

Wherever a chart shows several series or groups, decide with the rule in [viz-encoding's facet step](../../viz-encoding/SKILL.md#10-facet): **superimpose** (one chart, one line per group) when there are few groups and the task compares them at the same x; **juxtapose** (small multiples) when there are many groups, lines tangle, or the task is each group's own shape. Small multiples share their axes unless only the shape matters (then say so on the chart). Which attribute splits the multiples, and in which order, follows the attribute ranking of the task. Small multiples count as one chart toward the limit of three.

## 5. Drill-down and linking

Drill-down means the persona goes from the whole range to a year, a month, a week and a single day, and from all categories to one, with the charts redrawn at that level — not greyed out.

- **Zoom into time, don't grey it out.** Selecting a period (a preset, or brushing a time chart) rescales the time axes to that period and recomputes every scale domain, so a month fills the chart. A slim context strip under the main time chart shows the whole range with the selected window marked; drag it to move, double-click or Reset to zoom out. Keep the full range greyed in the background only where comparing with the rest is the point.
- **Time granularity.** Offer a granularity switch (Day · Week · Month · Quarter · Year — only the levels the data supports and that suit the period) on every view with a time axis. Keep the finest data available and aggregate up: **sum** quantities (energy, counts), **average** rates and prices (volume-weighted where the domain does so), and recompute **shares** as sum-of-part over sum-of-whole, never as a mean of shares. Default to the level giving roughly 30–120 points for the period, step down automatically on zoom (five years → month, one year → week, one month → day), and let a click override. Label the axis and tooltip with the level ("week of 3 Jul 2023").
- **Filter by category.** Clicking a category filters the view's other charts and KPIs to it; clicking again clears it. Selected items stay full colour, the rest grey out; in the main chart, unselected items only fade (lower opacity, same hue) so context stays readable. Record that as a View override in `docs/colors.md`.
- **One state, shown and resettable.** One selection (view, period, granularity, category) for the whole thing, shown as chips in the header ("Jul 2023 ×", "Week", "Wind ×") with a reset. Period and granularity carry across views; category filters stay with their view.
- **KPIs compare meaningfully.** Each KPI shows its value for the selected period and a delta against a reference the domain names (a baseline year, a target) or, by default, the previous period of the same length. When the selection *is* the reference, compare with the previous period; never show a delta of a period against itself.
- **Details on demand.** Hover gives exact values at the current granularity; clicking a point or bar zooms into it (a month opens its weeks or days) or opens its records in a side panel or table.
- **Default state is useful.** Before any click, each view shows the most relevant period at a readable granularity (for example the latest full year by month, deltas against the year before), and every chart is filled.

## 6. Craft

Follow the craft and encoding rules of [viz-prototype step 3](../../viz-prototype/SKILL.md#3-build-one-file) (font, colours from `docs/colors.md`, gridlines, labels on marks, no clipping), but not its titles — the question header and headline titles belong to prototypes, not here.

- **Layout.** Cards on a light neutral page, generous white space, consistent padding and corner radius, one type scale (KPI numbers largest, panel titles small and bold, axis text smallest — but never below 12px, so nothing is too small to read). Numbers with thousands separators and a sensible precision. Panels in the same row share their height.
- **Colour.** Mostly neutral — greys for context, axes and less important series. Strong colour is reserved for what matters: the highlighted series, the selection, an alert, a value outside its target.
- **Marks.** Prefer position and length (bars, lines, dots) over angle, area or colour intensity: no pie charts or gauges for KPIs, no 3D, no dual y-axes. Keep the same scale for the same measure wherever charts are compared.
- **Text on the page:** only what reading the data needs — one short panel title (2–6 words) with the unit, axis labels, direct labels or a compact legend, tooltips. No question text, no numbering, no narrative subtitles, no finding sentences, no "Drag across a chart to…" hints; a brush cursor, a hover state and the context strip teach the interaction. Event markers (a rule with a one- or two-word label like "Nuclear exit") are fine where the domain needs them.
- **Trust.** Show the data source and the date of the last data point; give every KPI and derived measure a precise definition in a tooltip on its label (what counts, which formula, which reference). One number that disagrees with another report makes people distrust the whole thing — so every figure must match what the prototypes and the metric definitions (see [metrics as code](shipping-patterns.md#3-metrics-as-code)) produce for the same period.

## 7. Faults to catch

Screenshot every view in its default state, then zoomed into one month at daily granularity and with one category filter; look at each, and fix:

- **too much:** more than three charts or three KPIs on a view, or a chart whose "why needed" line you can't write;
- **text that belongs to a prototype:** any question, `Q<n>` or finding sentence on the page;
- **wrong drill-down:** a period selection that only greys out instead of zooming, a granularity switch that doesn't change the marks, totals that differ between granularities (the yearly sum must equal the sum of its months), shares averaged instead of recomputed, a KPI compared with itself;
- **clipped marks:** a bar, dot or line past its axis or panel. Compute every scale domain from the data the chart currently shows (`d3.max`, recomputed on update), never a hard-coded number; confirm the largest value fits at each granularity;
- clipped or overlapping labels (especially daily time-axis ticks), panels of uneven height in a row, empty charts after a filter, and charts that don't react.
