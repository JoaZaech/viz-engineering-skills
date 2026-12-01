---
name: viz-dashboard
description: Combine the chosen designs of several questions into one linked D3.js dashboard that follows "overview first, zoom and filter, then details on demand": a broad overview of what happened, linked views to dig into why, and the single records on demand. Decides how the views are arranged (juxtaposed small multiples or superimposed overlays), how they are linked and what each interaction reveals. Use after viz-prototype has a chosen design for two or more questions, or when the user wants a dashboard, an overview plus drill-down, or several charts that work together instead of one chart.
---

**The outcome:** one page where the persona from the domain situation sees the big picture at a glance, and then, with one or two clicks, finds what explains it. A prototype answers one question with one chart; a dashboard connects the answers into an **analysis path**: *what happened* → *where and when* → *why* → *which records*. You are in the interaction part of **block 3, Visual encoding/interaction idiom** of [visualization-blocks.md](../viz-domain/references/visualization-blocks.md): the encodings already exist, this skill decides how the views are combined and linked (Munzner, ch. 11 to 13: manipulate, facet, reduce).

**The test:** start at the overview as the persona, in their moment of use. Can you say what the overall picture is without clicking? Can you get from the most surprising thing in the overview to its explanation in at most two interactions? If a view answers no step of the path, cut it; a dashboard of unrelated charts is a slideshow, not a dashboard.

## 1. Gather the views

Read the block docs in `docs/` and every `prototypes/<name>/decisions.md`. Per question, take the design chosen in section 8; if there is none yet, the ★ Closest one, marked **assumed**. A question with no prototype at all: run `viz-prototype` for it first, or build its view from `docs/encoding.md` and mark it **assumed**. Don't re-design a chosen view here; change only what linking needs (a shared scale, a shared colour, a highlight state), and record each change.

## 2. Order the views into an analysis path

Sort the questions by the task each serves (`docs/task-abstraction.md`, [task-types.md](../viz-task-abstract/references/task-types.md)):

| Level | Task | Role | Typical view |
|---|---|---|---|
| **Overview** | summarize, all items, aggregated | what happened, the big picture | one full-width view: a trend, a total by category, a map |
| **Drill-down** | compare, identify outliers, correlate, break down by an explanatory attribute | where, when and why | 1 to 3 views, each splitting or filtering the overview by one attribute that could explain it |
| **Details on demand** | lookup or browse of single items | which records | a tooltip, a side panel or a small table of the selected items, never a permanent chart |

Exactly one overview. If no question is a summary over all items, write one (for example the total over time behind the other questions), mark it **assumed** and list it as open. For each drill-down view, write the explanation it tests in one line: "overview shows a dip in July → this view splits July by cause". If the domain has no question that could explain the overview, say so as an open question for `viz-domain` instead of inventing a cause.

## 3. Juxtapose or superimpose

Wherever a view shows several series or groups, decide with the rule in [viz-encoding step 3](../viz-encoding/SKILL.md#3-channels): **superimpose** (one chart, one line per group) when there are few groups and the task compares them at the same x; **juxtapose** (small multiples) when there are many groups, lines tangle, or the task is each group's own shape. Small multiples share their axes unless only the shape matters, and then say so on the chart. Partition (which attribute splits the multiples, in which order) follows the attribute ranking of the task. Also decide per view whether the drill-down is a **separate view** next to the overview or the **same view, filtered** (overview and detail vs. zoom); prefer separate views when the persona needs the overview as context while digging.

## 4. Link the views

- **Shared encoding:** every colour from `docs/colors.md` (the selection highlight and grey context too), the same scale for the same attribute, the same order of categories.
- **Selection drives the rest:** clicking or brushing in the overview (a period, a category) filters or highlights the drill-down views; the selected items stay at full colour, the rest grey out. One selection state for the whole page, shown in a slim line at the top ("July 2014 · Rain") with a reset.
- **Details on demand:** hover gives a tooltip with exact values; clicking an item opens its records. Don't put on the page what only one click needs.
- **Default state answers the question:** before any click, the page must already show the overview message and a sensible drill-down (the most notable selection, pre-selected). Interaction refines the answer; it must not be needed to see one.

Check every link against the test above; drop a link that serves no step of the path.

## 5. Build

Write `dashboards/<short-name>/index.html`: one self-contained page, real data inlined, D3.js v7 from the pinned CDN (`https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js`), no other library, no build step, no server. Layout: the page header holds the persona's overall question; the overview runs full width at the top, the drill-down views below it in reading order of the path, the details panel at the side or bottom. Keep one `state` object and one `update()` that redraws every view from it, so every view stays in sync and resizes with the window. Reuse each view's drawing code and headline from its prototype. Follow the titles, craft and encoding rules of [viz-prototype step 3](../viz-prototype/SKILL.md#3-build-one-file); headlines describe the default state, so recompute them with your data script.

Check before you show it: take screenshots with a headless browser of the default state and of two or three selections along the path, look at each, and fix clipped labels, empty views after a filter, and views that don't react.

Next to it, write `dashboards/<short-name>/decisions.md`: `# Dashboard decisions: <overall question>`, then decision rows `| D<n> | decision | source |` (source **doc**, **data**, **assumed** or **user**, as in viz-prototype) in sections: 1. Analysis path (each view, its level, its question and the explanation it tests), 2. Arrangement (juxtapose or superimpose per view, partition, layout), 3. Links (what each interaction filters, highlights or reveals), 4. Changes to the chosen designs, 5. Open (every **assumed** decision as a checklist), 6. Feedback, 7. Outcome.

## 6. Let the user react

Give the user the absolute path of the page and walk them along the path in two or three sentences. Ask whether the overview is the right big picture and whether the drill-downs explain it. A missing explanation is usually a missing question or attribute: hand off to `viz-iterate` (`viz-domain` or `viz-data-abstract`) instead of adding a chart. Revise the same page and `decisions.md` each round, and stop when the user is happy with the path.
