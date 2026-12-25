---
name: viz-encoding
description: >-
  Which chart, colour or interaction fits: block 3 (Munzner's How?), deciding per task the diagram, marks, channels, composition and interactions, plus project colours; writes docs/visualization/encoding/q<n>.md. Use after the data and task abstraction, or when asked about a mark or channel, filtering, drill-down, linked views, or small multiples versus overlay. Not for building it (viz-prototype, viz-integrate).
---

**Block 3** of [visualization-blocks.md](../viz-domain/references/visualization-blocks.md): per primary task, one combination of encoding **and** interaction idioms. **Catalog-first:** adapt the best chart that exists rather than composing one from primitives. Present it in text; `viz-prototype` draws it.

Needs `docs/visualization/domain-situation.md`, `data-abstraction.md` and `task-abstraction.md`; if one is missing, run its skill (`viz-domain`, `viz-data-abstract`, `viz-task-abstract`) first.

Running unattended (under `viz-auto`, or handed over): also follow [unattended.md](../viz-domain/references/unattended.md#viz-encoding).

| Reference | Open |
|---|---|
| [chart-atlas.md](references/chart-atlas.md) + `references/atlas/` | steps 1 and 3 |
| [viz-effectiveness.md](references/viz-effectiveness.md) | step 3 |
| [marks-channels.md](references/marks-channels.md), [perceptual-principles.md](references/perceptual-principles.md) | only to settle two competing channels |
| [dashboard-atlas.md](references/dashboard-atlas.md) | step 4, when there are supporting parts |
| [handling-complexity.md](references/handling-complexity.md) | step 5 when a task needs an idiom; step 2 for an aggregate mark |
| [interaction-craft.md](references/interaction-craft.md) | steps 5–6 |
| [colour-definition.md](references/colour-definition.md) | step 7 |
| [encoding-template.md](references/encoding-template.md) | step 8 |
| [shared-encoding-template.md](references/shared-encoding-template.md) | step 9 |

**Think widely, draw little:** record everything considered in the doc; the page gets only what survives step 6.

**Files and scope.** One file per question, `docs/visualization/encoding/q<n>.md` (number from `domain-situation.md`), holding its primary task(s); a task spanning two questions goes in the first's file; a question owning no primary task gets no file. The scope the user or calling skill names wins (one question from `viz-prototype` means that one only; a secondary one if named). With no scope named, do every question that owns a primary task, the top-ranked task's first.

**Strict isolation.** A question is designed from its own task, data shape and persona as if it were the only one. Inputs: the three block docs, and `docs/visualization/colors.md` if it exists. Never open another question's `q<n>.md` or prototype, or design from `shared-encoding.md`: a finished design in view anchors this one. Consistency comes afterwards (step 9).

**One question at a time.** Steps 1–5, then the step-6 checkpoint, then write that file once the user has reacted, then the next question. What the files can't settle is an **open question** for the user, not an assumption.

## 1. Task, attributes, and candidate charts

Copy the task (action + target + data) from `task-abstraction.md`. List its attributes: type (from the data card), **role** (**key** indexes the items, **value** is measured per key), levels or range, and rank **for this task** (the target's attribute first). A spread or bin the task or aggregate check says to show (min–max, quartiles, item level) is an attribute too.

Name the **dataset type the task reads** and the derivation that produces it, which often differs from the file's shape (trips become links for "what moves where": group by origin and destination; a tree for parts within parts).

**Count with a script on the real data, after derivation:** marks drawn, levels per key, attributes shown; network: nodes and links; tree: leaves and depth. Atlas scale limits are stated in these units.

**Shortlist 3–5 candidate charts** from the families that [chart-atlas.md §1](references/chart-atlas.md#1-by-task-target) (task target) and [§2](references/chart-atlas.md#2-by-the-data-the-task-can-supply) (derived data shape) point to; [§3](references/chart-atlas.md#3-families) lists each family's charts. A candidate may be a main chart with supporting parts. Read only each candidate's own `## <Chart>` section of its family file, and apply the [fit check](references/chart-atlas.md#reading-an-entry) (Data, Breaks when, Instead).

**Persona literacy is part of the fit check.** Read it from `domain-situation.md` (if silent, infer and mark **assumed**) and drop what that reader can't read at a glance. For a lay persona, box plot, ECDF/cumulative, violin, parallel coordinates, radial/nightingale and cycle plot are out unless the task needs exactly what only that chart gives and no column, bar, line or labelled grid does. Keep the simplest chart that answers the task.

Done when every attribute has type, role, levels or range and rank; dataset type and derivation are named; the counts are written down; and 3–5 named candidates pass the fit check (each dropped one named with the check that killed it).

## 2. Mark

Derive it from the dataset type and the level the task reads: table → item or aggregate marks; network → connection marks between node marks; tree → connection or containment; geometry → the regions' areas. State what one mark represents (item, aggregate, link) and its type. An aggregate can state the opposite of the rows under it: run the [§4 integrity check](references/handling-complexity.md#4-reduce) (Simpson, Anscombe, MAUP).

Done when mark and meaning are named, and an aggregate names what it pools over, keeps its direction in the subgroups and states its unit (bin width, boundary, granularity).

## 3. Channels

One channel per attribute, by rank:
- **Expressiveness:** ordered attributes get magnitude channels, categorical ones identity channels.
- **Effectiveness:** the top attribute gets the most effective channel still free, usually position on a common scale.
- **By role:** values are expressed on position or length; keys separate space into one region per level, ordered and aligned: by value for ranking or extremes tasks, else by the key's own order (time, ordinal). Never alphabetical or file order by default.
  - **Cyclic key (month, weekday, hour) with ranking or extremes:** keep calendar order and mark the extremes by label or highlight.
  - 0 keys: scatter. 1 key: list (bars, dots, line). 2 keys: matrix or small multiples of a list. 3+: aggregate one away if the task allows, else nest (small multiples, mosaic, treemap), putting the comparison the task needs most in the innermost split.
- **Orientation:** rectilinear by default; a third (depth) axis barely reads. Radial only when the angle attribute is **cyclic** and the task reads **continuity across the wrap** (Dec→Jan), or for two attributes of very unequal importance; comparing magnitudes over a cycle stays rectilinear. Parallel axes need trained readers. Say how a cyclic attribute's wrap is handled.
- **Bins:** levels fit the channel's capacity ([viz-effectiveness.md §1](references/viz-effectiveness.md#1-discriminability)); about 5 shapes; colour capacity shrinks with mark size.
- An attribute that doesn't fit is left out, and you say so.
- Reference marks (threshold rule) and layout devices (offset for ties) are listed separately with their purpose.
- **A course over time stays a course:** when the task reads it, don't lay period averages over it as thick segments or blocks; put a period's figure in the hover. A per-period average is its own mark only when the task compares periods' typical levels.

Run the [effectiveness checklist](references/viz-effectiveness.md#4-effectiveness-checklist) and [rules of thumb](references/viz-effectiveness.md#5-rules-of-thumb).

**Confirm the match.** Write the encoding as one line (mark; attribute→channel, top attribute first). It should be one of your candidates. Then grep [atlas/by-encoding.md](references/atlas/by-encoding.md) for rows with your top channel and mark, and read those entries with the fit check:
- **Match** (expected): name the design after that chart, check its Data scale and Breaks when against the counts, build from its D3 line.
- **Near match** (one channel differs): take the atlas channel when its Shows-well line gives a reason that applies here, else keep yours and record the difference.
- **Own design** (rare): no chart carries every attribute you kept. First try combining two that share an axis and scale (bars with a target tick, line with interval band, points with a fitted trend line). If none fits, name the 2–3 nearest charts and why each was rejected; their Breaks-when lines still apply. No nameable neighbour means return to step 1.

Done when every attribute has one channel or a reason for being left out; regions are ordered and aligned; orientation has its reason; the checklist passes; and the match is recorded with its scale and Breaks-when check.

## 4. Composition — one view or a view with supporting parts

One **main chart** carries the answer and takes most space. Each **supporting part** answers a part of the question the main chart cannot (*how it got there* beside *how much*); name it. No fixed number: as many as the question has parts. Interesting-but-nearby doesn't count.

Two depths: the glance answer is on the page as it opens, side by side in one window; what explains it (records, reason, breakdown) opens from the mark. A task whose every need is drawn has no drill. A KPI only for a figure the question asks for that no labelled mark shows ([KPIs](references/interaction-craft.md#kpis)). Each part passes mark, channel, fit and persona like a chart, and shares the main chart's encoding for shared attributes.

**Arrange by a layout archetype** from [dashboard-atlas.md](references/dashboard-atlas.md), shortlisted by purpose (§1) and moment of use (§2), fit-checked: slots match the parts, none left over or empty. Read only the candidates' entries in §3. Write it as a grid the builder can copy, KPIs and legend included; pages share variables, interactions and scales, not layout ([what is shared](references/interaction-craft.md#what-pages-share-and-what-is-their-own)). How parts link on action is step 5.

Done when each part and what it adds is named and checked, and the arrangement names a real archetype that passed, or an own layout with the 2–3 nearest archetypes it was kept over. A single chart needs no atlas read: one line on the archetype (Lone focus) and why it answers every part alone.

## 5. Idioms — what the persona manipulates

**First: can the composed view answer the task, at the real data size, as a still image?** Then the idioms are **none**; record why. Superimpose-or-juxtapose (below) is still decided wherever there are groups, and the hover line still named. A task that wants a change, share or deviation needs a derived attribute (add it to `data-abstraction.md`), not an interaction. Each idiom row defaults to "not needed".

Otherwise read the sections of [handling-complexity.md](references/handling-complexity.md) you need; tie each lever to a user action:
- **Manipulate** ([§2](references/handling-complexity.md#2-manipulate)): change (another measure or period, re-scale), select (highlight, drive other views), navigate (zoom, pan, time drill-down). Animate a change between two states; facet to compare many. Feedback times: hover 0.1 s, click 1 s, a progress indicator near 10 s.
- **Facet** ([§3](references/handling-complexity.md#3-facet)): with several series or groups, decide **superimpose** (up to ~4 groups sharing a scale, compared at the same x) or **juxtapose** (more groups, tangling overlay, or each group's shape is the task; shared axes, panels ordered by the task), and say why. Across views, decide coordination: shared selection, linked highlighting, shared navigation, overview+detail.
- **Reduce** ([§4](references/handling-complexity.md#4-reduce)): filter (name the attributes), aggregate on demand (sum quantities, average rates, recompute shares), or embed focus+context (distortion only for order or topology, never magnitude).
- **Navigate spatial data** ([§5](references/handling-complexity.md#5-navigate-spatial-data)): only genuinely spatial or 3D data.

Then, from [interaction-craft.md](references/interaction-craft.md): the default state answers the task (interaction is a drill, never a gate); name the hover line (mark name and value, own cells) and each idiom's gesture or widget; controls follow its [Controls](references/interaction-craft.md#controls) section.

Done when manipulate, facet, reduce and navigate are each decided with a reason, superimpose-or-juxtapose is explicit wherever there are groups, and the hover line and each gesture or widget are named.

## 6. Present the combination and decide

**Test first: answer, evidence, nothing else.**

1. **Write the answer sentence:** what the persona says after reading the page, with numbers, one clause per part of the question (each alternative in "river, centre or suburbs?" needs a figure). Example: *"Hafen and Theater run empty first, at 7:40 and 7:55 on weekdays; at weekends no station does."* It stays in the doc: it describes today's rows, and the page must work for any. **Every figure, and every "always", "every" or "only" claim about the data, here, in the doc or in your message, comes from a script you ran this session** ([upstream-fit check](../viz-domain/references/visualization-blocks.md#the-upstream-fit-check)).
2. **Point at each clause.** Evidence is a mark on an axis beside what it is compared with; the figure is read from axis, hover or a [value label](references/interaction-craft.md#what-pages-share-and-what-is-their-own); a KPI only when no mark can carry it. A question about change or cause needs the course or how parts add up, not two totals. A clause without figure or evidence is a gap: add what's missing, or return to step 1's shortlist.
3. **Check each figure is fair.** Look at the items behind every average and total; if it hides two regimes, or its sides cover different seasons or definitions, change the comparison.
4. **Cut what no clause uses** (panel, series, reference line, label group, KPI, control). Checks go in the doc, detail in the hover.

Always kept: axes, legend, unit, a click on a mark that drives the other chart, and what the **user** decided (if it breaks the budget, keep it and say so).

| On the page as it opens (a click may add the selected item's marks) | Limit |
|---|---|
| Charts | one per part of the question; no fixed number |
| KPIs | at most 4, usually 0 |
| Mark types in one panel, reference lines not counted | at most 2 |
| Colours that mean something | at most 6 |
| Kinds of reference line or highlighted area per panel, zero line not counted | at most 1 |
| Average or median lines across the dots they summarise (a fitted trend line for a dependency task is not one) | 0 |
| Values on single points (highest, lowest, latest, selected) per panel | at most 2 |
| Strings on a chart other than title, names, values, dates, including brackets, tiers, fixed ranges ([names and values only](references/interaction-craft.md#what-pages-share-and-what-is-their-own)) | 0 |
| Controls | at most 2, usually 0 |

Over budget: cut again or take a simpler shortlisted chart; justification buys no exception. A reading that needs explaining (skipped days on an axis, a bar meaning two things) means the chart is wrong for this persona. If two parts don't fit one design, the primary task gets the page and the secondary is a companion or goes.

**Recommend** with 2–3 sentences about the task (not taste) and **name the one weakness**: what the chart shows badly and which idiom or part covers it.

**Present in text, no sketch:** main chart (atlas family and name) and supporting parts with what each adds; mark; the attribute→channel table with a reason per row; counts after derivation; charts dropped, each with the failing fit-check line; idioms as *<idiom>, <gesture or widget>, for <user action>* or *none needed because <reason>*; what it shows well, the weakness, your recommendation; numbered open questions (definition, threshold, measure, drill). Change it with the user.

Done when every clause names its evidence and where its figure is read, the cut is recorded, the budget is met, the recommendation carries its reason and weakness, and the user has confirmed.

## 7. Colour definition

Colour is defined once per project, in `docs/visualization/colors.md`: a value keeps its colour in every view. Cover **only the attributes a primary task's view actually colours**, at most 6 categorical colours. Follow [colour-definition.md](references/colour-definition.md). First say what colour does in each view and which hues you'd give the main categories, and write after the user reacts.

Done when `colors.md` covers every attribute a primary task colours, each ordered scale with type, domain and interpolator, the fixed roles, the colour-blind, role-contrast and luminance-contrast checks, and a D3 snippet a build can copy unchanged.

## 8. Write

Fill [encoding-template.md](references/encoding-template.md) into each question's file (written at confirmation; here you complete it). Decisions are D rows, open questions O rows; colour values live only in `colors.md`.

Done when every question in scope has its file; each design **names a real atlas chart that passed the fit check, or is an own design naming the 2–3 nearest charts** (otherwise back to step 1); every idiom row has a reason; and **Upstream-fit** is filled.

## 9. Shared encoding contract (multi-question projects)

**Only once two or more questions have their files, and after every question in the run has one:** a rule fixed earlier steers the designs. One question: say in one line that there is nothing to share.

Read all the files and fill [shared-encoding-template.md](references/shared-encoding-template.md) into `docs/visualization/shared-encoding.md`: one **reading rule** per attribute used by more than one question, the shared controls and the linkable dimensions. Then edit a question's file only where it reads a shared attribute differently (name, unit, axis, direction, scale, control options), and fill its **Contract check** line. A task that needs a different reading keeps it as a View override with the reason. A question may leave a shared control out but not change its options. A conflict you can't resolve: ask (attended) or O row. This pass never changes a chart, mark, composition or idiom; a question added later is designed without the contract and aligned afterwards.

Propose it in a few lines, write after the user reacts.

Done when the contract holds every shared attribute and each file's **Contract check** is filled.

## Hand off

State each primary task, its combination in one line and its weakness. A wrong task or attribute goes to `viz-iterate`, not patched here.

**Run the [upstream-fit check](../viz-domain/references/visualization-blocks.md#the-upstream-fit-check)** on each combination and record it in **Upstream-fit**. A failure belongs to the outer block: reopen it with `viz-iterate`.

Reread block 3's docs for undefined terms and unsupported numbers. Run the [cold-read check](../viz-domain/references/visualization-blocks.md#the-cold-read-check) only when the user asks for it.

**If the user called this skill directly**, end with what's next: `viz-prototype` builds each question's prototype (a `/clear` is fine, the docs carry everything), then `viz-integrate` links and ships them.
