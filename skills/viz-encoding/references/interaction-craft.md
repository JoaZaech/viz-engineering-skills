# Interaction craft: glance first, drill on demand

Tooltips, labels and controls: decided in viz-encoding ([step 5](../SKILL.md#5-idioms--what-the-persona-manipulates)), built by `viz-prototype` and `viz-integrate`.

| You are | Read |
|---|---|
| deciding idioms (viz-encoding) | Three layers, The drill, Controls, Scales, Legend; Links between views when there are several |
| building or checking a page | all of it, ending with Done when |
| following a link to one section | that section |

## Three layers

**Details-on-demand**: each layer earns the next.

1. **Glance** (5 seconds, no hover, no click): the default view alone gives the persona the answer, sorted, filled and directly labelled, carried by one main chart. The page fills the window as a dashboard of bordered panels on one grid, the main chart widest. A split the first reading doesn't need (season, group, year) waits behind one control that redraws that chart. One chart that answers every part beats two views of it: a bar of ratios beside the lines they are read from is one chart too many.
2. **Hover**: only what the page doesn't already show: what a value is made of, the value of an unlabelled mark, the other series at that position. A mark whose name and value are printed gets a highlight and no tooltip ([Tooltips](#tooltips)).
3. **Drill** (click, brush, switch): everything deeper (breakdowns, definitions, records), and any fact that needs more than a small table.

## The drill

The drill follows this page's task. Read the query of the task behind the click in `docs/visualization/task-abstraction.md` and offer only what it needs:

| The task behind the click | What the click does |
|---|---|
| **identify** one item | shows that item's details; the next click replaces them |
| **compare** several items | adds the item to one chart with one pair of axes, in a colour its mark in the source list repeats, and a second click removes it (`ui.pick` in the page kit); at most five, a sixth replaces the oldest; it never pushes apart the rows being compared |
| **summarize** them all, or everything it needs is already drawn | no item drill |

The detail follows the task's target:

- **How large or unusual one item is** among all of them: a histogram of all with that item marked and the share it is judged against shaded, both figures in fixed cells above the chart, keyed to mark and shading by colour. A row of hundreds of overlapping dots shows neither how common a value is nor how good.
- **How it changed over time**: the course as a line, not a table; for compare, lines laid over each other.
- **What a value is made of**: the parts that add up to it.

What a drill opens is **one bordered block**, clearly apart from its chart: the item's attributes as one table row under their headings, then each chart under its own figures. Columns and controls keep their places whichever item is chosen; none is sized to the current item's text.

## Tooltips

- **One line of two values at most, or a small table**: name, value, unit, each in its own cell under its heading (`Days` over `13`), numbers formatted as on the axis, marks named as on the chart.
- **A count and its share each get a named column** (`Days` `8`, `Share` `80%`). A breakdown has one row per group (a bar as long as the group's total with the counted part filled, segmented per item while countable and solid beyond; then a count and a share column, each headed with what it holds) and a total row.
- **A tooltip holds nothing to study**: no definitions, rankings or inner lists.
- **Every row of a tooltip or drill panel is names and values in cells**, down to the last one.
- **A definition or case count the reader may need goes in the hover of the name or mark** it belongs to (a KPI or derived measure on its label, not on data marks), as `name: value` (`Empty: 2 bikes or fewer`). What a caveat would have said is fixed in the comparison, not written beside it.
- **A mark's name and value label acts like the mark** on hover and click.
- **The pop-up leaves with the pointer**, after a click too. Click only when it changes another part of the page, and show what is selected and how to clear it.

## What pages share, and what is their own

Pages belong together because the same thing means and does the same everywhere. Their layout has no part in that.

| Shared by every page | Written in | Built in |
|---|---|---|
| **Variables**: name, unit, colour, sign, and the range of a common axis | `docs/visualization/shared-encoding.md`, `docs/visualization/colors.md` | `prototypes/shared.ts` |
| **Interactions**: hover, click to select, the legend switch, the controls and their options | this file, the Shared controls table | the [page kit](../../viz-prototype/kit/README.md) |
| **Scales**: the same variable on the same kind of axis, rescaled by the same gestures | [Scales](#scales) | the page kit |

**Each question decides its own prototype page** (the app keeps each whole and adds what they share, in [views-and-linking §3](../../viz-integrate/references/views-and-linking.md#3-the-workspace)): which charts, how large, side by side or stacked, whether there are KPIs and where they sit, where the legend goes. Two questions with the same page skeleton need a reason.

Wherever the parts sit, every part is a cell of the page's grid and shares its edges.

### Words on the page

- **The title is top left** and names the subject and unit (`Bike trips per day by station`), with the controls at its right. When two charts have different units, each chart title carries its own. A fixed comparison window belongs in the chart title.
- **Names and values only**: the measure or subject, axis, series and category names, values, units, dates, each at most 6 words. No finding, explanation, instruction, question or judgement in heading, caption, note, legend or hover (`renewables' share`, `55 %`): the reader draws the conclusion. The data's source, its last date and how a figure is counted go in the docs and the project README. An app's state messages (empty, filtered to nothing, loading, stale, error) are the exception: one short line naming the state, with the action that fixes it ([states](../../viz-integrate/references/shipping-patterns.md#5-states-and-scale)).
- **Every number on the page has a unit** a reader finds without searching.
- **A label on a mark is `value unit`** (`€699/MWh`, `55 %`), plus its date or name where no axis or legend gives it. Which marks carry one is set before the rows are read (every bar, or the highest, lowest, latest or selected point), so any dataset gets the same labels; the rest is read from the axis or the hover.
- **Each value has its own place**: on its mark, or in a column under its heading.
- **Labels stay close to their thing**, with clear space from lines, bars and other labels; an axis name sits right at its axis.
- **A figure about a chart belongs to that chart**: at its mark when the mark stays put; if it changes with the selection, in a fixed place in the chart's heading, keyed to its mark by colour. The part a share counts is shaded.

### Areas, lines and thresholds

- **A highlighted area is a rule applied to the loaded rows** (`10th–90th percentile`, `top 10 %`), named by that rule, so new data moves it; draw one where the task asks what is typical, unusual or extreme. A fixed number on a chart comes from outside the data (a legal limit, a capacity, the user's own target), never a range, cut-off or date window read off today's rows. Brackets, tiers, "best/worst" tags, takeaways and verdicts stay off.
- **A panel shows the items or their summary**, and the question picks which: the typical level per group is one mark per group (a bar, or a dot at the average); spread and outliers per group are a box plot (a range bar for a general audience); which items and how many are the dots alone. A question that needs both shows the summary, and a click on a group opens its items. So no average or median line or segment crosses the dots it summarises. Lines that may cross dots: a draggable threshold, and a fitted trend line when the task asks how one attribute depends on another.
- **A threshold the question turns on** (a floor, a cut-off, break-even) starts at a number from outside the data, or else a rule on the loaded rows (median, 90th percentile), and is dragged in the chart; everything counted against it recalculates. A line that states a computed figure, such as an average, is not a threshold and stays put.
- **Where a threshold's two sides are two named groups the question contrasts**, each gets its own bordered box with its name, the draggable line between them. Corners are square: rounded ones cut into the bars and baseline.

## KPIs

**Most pages need none.** A KPI is for a figure the question asks for that no labelled mark shows (a total over the marks, a share, a count). When there are KPIs:

- They form one group of up to four, most important first, above or beside the chart it sums up, or under the title when it is about the whole page.
- Each is name, value, unit, all **data-ink**. A change is a signed number (`+27 trips`).
- They follow the selection and the legend like every other number.

## Scales

- **Every quantitative position or length has an axis**, value labels or not: ticks with their unit, a gridline per tick, a name for the axis and a zero line where the marks grow from zero. Every scale shows its unit, in tick labels (`40%`) or as a name at the axis (`days`); colour and size legends too.
- **Parts read together connect visibly**: the same items in the same rows, a shared axis over the same range, or the same item highlighted in each. If the eye can't carry an item or a date from one part to the other, merge them, stack them on one axis, or make them separate pages.
- **Charts side by side in the same unit share one scale**, kept when a split switches. **Charts side by side over time show the same stretch of time**, whatever their units; one that starts later keeps the shared axis and leaves the gap empty. Panels on one scale show one set of ticks, not a copy under each.
- **Every series over an axis has a crosshair**: a line at the pointer across all panels sharing that axis, with each series' value there. A hover value is one the reader can see in the picture: a derived figure the task needs is drawn, not hidden in a hover.
- **An axis rescales only where the task needs a closer look**: marks too dense to tell apart, or a long series where one stretch matters. Never bars, histograms or any length from zero, which rescaling cuts off, and never a chart whose items already read, such as a short ranked list. The default shows all the data.
- **The page kit supplies the rescaling gestures and the way back** ([kit, Axes](../../viz-prototype/kit/README.md)), the same everywhere. Carrying a zoom to another chart is a [link between views](#links-between-views).

## Links between views

Views are independent until a link earns its place. Decide each link for each pair of views from the task: say what the reader learns in the second view, and check what the link does to it (marks cut off, the view emptied, things jumping). A link works in both directions when both views can start it.

| Link | Add it when | Leave it out when |
|---|---|---|
| **Hover**: pointing at an item marks it in the other view | the same item is in both and the task reads it in both, such as where a ranked row sits among all | the views hold different things |
| **Selection**: a click shows the item in the other view | that is the task's drill | the click would only repeat what is already marked |
| **Filter**: a limit or category narrows the other view | that view answers the question for the subset | it is the context the subset is judged against |
| **Shared scale or zoom** | the task reads positions across both, such as two series over the same dates | the views do different jobs: zooming an overview cuts a ranking off |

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

The widget follows from the number of options: segmented for 2–5, a dropdown for 6 or more. Limit is a slider, **unless it is a line in a chart: then the reader drags that line** (arrow keys when focused) and there is no slider. In the integrated app, options read from the rows follow [Data that grows](../../viz-integrate/references/views-and-linking.md#38-data-that-grows) instead of the count. **Selecting an item is not a control**: the reader clicks the mark, the selection appears as a chip in the bar, and a second click, the chip or Esc clears it.

- **None by default, two at most** (the legend is not counted): only when the question has two answers the reader must switch between. Clicking a mark comes before a control.
- **The default is the answer**: the reader never has to touch a control to understand the chart.
- **An uncertain definition is never a control.** When you doubt a time window or a grouping, choose one, record it as **assumed**, and write in `decisions.md` whether the finding holds under the alternatives. Limit is for a threshold the *question* leaves open; a definition a block doc calls tunable is tuned in the model. The exception is a cut-off drawn on the chart: it can be dragged, because the reader's own may differ.
- **Leave out what helps the author, not the reader**: a log/linear switch, a re-sort, a "compare all periods" overlay. If the default scale hides the answer, the default is wrong.
- **Option labels in the reader's words, two words or fewer** (`Winter`, not `Dec–Feb`); where the word leaves its range open, show what it covers (`Winter (Dec–Feb)`).
- **The same control has the same options on every page**, written once in the Shared controls table of `docs/visualization/shared-encoding.md`.
- **Immediate and stable**: each change redraws at once (the feedback times of [step 5](../SKILL.md#5-idioms--what-the-persona-manipulates)); layout, axes and control positions stay put.
- **Keyboard and focus**: every control and clickable mark is reachable by keyboard, with a visible focus ring; more than about 20 clickable marks share one tab stop and are walked with the arrow keys.

### Every control is an icon first

**Every control**, wherever it sits (chart corner, panel header, toolbar, app bar, board, table, menu), starts as an icon: a button, toggle, switch, stepper arrow, picker trigger, action such as Reset, and the name in front of a control (a calendar for Period). It is in words only when:

- it shows a value (`Month`, `2025`, a name, a figure), or
- no icon says it plainly: a reader new to the page could not tell without hovering what it is or does. Try another icon first; two different things never share one.

Every icon has a tooltip and an `aria-label` with the words it stands for, a clickable one is at least 24 px square, and one thing has one icon everywhere, from the project's icon set (`lucide` with shadcn). A control that is on (a pinned chart) shows it by fill or shape as well as any change of colour.

## Done when

Every rule here that applies holds on the built page. Check these by doing them:

- look at the default state for five seconds as the persona: it answers the question with no hover and no click;
- with data loaded, list every string drawn on a chart: none is anything but the title, a name from the data or `docs/visualization/`, a value with its unit, or a date;
- hover the marks: each tooltip adds something, and its numbers match the axis;
- switch each legend entry off: the remaining numbers are recomputed;
- tab through the page: every control and clickable mark is reachable with a visible focus ring, and every icon is named on hover and to a screen reader;
- reach everything deeper the task needs by a gesture the reader would try (click, brush) or a control labelled for it.
