# Interaction craft: glance first, drill on demand

How an interactive visualization reads and feels: its tooltips, labels and controls. Decided in viz-encoding with the encoding ([step 5](../SKILL.md#5-idioms--what-the-persona-manipulates)), built in `viz-prototype` and by `viz-integrate`. One source for all three: they point here instead of restating it.

Three layers, each earning the next:

1. **Glance** (5 seconds, no hover, no click): the default view alone gives the persona the answer, with one chart that carries it. The page uses the whole window as a dashboard: a header row (title left, controls right) over bordered panels on a grid, the main chart widest; never a centred block floating in empty space. A split the first reading doesn't need (season, group, year) waits behind one control that redraws that chart, instead of stacked rows of the same chart. Title, direct labels and the sorted, filled default state carry it. **Every title and direct label is a short phrase — a noun phrase or fragment naming what the mark is — never a full sentence.** The label reads `renewables' share`, not `share rises as the conventional line falls below renewables`; the chart itself shows the rise and the crossing, so the words only have to name what is plotted.
2. **Hover**: only what the page doesn't already show: what a value is made of, the value of an unlabelled mark, the other series at that position. A mark whose name and value are already printed gets no tooltip, only a highlight. Nothing a reader must study.
3. **Drill** (click, brush, switch): everything deeper (breakdowns, definitions, the underlying records) arrives by an action the reader chose.

A fact that needs more than a small table goes to layer 3, never into a tooltip.

**The drill follows the task, never another page.** Read the query of the task behind the click in `docs/visualization/task-abstraction.md`, and offer only what that query needs:

| The task behind the click | What the click does |
|---|---|
| **identify** one item | shows that item's details; the next click replaces them |
| **compare** several items | adds the item to one chart with one pair of axes, in a colour its mark in the source list repeats, and a second click removes it (`ui.pick` in the page kit); at most five, a sixth replaces the oldest; it never pushes apart the rows being compared |
| **summarize** them all, or everything it needs is already drawn | no item drill |

What the detail shows follows the task's target:

- **How large or unusual one item's value is** among all of them: a histogram of all with that item marked, the share it is judged against shaded, and both figures in fixed cells above the chart, keyed to the mark and the shading by colour. A row of hundreds of overlapping dots shows neither how common a value is nor how good.
- **How something changed over time**: the course as a line, not numbers in a table; lines the reader can lay over each other when the query is compare.
- **What a value is made of**: the parts that add up to it.

## Tooltips

- **Name, value, unit**, each in its own cell of a small table under its heading (`Days` over `13`). Same number format as the axis.
- **A count and its share go in named columns**, never `8 of 10` or `8 of 10 · 80%`. For a breakdown, one row per group: a bar as long as the group's total with the counted part filled (segmented per item while countable, solid beyond), then a count column and a share column, each headed with what it holds, and a total row. Never a horizontal strip of values.
- **Words from the axis.** Name the mark as the chart does; skip sentences, definitions, rankings and inner lists.
- **No sentence, anywhere in the tooltip or the drill panel — never ever.** Every row is names and values in their own cells; there is no footer, caption or summary line stating the finding in words (not `share rises as the conventional line falls below renewables`). The numbers make the point; a conclusion in prose is never added.
- **A mark's name and value label acts like the mark:** what a click or hover on the line, bar or dot does, it does on its label.
- **The pop-up leaves with the pointer.** A click never pins it. Click only when it changes another part of the page, and show what is selected and how to clear it.
- **Definitions live on the label**: a KPI or derived measure explains itself in a tooltip on its *label*, not on the data marks.

Before: four-line paragraph with "13 of 137 cancelled days have 7 or more rainy days left (9%). What is inside 7+: …". After: a two-row table with the columns `Rainy days`, `Days`, `Share` (`7+`, `13`, `9%`), and a click on the bar shows what is inside 7+.

## What pages share, and what is their own

Pages belong together because the same thing means and does the same everywhere. Their layout has no part in that.

| Shared by every page | Written in | Built in |
|---|---|---|
| **Variables**: name, unit, colour, sign, and the range of a common axis | `docs/visualization/shared-encoding.md`, `docs/visualization/colors.md` | `prototypes/shared.ts` |
| **Interactions**: hover, click to select, the legend switch, the controls and their options | this file, the Shared controls table | the [page kit](../../viz-prototype/kit/README.md) |
| **Scales**: the same variable on the same kind of axis, rescaled by the same gestures | [Scales](#scales) | the page kit |

**Each question decides its own prototype page** (the app keeps each whole and adds what they share, in [views-and-linking §3](../../viz-integrate/references/views-and-linking.md#3-the-workspace)): which charts, how large, side by side or stacked, whether there are KPIs and where they sit, where the legend goes. Work it out from the question; two questions with the same page skeleton need a reason. Three things hold wherever the parts sit:

- **The title is top left** and names the subject and unit (`Bike trips per day by station`), with the controls at its right. When two charts have different units, each chart title carries its own. A fixed comparison window belongs in the chart title.
- **Parts share edges.** Every part is a cell of the page's grid.
- **The page carries names and values only**: a title naming the measure or subject, axis, series and category names, values, units, each at most 6 words. The reader works out the answer and how to get at it from the marks. No sentence and no question anywhere: heading, caption, note, legend, hover, empty state or instruction. The data's source, its last date and how a figure is counted are recorded in the docs and the project README, off the page.
- **A highlighted area is a rule applied to the loaded rows**, such as the `10th–90th percentile` or the `top 10 %`, named by that rule, so new data moves it. Draw one where the task asks what is typical, unusual or extreme. A fixed number on a chart comes from outside the data (a legal limit, a capacity, a target the user set for themselves); a range, cut-off or date window read off today's rows is never one. Brackets, tiers, "best/worst" tags, takeaways and verdicts stay off.
- **A panel shows the items or their summary**, and the question picks which: the typical level per group is one mark per group (a bar, or a dot at the average); spread and outliers per group are a box plot (a range bar for a general audience); which items, and how many, are the dots alone. A question that needs both shows the summary, and a click on a group opens its items. The one line that crosses dots is a threshold the reader can drag.
- **A label on a mark is `value unit`** (`€699/MWh`, `55 %`), plus its date or name where no axis or legend gives it. Which marks carry one is set before the rows are read: every bar, or the highest, lowest, latest or selected point, so any dataset gets the same labels. Whatever else a reader asks of a mark (when it came back, how long that took) they read from the axis or the hover.
- **No separator-joined strings**: facts are never chained with a middle dot, pipe or dash into one line (`datsun 510 · 4 cyl · Japan`); it reads as generated filler and hides which figure is which. Each value has its own place: on its mark, or in a column under its heading.
- **A threshold can always be dragged.** A line that splits the data into the two sides the question asks about (a floor, a cut-off, break-even) starts at a number from outside the data, or else at a rule on the loaded rows (the median, the 90th percentile), and is dragged in the chart; everything counted against it recalculates. A line that states a computed figure, such as an average, is not a threshold, stays put and never crosses the dots it summarises.
- **The two sides of a threshold read as two places**: each in its own bordered box with its name (square corners: a rounded one cuts into the bars and baseline), the draggable line between them.
- **A figure about a chart belongs to that chart**: at its mark when the mark stays put. A figure that changes with the selection has a fixed place in the chart's heading, keyed to its mark by colour, so the eye finds it where it was last time. The part a share counts is shaded.
- **The reader draws the conclusion**: a number carries its unit and nothing that judges or compares it (`55 %`, not `quicker than 55 %`); the position or shading says what it counts.
- **What a drill opens is one bordered block**, clearly apart from the chart it came from: the item's attributes as one table row under their headings, then each chart under its own figures. Columns and controls keep their places whichever item is chosen: none is sized to the current item's text.
- **Labels have room and stay close to their thing**: clear space between a label and any line, bar or other label; an axis name sits right at its axis.
- **A definition or case count the reader may need** goes in the hover of the name or mark it belongs to, as `name: value` (`Good day: under 1 mm, 10 °C or more`). What a caveat would have said is fixed in the comparison, not written beside it.

## KPIs

**Most pages need none.** A KPI is for a figure the question asks for that no labelled mark shows: a total over the marks, a share, a count. A figure already printed on a bar or line stays there, and the page has one part less.

When there are KPIs:
- **They form one group, in reading order**, most important first, up to four.
- **The group sits with what it sums up**: above or beside that chart, or under the title when it is about the whole page.
- **Each is name, value, unit**, with nothing under it: no describing line, no comparison in words. A change is a signed number (`+27 trips`). Arrows, trend icons, coloured deltas and a box around each figure decorate without informing.
- **They follow the selection and the legend** like every other number.

## Scales

**Parts that are read together connect visibly**: the same items in the same rows, a shared axis over the same range, or the same item highlighted in each. If the eye can't carry an item or a date from one part to the other, merge them, stack them on one axis, or make them separate pages.

**Every series over an axis has a crosshair**: a line at the pointer across all the panels sharing that axis, and each series' value there. **A hover value is one the reader can see in the picture**: a derived figure the task needs is drawn, not hidden in a hover.

**One chart that answers every part beats two views of it**: a bar of ratios beside the lines those ratios are read from is one chart too many.

**Every chart draws its axes**: ticks with their unit, a gridline per tick and a name for each axis, even when the marks carry value labels. Panels on one scale share one set of ticks: the same ticks repeated under each panel are clutter. **A control option whose word leaves its range open shows what it covers** (`Winter · Dec–Feb`), so a grouping is never a guess.

**Charts side by side in the same unit share one scale**, and switching a split keeps it, so any two bars compare by height. **Charts side by side over time show the same stretch of time**; where one must start later, it keeps the shared axis and leaves the gap empty.

**Every scale shows its unit, every time**: in the tick labels (`40%`) or as a unit name at the axis (`days`). Colour and size legends too.

**Every quantitative position or length has an axis**: ticks, gridlines and a zero line where the marks grow from zero. Value labels on marks come on top of it.

**An axis rescales only where the task needs a closer look** than the default gives: marks too dense to tell apart, or a long series where one stretch matters. Never bars, histograms or any length from zero, which rescaling cuts off; never a chart whose items already read, such as a short ranked list. Where it is offered the gestures are always the same: drag or scroll on the axis, double-click to go back, Reset for all. A small grip marks it, and a rescaled chart shows a reset-zoom [icon button](#every-control-is-an-icon-first) on itself: a way back the reader can see.

- **Time zooms** to the stretch the reader drags over.
- Whether a zoom carries over to another chart is a [link between views](#links-between-views) like any other.
- The default range shows all the data, so the answer never depends on rescaling.

## Links between views

Views are independent until a link earns its place. Decide each link for each pair of views from the task: say what the reader learns in the second view, and check what the link does to it (marks cut off, the view emptied, things jumping).

| Link | Add it when | Leave it out when |
|---|---|---|
| **Hover**: pointing at an item marks it in the other view | the same item is in both and the task reads it in both, such as where a ranked row sits among all | the views hold different things |
| **Selection**: a click shows the item in the other view | that is the task's drill | the click would only repeat what is already marked |
| **Filter**: a limit or category narrows the other view | that view answers the question for the subset | it is the context the subset is judged against |
| **Shared scale or zoom** | the task reads positions across both, such as two series over the same dates | the views do different jobs: zooming an overview cuts a ranking off |

A link works in both directions when both views can start it.

## Legend

Wherever colour or mark tells two or more series apart there is a legend, and **every entry switches its series on and off**. The page is then recalculated from what is left: totals, averages, shares, sort order and scales. A total or balance that now covers only part of the data says so in its title or its closing bar. A KPI whose series is off shows `–`. The last entry stays on; Reset brings all back. A chart whose axis names every bar, and that shares no colour with another chart, needs none.

## Controls

There are four controls, and the thing being changed decides which one it is. Its name and look are fixed:

| Control | Changes | Examples |
|---|---|---|
| **Period** | which stretch of time | `2021 · 2025 · All` |
| **Interval** | how finely time is cut | `Month · Year` |
| **Show** | which subset or measure | `Arrivals · Departures`, `Share · Amount` |
| **Limit** | a threshold the question itself names | `50 %` |

The widget follows from the number of options: a segmented control for 2–5, a dropdown for 6 or more, a slider for Limit, **unless the limit is a line in a chart: then the reader drags that line there** (arrow keys when focused) and there is no slider. **Selecting an item is not a control**: the reader clicks the mark, the selection appears as a chip in the bar, and a second click, the chip or Esc clears it. In the integrated app, options read from the rows follow [Data that grows](../../viz-integrate/references/views-and-linking.md#38-data-that-grows) instead of the count.

Then apply:

- **None by default, two at most** (the legend is not counted). Add a control only when the question has two answers the reader must switch between. Clicking a mark comes before a control.
- **An uncertain definition is never a control.** When you doubt a time window or a grouping, choose one, record it as **assumed**, and write in `decisions.md` whether the finding holds under the alternatives. A slider for your own doubt hands the reader your work. A cut-off drawn on the chart is the exception: it can be dragged, because the reader's own may differ. Limit exists for a threshold the *question* leaves open; a definition a block doc calls tunable is tuned in the model, not on the page.
- **The same control has the same options on every page that uses it.** They are written once, in the Shared controls table of `docs/visualization/shared-encoding.md`.
- **Leave out what helps the author, not the reader**: a log/linear switch, a re-sort, a "compare all periods" overlay. If the default scale hides the answer, the default is wrong.
- **Labels in the reader's words, two words or fewer per option** (`Winter`, not `Dec–Feb`), followed by what it covers where the word leaves that open.
- **The default is the answer.** The reader never has to touch a control to understand the chart.
- **Immediate and stable.** Each change redraws at once (the feedback times of [step 5](../SKILL.md#5-idioms--what-the-persona-manipulates)); the layout, axes and control positions stay put.
- **Keyboard and focus**: every control and every clickable mark reachable by keyboard, with a visible focus ring; more than about 20 clickable marks share one tab stop and are walked with the arrow keys.

### Every control is an icon first

This covers **every control**, wherever it sits (chart corner, panel header, toolbar, app bar, board, table, menu) and whatever it does: a button, toggle, switch, stepper arrow, picker trigger, link-style action such as Reset, and the name in front of a control (a calendar for Period). Each starts as an **icon**: it takes little room beside the chart and leaves the eye on the data. It is in **words** only when an icon can't say it:

- it shows a value (`Month`, `2025`, a name, a figure), which is information;
- no icon says it plainly: a reader new to the page could not tell from the picture alone, without hovering, what it is or does. Try another icon first; two different things never share one.

Every icon has a tooltip and an `aria-label` with the words it stands for, and a clickable one is at least 24 px square. One thing has one icon everywhere, from the project's icon set (`lucide` with shadcn). A control that is on (a pinned chart) shows it by fill or shape, as well as any change of colour.

## Done when (checkable)

Look at the default-state screenshot for five seconds as the persona would, then check:

- the default state answers the question with no hover and no click;
- every string drawn on a chart is the title, a name from the data or `docs/visualization/`, a value with its unit, or a date: list them all, and the count of any other string is zero;
- no panel holds both dots and a line or segment summarising them;
- every highlighted area and threshold start is a rule on the loaded rows or a number from outside the data;
- every tooltip says something the page doesn't already show, in one line (two values at most) or the small breakdown table of [Tooltips](#tooltips), and its numbers match the axis;
- every KPI shows a figure no labelled mark shows, and the group sits with what it sums up;
- every variable has the name, unit and colour it has on the other pages;
- every number on the page has a unit a reader finds without searching;
- every quantitative chart has an axis, and one that rescales does so for a task reason, with Reset to bring it back;
- every legend entry switches off, and the numbers that remain are recomputed;
- every control is one of the four, comes from the kit, answers a need in the question, and there are at most two;
- every [control is an icon](#every-control-is-an-icon-first) a first-time reader understands, or words because it shows a value or no icon would be plain; each icon is named on hover and to a screen reader;
- anything deeper the task needs is reachable by a drill that does what the task's query needs (nothing more), by a gesture the reader would try (click, brush) or a control labelled for it.

## Where the rules come from

- One layout, spacing and legend position across charts; reduce a page by "stripping away anything that could distract": IBM Carbon, [Dashboards](https://carbondesignsystem.com/data-visualization/dashboards).
- Segmented controls for closely related choices, few segments, nouns as labels: Apple, [Human Interface Guidelines, Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls).
- Interaction is "costly", and showing the same data at several levels of abstraction (a tile, a median and the points) raises "the cognitive cost of interpreting" it, so display fewer numbers: Bach et al., [Dashboard Design Patterns](https://arxiv.org/abs/2205.00757), §5.1.
- The four names and the limits on controls and KPIs are this suite's own convention, chosen for consistency, not measured results.
