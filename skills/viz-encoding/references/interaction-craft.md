# Interaction craft: glance first, drill on demand

How an interactive visualization reads and feels: its tooltips, labels and controls. Decided in viz-encoding with the encoding ([step 5](../SKILL.md#5-idioms--what-the-persona-manipulates)), built in `viz-prototype` and by `viz-integrate`. One source for all three: they point here instead of restating it.

Three layers, each earning the next:

1. **Glance** (5 seconds, no hover, no click): the default view alone gives the persona the answer. Title, direct labels and the sorted, filled default state carry it. **Every title and direct label is a short phrase — a noun phrase or fragment naming what the mark is — never a full sentence.** The label reads `renewables' share`, not `share rises as the conventional line falls below renewables`; the chart itself shows the rise and the crossing, so the words only have to name what is plotted.
2. **Hover**: one line naming the mark and its value. Nothing a reader must study.
3. **Drill** (click, brush, switch): everything deeper (breakdowns, definitions, the underlying records) arrives by an action the reader chose.

A fact that needs more than a line goes to layer 3, never into a tooltip.

## Tooltips

- **One line, at most two values:** `<mark name> · <value + unit>`, optionally one comparison (`7+ days left · 13 days (9%)`). Same number format as the axis.
- **Words from the axis.** Name the mark as the chart does; skip sentences, definitions, rankings and inner lists.
- **No sentence, anywhere in the tooltip or the drill panel — never ever.** Every row is `label · value`; there is no footer, caption or summary line stating the finding in words (not `share rises as the conventional line falls below renewables`). The numbers make the point; a conclusion in prose is never added.
- **A breakdown is a drill.** Clicking the mark pins it and opens the breakdown in a side panel, a highlighted second view or an expanded row — still `label · value` rows, with no summary sentence.
- **Definitions live on the label**: a KPI or derived measure explains itself in a tooltip on its *label*, not on the data marks.

Before: four-line paragraph with "13 of 137 cancelled days have 7 or more rainy days left (9%). What is inside 7+: …". After: `7+ days left · 13 of 137 days (9%)`, and a click on the bar shows what is inside 7+.

## Controls

Pick the widget from the attribute the control changes:

| What the reader changes | Widget |
|---|---|
| Two views of the same data (plain / split, count / share) | two-state toggle, or the legend itself made clickable |
| One of 2–5 exclusive categories, or a granularity | segmented control, default pre-selected |
| One of 6+ categories | dropdown, or click the category on the chart |
| Several categories at once | chips, or click-to-toggle marks |
| A range or threshold on an ordered or continuous attribute (time, price) | brush on the chart's own axis, or a slider with its value shown |
| A single item | click the mark |

Then apply:

- **Gesture on the chart before a control bar.** Click a bar to filter, brush a time axis to zoom, click a legend entry to isolate: the reader acts on the thing they look at. A control earns its place only when no gesture does the job.
- **Three or fewer visible controls per view.** More means the view answers two questions: split it, or move the rarest controls behind a "More" menu.
- **Labels in the reader's words, two words or fewer per option:** `Winter · Spring · Summer · Autumn`, not `Dec–Feb · Mar–May …`; `By next week` rather than `Split by next week`. A control's own label names what it changes (`Season`), and sits beside it.
- **The default is the answer.** Controls start in the state that gives the glance read; the reader never has to touch one to understand the chart.
- **Visible state, one reset.** Active selections show as chips or highlighted options, with a single way back to the default.
- **Immediate and stable.** Each change redraws at once (the feedback times of [step 5](../SKILL.md#5-idioms--what-the-persona-manipulates)); the layout, axes and control positions stay put, so the reader's eyes stay where they were.
- **Keyboard and focus**: every control reachable by keyboard, with a visible focus ring.

## Done when (checkable)

Look at the default-state screenshot for five seconds as the persona would, then check:

- the default state answers the question with no hover and no click;
- every title and direct label is a short phrase, never a full sentence (no subject–verb headline);
- every tooltip is one line, two values at most, and its numbers match the axis;
- every control has the widget the table gives for its attribute, a label of two words or fewer per option, a visible state and a reset, and there are at most three per view;
- anything deeper than one line is reachable by a drill, and the drill is by a gesture the reader would try (click, brush) or a control labelled for it.
