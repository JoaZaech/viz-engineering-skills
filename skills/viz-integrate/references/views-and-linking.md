# Connected Views and Linking

The chosen designs become one **workspace**: a frame with a **view** per design, a **context** the views share, and clear ways between them (Munzner ch. 11–13).

## Contents

Planning ([viz-integrate](../SKILL.md) step 3): §1–§3. Drill-down or several series: §4–§5. Building: §6. Checking: §3.6 and §7.

1. [Principles](#1-principles)
2. [The answer path](#2-the-answer-path)
3. [The workspace](#3-the-workspace): brief, inventory, context, navigation, naming and layout, walk, board, data that grows
4. [Juxtapose or superimpose](#4-juxtapose-or-superimpose)
5. [Drill-down and linking](#5-drill-down-and-linking)
6. [Craft](#6-craft)
7. [Faults to catch](#7-faults-to-catch)

---

## 1. Principles

**Simple beats complete.** The persona grasps the screen in about five seconds: the main number, then its shape. Every chart and number answers what the others can't; a headline figure the persona would act no differently on is cut.

**Questions are design input.** The page shows topic names ("Prices", "Trade") and data. Question text, `Q1` labels and finding sentences stay in the docs: findings change with context.

**Every element works.** Each thing outside the data changes what is shown or says what is shown. The page carries [names and values only](../../viz-encoding/references/interaction-craft.md); source, data date and method go in the docs. Undoing belongs to the control that did it, and the address bar shares the screen, so a button appears when the persona's flow names its move.

**Know the kind**, and record it in one sentence from the persona's moment of use (**assumed** if the domain doc is silent):
- **Strategic:** few measures over months or years, coarse grain, targets, little interaction.
- **Analytical:** why something happened; rich context, linked views, full drill-down.
- **Operational:** a live process; current state and deviation first, finest grain, little history.

## 2. The answer path

For each question, before drawing:
1. **View:** where the answer is, and the context it needs.
2. **Number:** the figure that answers it, labelled on its mark, else beside the chart or in the view's navigation entry.
3. **Shape:** the chart that shows how the number comes about.
4. **Follow-up:** what the persona asks next, which view answers it, and what selection goes with them.

Each chart gets one line in the record: which part of which answer path only it carries.

## 3. The workspace

Plan in this order, writing each step in section 2 of the record.

### 3.1 The layout brief

One block per stakeholder (primary persona first). Give each fact the place it was read from; mark a fact no doc gives **assumed**.

| Fact | Read from | What it decides |
|---|---|---|
| **User story:** trigger, moment, what they read, decision, where next | the flow from SKILL.md step 2 | the opening view, the order of views |
| **Moment of use:** when, where, device, how much time | the persona's S row in `domain-situation.md` | the screen designed for, text size |
| **Day-to-day work, today without it** | the same S row | familiar arrangements and words to keep; whether they collect and arrange charts themselves (§3.7) |
| **Goal and decision** | the S row and the T rows | which number leads and where the action sits |
| **Chart literacy** | the S row, or **assumed** | how much a view can carry, how plain its controls are |
| **Task ranking** | `task-abstraction.md` §3 | which view comes first after the start page |

A stakeholder with a different moment of use (a manager who glances weekly) gets their own screen from their own brief.

### 3.2 The view inventory

One row per chosen design: its view, what it shows (seen in your screenshots), the key it runs over (time, item, category), **what can be selected on it**, **which context it can obey**, and its smallest readable size.

Each design is **one view, whole**: its charts, their arrangement and its own controls, as in the prototype. Two views may show the same measure when each needs it for its question. Merge or cut charts only when the user asks. Two views stand side by side only where the flow relates them and both stay readable.

Done when every chosen design has a row and none lost a chart.

### 3.3 Set the context

The **context** is the selection that means the same in more than one view: usually a period, sometimes an item or category.

- **Any view writes it, every view reads it.** A year, month, day or item picked on a chart is still picked in the next view, at the closest grain that view has. A view whose design cannot obey it stays as designed, with the context control shown inactive; redesigning it is a question for the user.
- **One place shows it**, with its clear control, in the same spot on every view.
- **Its options come from the data**, and its control suits the key and [holds when values multiply](#38-data-that-grows): a stepper, range picker or timeline for time, a combobox, map or ranked list for places and items.
- **Links inside a view** (hover, selection, filter, shared zoom) follow [Links between views](../../viz-encoding/references/interaction-craft.md#links-between-views).
- **A view's own settings stay in the view** (a threshold, an interval, a legend).
- **One state in the address:** view, context and settings, so Back works and a link restores the screen.

### 3.4 The frame and navigation

One frame holds still while views change. Above every view, the same two rows, each on a surface like the panels' (fill and edge):

- **App bar:** the view's title, the context and the app's actions. All are on every view, greyed where one does not apply, so none appears, moves or vanishes. What comes and goes with a selection (the clear control) is added at the far end, where it pushes nothing.
- **View bar:** this view's settings on the left, its legend on the right. A design's own toolbar is re-laid into it: the controls are the design's, their place and component the app's.

One job, one component everywhere: one for picking among a few options, one for a legend, one for clearing a selection. [Every control is an icon first](../../viz-encoding/references/interaction-craft.md#every-control-is-an-icon-first), one icon per thing.

- **Navigation is a menu of views** (a side bar on a desk screen), in story order under short topic names. Each entry carries its view's headline figure for the current context, and the menu says which context that is.
- **A start page**, when the persona needs a first glance across questions: one entry per view with its figure and a chart read at that size (labelled scale, context marked). Where the shape would have no scale, show the number alone.
- **Ways across:** where the flow goes from a mark to another view, that mark offers it, and arrives with the selection.

### 3.5 Name things and lay out

**Name for the work, not the rows.** Menu entries, buttons and titles name topics, actions and kinds of data; options and dates come from the loaded rows. The test: load another year of data, and every label and control is still true. A preset named after something found in the data ("the crisis") stays out; an event the domain docs name may title its topic. Word controls by their job, relative to what is loaded: `Period`, `Compare with`, `Previous period`, `Latest`, never `2024 vs 2025`, `All five years` or `Both regions`.

**Layout.** Design for one screen, the persona's; a layout for another size, a phone above all, is built only when the user asks. Each view fills the frame at that size (about 1440 × 900 for a desk laptop), its lead chart visible without scrolling; a view with more below scrolls within itself. Panels on a view stay where designed.

### 3.6 Walk it as the persona

Walk the user story in one session, without reloading, before building and again on the built app:

- it opens on a first number with the comparison it is read against;
- each next question is one menu entry away;
- a period or item picked in one view holds in the next, and the menu figures follow;
- every control's name says what it does to someone who has never seen the app;
- the action or decision the story ends on is in reach;
- a supporting stakeholder finds their answer on their own screen.

When a step fails, change the plan and walk it again. Record the walk and its result.

### 3.7 The board

Only when the persona needs to collect charts into their own view: [board.md](board.md). Otherwise the workspace has none.

### 3.8 Data that grows

Treat the loaded rows as today's snapshot of data that keeps arriving: more periods, items, categories, measures and larger values, even if the file in hand never changes. New rows change the contents of **every component that changes or describes what a chart shows**, listed below or not, never its design.

Ask of each component:
- **Size:** does it take the same room with ten times the values?
- **Words:** is its label still true? It names the job ([§3.5](#35-name-things-and-lay-out)).
- **Source:** are its options, range and default read from the rows?

**Pickers** (context, view settings, filters, comparison). A **closed** set is fixed by its meaning (`Month · Quarter · Year`, `Share · Amount`): segmented for up to five, a dropdown beyond. An **open** set is read from the rows (years, months, sites, products): its control takes the same room for 3 values as for 300, however few today. For open sets this replaces the count rule of [Controls](../../viz-encoding/references/interaction-craft.md#controls).

| What is picked from an open set | Control |
|---|---|
| one period | a stepper `‹ 2025 ›` whose value opens the list |
| a stretch of time | a from–to range picker, or a brush on a timeline; presets only relative (`Latest`, `Last 12 months`, `All`) |
| one item or category | a searchable combobox |
| several of them | the same with checkboxes, summed up as `3 selected`, with one clear control |

| Component around the charts | As the data grows |
|---|---|
| legend, tabs, selection chips, headline figures, table columns, small multiples, series on one chart | each has a limit and a stated way past it: the largest few and `Other`, a scrolling or searchable list, pages |
| sliders and draggable limits | bounds and step come from the rows; a threshold the question names stays |
| interval switch | offers the levels the rows can fill; the default turns coarser as the span grows ([§5](#5-drill-down-and-linking)) |
| comparison | any loaded periods or items; by default the latest against the previous, over the same stretch while the latest is incomplete |
| titles, figures, tooltips, axes, navigation entries | period and names filled in from the rows; number formats step up (`k`, `M`); long names truncate, in full on hover |
| saved state (address) | `Latest` is saved as latest and moves forward, a picked period stays, a value no longer in the rows falls back to the default |

Where a prototype's model or spec lists years or names in code, the app derives them from the rows instead: the one change to what moved over.

## 4. Juxtapose or superimpose

Decide several series or groups with [viz-encoding step 5](../../viz-encoding/SKILL.md#5-idioms--what-the-persona-manipulates): **superimpose** when few groups are compared at the same x, **juxtapose** (small multiples, shared axes) when groups are many, lines tangle, or each group's own shape is the task.

## 5. Drill-down and linking

Drill-down redraws the marks at the new level, from the whole range to a single day and from all categories to one.

- **Zoom** when the task asks what happens inside a period: selecting it (context control, brush, click on a mark) rescales the time axes, recomputes every domain and offers the way back out; with a comparison, the axis spans both periods and marks each. **Keep the whole range** and mark the periods when the answer is the trend.
- **Granularity** is a view's own switch, offering the levels the data supports. **Sum** quantities, **average** rates and prices (volume-weighted where the domain does), recompute **shares** as sum of part over sum of whole. Default to roughly 30–120 points per axis, step down on zoom, let a click override, and name the level in the tooltip.
- **Category** clicks join the context when other views have that category. The chart clicked fades the unselected items (same hue), and views that receive the pick draw it. Record the fade as a View override in `docs/visualization/colors.md`.
- **Comparison:** each headline figure shows its change against a reference the domain names, else the previous period of equal length. A period compared with itself shows none.
- **Details on demand:** hover gives exact values; a click zooms in or lists the records.
- **Opening state:** the most relevant period at a readable grain, every chart filled, before any click.

## 6. Craft

Follow [viz-prototype step 2](../../viz-prototype/SKILL.md#2-build-the-one-combined-prototype) for font, colours (`docs/visualization/colors.md`), gridlines and labels, and [interaction-craft.md](../../viz-encoding/references/interaction-craft.md) for controls and tooltips (at most two controls per view).

- **Design system first.** Controls, cards and type come from shadcn/ui, or the host app's library ([app-stack](app-stack.md)). Hand-rolled styling is for marks only.
- **Quiet frame.** The current view shows in the menu by surface and ink; charts that share an axis share margins, so a date sits at the same x.
- **Calm marks.** Keep the design's marks; adjoining fills get a hairline of surface. Position and length carry values; one y axis per chart.
- **Thumbnails read or go.** A sparkline stays only if its shape tells the persona something at that size.
- **Washes mark a narrowing.** With everything selected, nothing is shaded.
- **Legible ink.** Values and titles in the primary ink, secondary text at 4.5:1 contrast or better, nothing under 11px.
- **Full height.** The stage takes the height left over, so no region sits half empty beside a squeezed one.
- **Colour is scarce.** Greys for context; strong colour for the series that matter, the selection and alerts.
- **Words:** panel titles of 2–6 words with the unit, axis labels, direct labels or a compact legend. Event marks ("Nuclear exit") come from the docs or the user.
- **Trust:** each derived figure has its definition in the docs and matches the prototypes and [metrics as code](shipping-patterns.md#3-metrics-as-code) for the same period. Compare each headline figure with what the persona's sources publish for that period; explain a gap in the record or raise it with the user.

## 7. Faults to catch

Screenshot the start page, every view and one selection made on a chart then carried to the next view, at the designed size. Look at each as the persona would:

- **floating:** a control or legend on the bare page, outside every surface;
- **annotated:** a line naming source, date or method, or an instruction in a title or unit;
- **shifting:** across views, a control in the top two rows that moved, vanished or changed look for the same job;
- **isolated:** a selection lost on switching views; a view or menu figure unmoved by the context without saying why;
- **recut:** a design's chart missing, merged or squeezed below readable size;
- **overfit:** a component more data would falsify, resize or leave stale ([§3.8](#38-data-that-grows)), such as one button per year;
- **idle:** a banner, button or control that neither changes nor names anything;
- **unthemed:** shadcn's default colours, or a UI colour that reads as a data colour ([theme](theme.md));
- **ugly:** heavy borders, faint text, hundreds of slivers, an unreadable thumbnail, a wash over everything, a wide empty region;
- **wrong:** totals that differ between granularities, averaged shares, a period compared with itself, a period that only greys out when zoom was due;
- **broken:** clipped or overlapping labels and marks (domains come from the rows shown), empty charts after a filter, page scroll at the designed size, a drag that moves a panel instead of brushing.

Done when every one of these screenshots, taken since the last change that could affect it, shows none ([looking](../../viz-prototype/references/build-craft.md#looking)).
