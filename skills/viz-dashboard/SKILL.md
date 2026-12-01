---
name: viz-dashboard
description: >-
  Turn the chosen designs of several questions into one production-ready D3.js dashboard: KPI tiles for the overview, linked views to drill down and details on demand, laid out to fit the questions (for example one tab per question, or one overview page with drill-down panels), without ever showing the question text. Follows "overview first, zoom and filter, then details on demand"; decides which KPIs, views and tabs the dashboard needs, how they are arranged (juxtaposed small multiples or superimposed overlays), how they are linked and what each interaction reveals. Use after viz-prototype has a chosen design for two or more questions, or whenever the user wants a dashboard, KPIs, an overview plus drill-down, a monitoring or reporting page, or several charts that work together instead of one chart.
---

**The outcome:** a dashboard that looks and behaves like a finished product, not like a report of answers. The persona from the domain situation opens it and sees the state of things in the KPI row at a glance, then filters and clicks through linked views to find what explains it. Think of a BI dashboard (Power BI, Tableau, disy Cadenza): a header with filters, KPI tiles, a grid of compact chart panels with short neutral titles, maybe a few pages in a nav bar.

**Questions are design input, never page content.** The domain questions decide which KPIs and views exist and how they are linked, but the page never shows them: no question as page title, no `Q1`/`Q2` labels, no panel per question, no headline sentences with findings. That is what prototypes are for, where one chart answers one question. On the dashboard, one view often serves several questions and one question may need a KPI plus two views; the mapping lives in `decisions.md`, not on the page. Findings change with every filter, so the page shows the data and lets the persona read it.

You are in the interaction part of **block 3, Visual encoding/interaction idiom** of [visualization-blocks.md](../viz-domain/references/visualization-blocks.md): the encodings already exist, this skill decides how the views are combined and linked (Munzner, ch. 11 to 13: manipulate, facet, reduce).

**The test:** open the dashboard as the persona, in their moment of use. Without clicking, do the KPIs and the first view say how things stand? Can you get from the most surprising number to its explanation in at most two interactions? Can you find the answer to every domain question (check the mapping in `decisions.md`) without any question being written on the page? If a view answers nothing, cut it; a page of unrelated charts is a slideshow, not a dashboard.

## 1. Gather the views

Read the block docs in `docs/` and every `prototypes/<name>/decisions.md`. Per question, take the first of these that exists, and mark everything after the first as **assumed**:
1. the design chosen in section 8 (Outcome);
2. the ★ Closest design in the latest feedback round (section 7, or `docs/feedback-<folder>.md`);
3. with no rating at all, the design whose "Best for" in the section 4 table matches the question's main task (section 3) most directly; break a tie by the persona's moment of use, and name the runner-up in Open;
4. with no prototype at all, run `viz-prototype` for it first, or build its view from `docs/encoding.md`.

Keep each chosen encoding (mark, channels, colours), but adapt it to a dashboard panel: smaller, a short neutral title, fewer annotations. Change only what the panel and linking need (a shared scale, a shared colour, a highlight state), and record each change.

Missing block docs don't stop you; fill them in this order and record each as a decision:
- **No `docs/task-abstraction.md`:** take each question's main and secondary tasks from section 3 of its `decisions.md`, mark them **assumed**, and don't write the task doc yourself (that is `viz-task-abstract`'s job; list it under Open).
- **No `docs/colors.md`:** write it with `viz-encoding` step 6, starting from the colours the prototypes already use, so every view keeps its look; mark each entry **assumed**. A colour you have to change for the dashboard (a highlight that clashes) goes into that file's Changes, never only into the page.

## 2. From questions to KPIs, views and pages

Reorganize the material into KPIs, views and pages; one view can serve several questions, and one question can get a whole tab.

**KPIs (the overview).** Pick 3 to 6 key figures that tell how things stand for the selected period: the totals, shares or averages the questions keep returning to (for example total generation, renewable share, mean price, net imports). Each tile shows a label, a big number with unit, and the comparison that gives it meaning: a delta against a reference period ("+9.9 pp vs 2021") or a target, coloured by direction only when "good" and "bad" are clear from the domain. A sparkline under the number is optional, and only for a figure whose trend matters. Every KPI recomputes with the global filters. Choose the KPIs from the questions' summarize tasks; a figure no question needs doesn't get a tile.

**Views (the drill-down).** Merge views that show the same attribute over the same axis (two questions about prices over time → one price panel). Then sort them by the level they serve ([task-types.md](../viz-task-abstract/references/task-types.md)):

| Level | Task | Role | On the page |
|---|---|---|---|
| **Overview** | summarize, all items, aggregated | how things stand | the KPI row, plus one main view (the trend or breakdown behind the KPIs) |
| **Drill-down** | compare, identify outliers, correlate, break down by an explanatory attribute | where, when and why | 2 to 5 compact panels, each splitting or filtering the overview by one attribute that could explain it (a mix by category, a distribution, a ranking) |
| **Details on demand** | lookup or browse of single items | which records | a tooltip, a side panel or a small table of the selected items |

For each drill-down view, note in `decisions.md` which KPI or overview pattern it explains ("price KPI is high → this panel shows when and on which low-wind days"). If no question could explain the overview, say so as an open question for `viz-domain` instead of inventing a cause.

**Pages and layout.** There is no fixed layout: derive it from the questions, their tasks and how they relate, and record why in `decisions.md`. Common shapes:
- **One tab per question:** questions that each need their own KPIs and two or three views, and that the persona asks one at a time, each get a tab (for example Renewables · Prices · Trade). The tab is named after its topic, never with the question's wording, and holds the KPIs and views that answer that question; a first Overview tab with the headline KPIs of every tab is often worth adding. A good default when the questions are distinct.
- **One page, overview plus drill-down:** questions that build on each other (what happened → where → why) share one page, so selecting in the overview filters the panels that explain it.
- **Mixed:** a shared overview page plus tabs for the questions that need deeper digging.

Choose the arrangement on each page from its tasks too: a time trend wants full width, a comparison of a few categories fits a narrow panel, small multiples want a row of their own, a lookup wants a table. Name tabs and panels after the topic or the data shown, never after a question.

## 3. Juxtapose or superimpose

Wherever a view shows several series or groups, decide with the rule in [viz-encoding step 3](../viz-encoding/SKILL.md#3-channels): **superimpose** (one chart, one line per group) when there are few groups and the task compares them at the same x; **juxtapose** (small multiples) when there are many groups, lines tangle, or the task is each group's own shape. Small multiples share their axes unless only the shape matters, and then say so on the chart. Partition (which attribute splits the multiples, in which order) follows the attribute ranking of the task. Also decide per view whether the drill-down is a **separate panel** next to the overview or the **same view, filtered**; prefer separate panels when the persona needs the overview as context while digging.

## 4. Link the views

- **Shared encoding:** every colour from `docs/colors.md` (the selection highlight and grey context too), the same scale for the same attribute, the same order of categories, on every page.
- **Global filters** sit in the header (period, region, category: whatever the questions slice by) and drive every KPI and view on every page.
- **Selection drives the rest:** clicking or brushing in a view (a period, a category) filters or highlights the other views and updates the KPIs; the selected items stay at full colour, the rest grey out. In the main overview view itself, greying out would hide the big picture, so there unselected items only fade (lower opacity, same hue); record that as a View override in `docs/colors.md`. One selection state for the whole dashboard, shown as removable chips in the header ("Jul 2022 ×") with a reset.
- **Details on demand:** hover gives a tooltip with exact values; clicking an item opens its records. Don't put on the page what only one click needs.
- **Default state is useful:** before any click, the page shows the most relevant period (for example the latest full year with the comparison year in the KPI deltas) and every panel is filled. Interaction refines the picture; it must not be needed to see one.

Check every link against the test above; drop a link that serves nothing.

## 5. Build

Write `dashboards/<short-name>/index.html`: one self-contained page, real data inlined, D3.js v7 from the pinned CDN (`https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js`), no other library, no build step, no server. Keep one `state` object (page, filters, selection) and one `update()` that recomputes the KPIs and redraws every view from it, so everything stays in sync and resizes with the window. Reuse each view's drawing code from its prototype, adapted to its panel.

**Building blocks** (arranged as decided in step 2, not as a template):
- **Header bar:** the dashboard's name as a short noun phrase for the subject (for example "Electricity Germany"), never a question; the tab nav, if there are tabs; the global filters and the selection chips; data source and last date small at the right or in a footer.
- **KPI tiles:** equal-width cards in a row, usually at the top of each page so the overview comes first.
- **Panels:** cards in a CSS grid, sized by what each view needs; panels in the same row share their height. The KPIs and the most important view of a page fit in the first screen on a laptop (about 1440 × 900); the page fills the window width.
- **Details:** a side panel or a table card, filled by the selection.

**Text on the page:** only what reading the data needs. Each panel has one short title naming what it shows (2 to 6 words, for example "Net generation by source", "Day-ahead price") with the unit, a small info icon only if a definition is really needed, axis labels, direct labels or a compact legend, and tooltips. No question text, no numbering, no subtitles that narrate, no finding sentences, no explanatory paragraphs or usage hints ("Drag across a chart to…"); a brush cursor and a tooltip teach the interaction. Event markers (a rule with a one- or two-word label such as "Nuclear exit") are fine where the domain needs them.

**Craft:** follow the craft and encoding rules of [viz-prototype step 3](../viz-prototype/SKILL.md#3-build-one-file) (font, colours from `docs/colors.md`, gridlines, labels on marks, no clipping), but not its titles: that step's question header and headline titles belong to prototypes. Cards on a light neutral page background, consistent padding and corner radius, one type scale (KPI numbers largest, panel titles small and bold, axis text smallest), numbers formatted with thousands separators and a sensible precision. Compute every KPI and every delta with your data script and check the page against what it printed.

**Check before you show it:** take screenshots with a headless browser of the default state, of every page, and of two or three selections, look at each, and fix:
- **text that belongs to a prototype:** any question, `Q<n>`, or finding sentence on the page;
- **clipped marks:** a bar, dot or line that runs past its axis or out of its panel. Compute every scale domain from the data the view currently shows (`d3.max`, recomputed in `update()`), never a hard-coded number. Keep one fixed domain across selections only where the persona compares selections by height, and then take it over all of them. Say in your check that the largest value fits;
- clipped or overlapping labels, panels of uneven height in a row, KPIs that don't change with a filter;
- empty views after a filter, and views that don't react.

Next to it, write `dashboards/<short-name>/decisions.md`: `# Dashboard decisions: <dashboard name>`, then decision rows `| D<n> | decision | source |` (source **doc**, **data**, **assumed** or **user**, as in viz-prototype) in sections: 1. Question mapping (a table `| Question | Answered by (KPI, view, interaction) |`, so every domain question is covered without being on the page), 2. KPIs (each figure, its formula, its comparison), 3. Pages and layout (the chosen shape and why; per tab, which question it answers; each view, its level, the KPI or pattern it explains, its grid position; juxtapose or superimpose per view), 4. Links (what each filter and interaction filters, highlights or reveals), 5. Changes to the chosen designs, 6. Open (every **assumed** decision as a checklist), 7. Feedback, 8. Outcome.

## 6. Let the user react

Give the user the absolute path of the page and walk them through it in two or three sentences: what the KPIs show, and how to drill from one into its explanation. Ask whether the KPIs are the right ones and whether the panels explain them. A missing explanation is usually a missing question or attribute: hand off to `viz-iterate` (`viz-domain` or `viz-data-abstract`) instead of adding a chart. Revise the same page and `decisions.md` each round, and stop when the user is happy.
