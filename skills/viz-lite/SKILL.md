---
name: viz-lite
description: The viz workflow in light form (domain, data, task, encoding, D3 prototype, iterate, integrate), a few lines per step, ending in charts to react to.
disable-model-invocation: true
---

The suite's workflow, every step kept and each one short. A step costs a few lines, not a document, and the effort goes into the D3 charts. Do steps 1–5 in one turn without stopping: the user corrects them after seeing charts.

This skill stands in for the others, so stay here when a hint asks you to load `viz`. Each step below is the light form of the skill it names; don't load those. No subagents, npm or React. The project's and the user's own conventions win, and existing `docs/visualization/` files are used as they stand and left unchanged.

## Set up

In `viz-lite/<slug>/` in the project root:

```
python <this skill's folder>/load.py <data file> data.js
cp <this skill's folder>/template.html index.html
```

The first prints the columns and writes every row to `DATA`; never read rows into context (a short script that prints totals is fine). Leave `index.html` unread and unedited. You write one file, `sketches.js`, which opens with the record of steps 1–4:

```js
/* 1 domain:   reader (one specific person, moment of use); question in their words; real need
   2 data:     one row is …; attributes used (type); derived (from what, per what); traps
   3 task:     action + target + data
   4 encoding: 3 candidate charts; for each, mark and attribute → channel
   assumed:    every guess, riskiest first. user: what they said or confirmed, changed only by asking */
const SHOW = [1, 2, 3];
sketch(1, "Measure by subject, unit", node => {
  const { g, w, h } = frame(node);   // frame(node, {top, right, bottom, left}) for other margins
  // draw from DATA with d3; tip(marks, d => "hover text")
});
// sketch(n, title, draw, 2) is twice as wide; const x = pick(node, "airport", names) before frame() adds a dropdown
```

## The steps

1. **Domain** (`viz-domain`): who, what they decide, and the question behind the request. A chart request gets its real need. Several questions: up to three, the one the decision rests on first, with three sketches; each other question gets one.
2. **Data** (`viz-data-abstract`): from the profile. Types by meaning, not storage: categorical, ordinal, quantitative. Traps: missing spellings, duplicates, a category that swallows the rest, recording that changed over time.
3. **Task** (`viz-task-abstract`): drop "show" and "plot"; write what the reader does (compare, find the extremes, follow a trend) to which target.
4. **Encoding** (`viz-encoding`): three candidates from the families in [chart-atlas.md §1](../viz-encoding/references/chart-atlas.md#1-by-task-target) that this reader reads at a glance. The attribute the task turns on gets position or length; colour is for categories, or an ordered scale for an ordered attribute. They differ in mark or in what is compared, never only in colour, axis or sort order.
5. **Prototype** (`viz-prototype`): draw all three, so the user chooses by looking. Bars from zero, a unit on every number, a rate with its n, unknowns and tiny groups out of rankings, no average line across the dots it summarises, titles and labels as names and values only. Legend or control only where the chart can't be read without it.

```
python <this skill's folder>/../viz-prototype/scripts/shot.py <absolute path of index.html> <out.png> --width 1400 --height 750
```

Fix only what is broken, then one more shot and no third. Open the page and reply briefly: steps 1–3 in a line each, one line per sketch, the one you'd take, the riskiest guess, "keep, drop, mix or pivot?".

6. **Iterate** (`viz-iterate`): place the reaction at the earliest step it touches, correct that line in the record, then redo only what follows from it. A new idea is a new `sketch` with the next number; dropping one is taking it out of `SHOW`. One shot, at most three lines back.

"Keep" means leave that chart as it is. Only when the user says a chart is the one, finish it: take that question's other sketches out of `SHOW`, then order, direct labels, hover with the figures, checked against its [fit check](../viz-encoding/references/chart-atlas.md#reading-an-entry) and the [words and lines rules](../viz-encoding/references/interaction-craft.md#what-pages-share-and-what-is-their-own). Then say in one line whether it still answers the question and task of steps 1 and 3.

7. **Integrate** (`viz-integrate`): once each question has its chart, put them in `SHOW` in the order the reader asks them, with one `pick` name for what they share and the same colour and name for the same value everywhere.

For tests, a benchmark, a shipping spec or a real app, name `/viz-prototype` or `/viz-integrate`, which can start from the record.
