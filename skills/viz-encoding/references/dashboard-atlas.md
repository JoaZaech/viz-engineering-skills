# Dashboard Atlas

What **compositions** exist — the ways a prototype arranges one main chart and its supporting parts on the page — and for each the purpose and persona it suits, the Munzner idiom it realizes, the reading order it sets, how to build it, when it breaks and what to use instead. This is the composition-level sibling of the [chart atlas](chart-atlas.md): that one names the charts that exist, this one names the *layouts* that exist, so a composition comes from an archetype that works rather than from the same reflex every time (a main chart with one box top-right, whatever the question).

**This is a block-3 "How?" decision, downstream of what and why.** Layout is not a production afterthought: in Munzner's model the arrangement of views is part of the *facet* idiom, chosen with the encoding, not after it. So an archetype is picked from the task's **action + target** ([task-types.md](../../viz-task-abstract/references/task-types.md)) and its **data shape** ([data-types.md](../../viz-data-abstract/references/data-types.md)), the same inputs that chose the chart, and each archetype below names the facet or reduce idiom it realizes in [handling-complexity.md](handling-complexity.md), so the two files share one vocabulary rather than inventing parallel ones.

Use it **top-down**, in [viz-encoding](../SKILL.md) step 4, once the main chart and its supporting parts are chosen: shortlist archetypes by the task's **purpose** ([§1](#1-by-purpose)) and the persona's **moment of use** ([§2](#2-by-the-personas-moment-of-use)), read each candidate against the **fit check**, and name the one that suits — so the arrangement comes from a layout that works for this persona, not from the same box-in-the-corner every question gets. A composition that matches no archetype is a valid result, kept as your own layout against its nearest neighbours; reaching for the same arrangement across every question, without shortlisting what exists, is the mistake this atlas is here to stop.

Layout is chosen here and recorded in the question's `docs/encoding/q<n>.md` (the **Composition** section's *Layout archetype* line); [viz-prototype](../../viz-prototype/SKILL.md) then *builds* that archetype — its **Build** line below gives the CSS. For the **dashboard** that several linked prototypes make (many questions on one screen, tabs, an editable grid), the page-layout catalog is [§4](#4-scaling-to-a-dashboard) and the selection lives in [views-and-linking §3](../../viz-integrate/references/views-and-linking.md#3-layout) — this atlas does not repeat it.

A browsable gallery of every archetype, rendered as a mini mock-dashboard and filterable by purpose and moment of use, is [dashboard-atlas.html](dashboard-atlas.html) — open it to see the layouts; read this file to choose and build one.

## How to choose

Three rules decide a composition, in order:

1. **Parsimony first — default to one view, add a part only for a compelling reason.** Every supporting part costs screen space, a context switch and something to learn; a part earns its slot only when it brings out a correlation or disparity the main chart cannot, decomposes a task into manageable chunks, or serves a genuinely different sub-task (Baldonado's selection rules). A single clean chart is the right answer more often than not (Munzner's and Baldonado's *rule of parsimony*). This is the same gate the suite applies to charts: don't add, justify.

2. **The arrangement trades four things off against each other** (Bach et al.'s stress model): **screenspace, abstraction, number of views/pages, interactivity**. You cannot minimise all four — shrink the screenspace and either abstraction rises (a KPI number instead of the chart), parts move behind interaction (details-on-demand), or content spreads to more views. Name which you are spending: a glance on a shared screen spends abstraction (big numbers, few parts); a desk study spends interactivity (drill, readout) to keep detail.

3. **Reading order is designed, not automatic.** The eye goes first to the element with the most visual weight — the largest, the highest-contrast, the most isolated (whitespace), and only then to the top-left (NN/g). A well-built composition induces NN/g's *layer-cake* scan (the eye rests on panel headings and the one accent, then drops into a panel on demand); the F- and Z-patterns describe only the residual path *between* parts of equal weight, so never arrange a composition on a bare "it's an F/Z". Each entry's *Reading order* line names the dominant cue that sets the order, and reserves the strongest contrast for the one thing that needs action (Few).

## Reading an entry

Each archetype is described by the same lines:
- **Layout** — a box sketch of the slots.
- **Suits** — the purpose ([§1](#1-by-purpose)), the moment of use ([§2](#2-by-the-personas-moment-of-use)) and the task/data signal it fits.
- **Realizes** — the Munzner idiom from [handling-complexity.md](handling-complexity.md) it is the layout of, so the composition and the idiom step agree.
- **Reading order** — the dominant visual cue that sets what the eye meets first and how it moves (a layout that fights the reader's gaze wastes the design).
- **Parts** — what each slot holds, and the rule for what earns a slot.
- **Build** — the CSS that aligns it (grid areas, where the chart's own SVG goes), so the parts line up instead of floating.
- **Breaks when** — the persona, data or task conditions that rule it out.
- **Instead** — the archetype to use when it breaks.

An archetype fits when it passes the **fit check**: its *Suits* matches this persona's moment of use and this task's purpose; no *Breaks-when* condition holds; and the parts the composition named ([viz-encoding](../SKILL.md) step 4) map onto its slots without a leftover part and without an empty slot.

Purposes are named with the terms of §1; moments of use come from the persona's S row in `docs/domain-situation.md`.

## 1. By purpose

The task's purpose — what the persona does with the answer — is the first filter (after Sarikaya et al.; the strategic / analytical / operational split is Few's). Decision-support purposes differ by the **temporal lead/lag** of the decision.

| Purpose | The persona wants to | Archetypes |
|---|---|---|
| **Monitor** (operational, now / near-past) | see the current state at a glance and catch what's off, act immediately | [KPI band + focus](#kpi-band--focus), [Focus + readout](#focus--readout) |
| **Decide** (strategic, longer horizon) | reach one headline judgement from a few high-level metrics, little drilling | [Lone focus](#lone-focus), [KPI band + focus](#kpi-band--focus) |
| **Explore** (analytical) | range over the data, drill, compare facets | [Overview + detail](#overview--detail), [Focus + companion](#focus--companion), [Small-multiples grid](#small-multiples-grid) |
| **Communicate** (present, explain to a reader) | be walked to a conclusion, or shown the data plainly to judge it themselves | [Lone focus](#lone-focus) (annotated), [Stacked strata](#stacked-strata) |
| **Learn** (understand a mechanism) | see how one quantity relates to or drives another | [Stacked strata](#stacked-strata), [Focus + companion](#focus--companion) |

When a task mixes decision levels (strategic *and* operational at once), the arrangement tends to **overview + detail** — the high-level metric on top, the drill beneath (Sarikaya).

## 2. By the persona's moment of use

The same purpose lays out differently for a glance on a shared screen than for a study at a desk. Read the persona's *Moment of use*, *Knowledge* and *Context of use* (their S row), which carry three audience factors (Sarikaya):

- **Circulation** — public / organizational / social / individual. The broader the audience, the more explanatory context the layout must carry in itself (a public communication view cannot assume the reader's background).
- **Visualization literacy** — low (bar/line) / medium (dual axis, scatter, heatmap) / high (radar, network, intervals). Lower literacy → fewer, larger panels and the answer as a number.
- **Domain expertise required** — whether reading it needs field knowledge the persona has.

| The moment is | Lean to |
|---|---|
| **A glance, seconds, a shared or wall screen** (executive awareness) | [Lone focus](#lone-focus) or [KPI band + focus](#kpi-band--focus): few parts, big numbers, a **fixed** arrangement everyone reads the same; no idiom gates the answer (Few: single screen, at-a-glance) |
| **A study, minutes, their own desk** (analytical) | [Focus + readout](#focus--readout), [Overview + detail](#overview--detail), [Focus + companion](#focus--companion): a detail slot and room to drill |
| **Low literacy, public, or a minute between tasks** | fewer, larger panels; the answer as a KPI number, the chart for its shape; carry the context in the view |
| **Expert, high literacy, study** | more parts allowed, [Small-multiples grid](#small-multiples-grid) for per-group shape |

## 3. The archetypes

Each is one main chart plus **at most two** supporting parts (the step-4 rule and the parsimony gate above). A part earns its slot only by answering something the main chart cannot; a number read as a figure (a KPI, a total, a share) earns a slot off the plot so the chart stays uncluttered. The *Reading order* line names the dominant cue, not a bare F/Z.

### Lone focus

- **Layout** — one chart fills the frame; header top-left; optional annotations, reference bands or direct labels *on* the plot, not in a side slot.
  ```
  ┌──────────────────────────────┐
  │ Q: question                   │
  │        ╱╲      ← annotation    │
  │   ╱╲ ╱   ╲╱╲                   │
  │  the one chart, full frame     │
  └──────────────────────────────┘
  ```
- **Suits** — decide / communicate; a glance; one clear task the chart answers on its own. The most common right answer: a single clean chart beats a crowded one (parsimony). The *screenfit / static* dashboard in miniature (Bach: screenfit is the standard for a concise static display).
- **Realizes** — Encode only; no facet or reduce idiom. When it carries several series overlaid, that is *superimpose* — right for a **local** task (read one series' value), per Javed et al.
- **Reading order** — the single dominant mark or the annotation carries the most weight, so the eye lands there first; everything else is quiet. One accent on an otherwise muted field (Few).
- **Parts** — none off-plot. Everything is the chart and its labels; annotations carry the "what happened" in a short phrase.
- **Build** — `display:grid; grid-template-rows:auto 1fr;` header then chart; the SVG fills the `1fr` row and resizes with it.
- **Breaks when** — the persona also needs exact current values as figures (→ a readout), or the task has two facets one chart can't carry, or many series tangle when overlaid (→ small multiples, a *global* task).
- **Instead** — [Focus + readout](#focus--readout), [Focus + companion](#focus--companion), [Small-multiples grid](#small-multiples-grid).

### Focus + readout

- **Layout** — main chart fills the frame; a readout panel pinned in a top or side corner shows the exact values of the hovered or selected item.
  ```
  ┌───────────────────────┬────────┐
  │ Q: question            │ 21 Mar │
  │    ╱╲    ╱╲            │ 115 €  │
  │   ╱  ╲╱╲╱  ╲           │ Coal.. │
  │  the main chart        │ readout│
  └───────────────────────┴────────┘
  ```
- **Suits** — monitor / explore; a study; a task that wants both a shape (the chart) and precise figures (the panel) for one item at a time. This is the default pairing — use it only when the readout earns its place, not by reflex.
- **Realizes** — *reduce → details-on-demand* (Shneiderman's "details-on-demand"; Bach's *detail on demand*). The chart is the overview; the readout is the detail the selection yields.
- **Reading order** — chart first (it has the weight); the readout is read only after a hover, so it sits out of the first glance in a corner, never competing with the plot. The glance answers without it.
- **Parts** — one readout: the selected item's key values as a small stack of label–value rows, computed by the model. It updates on hover/select; at rest it shows the latest or a default item.
- **Build** — `grid-template-columns:1fr minmax(180px,240px);` chart left, readout right; or absolutely-position the readout card over a chart corner with padding so no marks hide under it. Keep it narrow and quiet.
- **Breaks when** — nothing is selected and the panel sits empty and loud; or the "readout" is really a second chart (→ companion); or several items must be compared at once (a readout shows one).
- **Instead** — [Lone focus](#lone-focus) if the figures aren't needed, [Focus + companion](#focus--companion) if the side is a chart, [Small-multiples grid](#small-multiples-grid) to compare items.

### KPI band + focus

- **Layout** — a row of stat tiles across the top (the headline figures), the focus chart filling the space below.
  ```
  ┌─────┬─────┬─────┬─────┐
  │ KPI │ KPI │ KPI │ KPI │  ← big numbers, top row
  ├─────┴─────┴─────┴─────┤
  │                       │
  │     the focus chart    │
  └───────────────────────┘
  ```
- **Suits** — monitor / decide; a glance; the persona reads one or three headline numbers *first* (today's value, the change, whether it's in range) and the chart for the shape behind them. This is the single-view form of Bach's **Stratified** layout — the most common dashboard layout (49% of the corpus): general at the top, detail below.
- **Realizes** — *reduce → aggregate* (each tile is a single or derived value, a summary mark; Bach's *single value* + *derived values*). A tile against a *threshold* becomes a benchmark (good/bad), the operational signal (Sarikaya).
- **Reading order** — the band carries the most weight by size and position, so it is read first (left-most = most important); then the eye drops into the chart. The designed top-down hierarchy, which matches a report's scan.
- **Parts** — one KPI band of **1–4 tiles**; each tile is one number with a short label and, if it helps, a trend arrow or a signature sparkline. No tile duplicates what the chart already says at a glance.
- **Build** — outer `grid-template-rows:auto 1fr;` band then chart. Band: `grid-template-columns:repeat(var(--n),1fr); gap:…`. Keep tiles equal width; the number large but ≤ the headline, the label 12–14px.
- **Breaks when** — more than four tiles (the band becomes its own cluttered dashboard — move to a real dashboard, §4); or the number is only legible as a shape (→ put it in the chart, not a tile).
- **Instead** — [Lone focus](#lone-focus) if no figure leads, §4 if the figures multiply.

### Stacked strata

- **Layout** — two (rarely three) charts stacked vertically, sharing one x-axis, the outcome on top and the driver(s) beneath, x-axes aligned to the pixel.
  ```
  ┌──────────────────────────────┐
  │ outcome (e.g. price)   ╱╲     │
  │              ╱╲  ╱╲╱╲ ╱  ╲    │
  ├──────────────────────────────┤  ← one shared x
  │ driver (e.g. generation)      │
  │   ───╲___╱───╲____            │
  └──────────────────────────────┘
  ```
- **Suits** — learn / communicate; a study; two or three quantities read *against the same x* where the task asks how one relates to or drives another (price above, fuel generation below; sales above, spend below).
- **Realizes** — *facet → juxtapose*, coordinated by a **shared axis**. The shared x is the perceptual cue that makes the comparison cheap — Baldonado's *self-evidence* and *complementarity* (their Fig. 4 is exactly stacked stock series on a shared time axis); comparing by eye beats comparing from memory (Munzner).
- **Reading order** — top chart (the outcome) has primacy, so it is read first; the eye then drops straight down the shared x to read the driver at the same moment. The pixel-aligned axis is what makes that drop legible.
- **Parts** — one or two companion charts beneath the main one, **sharing the x-scale and its gridlines**; each answers "what moved with / under the outcome". Not for unrelated charts that merely share time.
- **Build** — `grid-template-rows:1fr 0.6fr(…);` with the **same left margin and x-scale** in every chart so ticks line up; draw the x-axis once (bottom) or faintly repeated. A brush/zoom on one strip drives all (keep states consistent — Baldonado's *consistency*).
- **Breaks when** — the charts don't share an x (→ companion side by side); or more than three strata (none gets enough height).
- **Instead** — [Focus + companion](#focus--companion) for a different x, [Overview + detail](#overview--detail) when the lower strip is a context range of the same series.

### Overview + detail

- **Layout** — a slim context strip showing the whole range, above or below a large detail view of the window brushed in the strip.
  ```
  ┌──────────────────────────────┐
  │   the detail of the window     │
  │       ╱╲    ╱╲                 │
  ├──────────────────────────────┤
  │▁▂▃▅▇▅▃▂▁ full range  [▓▓]      │ ← brush
  └──────────────────────────────┘
  ```
- **Suits** — explore; a study; a long ordered range (time, rank) where the persona zooms into a window but must keep its place in the whole. The preferred technique for this: studies find overview+detail preferred and, for comprehension, unbeaten (Cockburn et al.) — but its cost is integrating the two views, so it suits a static study, not a fast-moving task.
- **Realizes** — *facet → coordinate* on a **subset** of the data with **shared navigation** (Munzner); the embodiment of Shneiderman's mantra — overview first, zoom and filter, details-on-demand.
- **Reading order** — the detail is the focus and takes most of the height, so it holds the weight and is read first; the strip is context, read to orient and to move the window.
- **Parts** — one context strip of the same series, low and quiet; it shares a subset of the data and drives the detail. The rule (Cockburn): browsing the overview must not disturb the detail, but a change in the detail reflects back into the overview.
- **Build** — `grid-template-rows:1fr auto;` detail then a short strip (~60–90px). A `d3.brushX` on the strip sets the detail's x-domain; double-click resets. Same x-scale orientation in both.
- **Breaks when** — the range is short enough to read whole (→ lone focus); the task is dynamic/fast (overview+detail's integration cost hurts — consider zoom with animated transitions); or focus and context should stay in one frame (→ embed / focus+context, see [handling-complexity §4](handling-complexity.md#4-reduce)).
- **Instead** — [Lone focus](#lone-focus), or an embedded focus+context layer.

### Focus + companion

- **Layout** — the main chart beside a second, *different* chart that answers another facet of the same question; linked by a shared selection.
  ```
  ┌─────────────────┬────────────┐
  │ Q: question      │            │
  │   main chart      │ companion │
  │   (the trend)     │ (the mix, │
  │                   │  the rank)│
  └─────────────────┴────────────┘
  ```
- **Suits** — explore / learn; a study; a question with two facets one chart can't carry (a trend *and* its breakdown, a map *and* a ranking, a distribution *and* a time series). Warranted by Baldonado's *complementarity* — two views bring out a relation otherwise hidden — which is the compelling reason the parsimony gate asks for.
- **Realizes** — *facet → coordinate* with **linked highlighting (brushing)**: a selection in one lights up the same items in the other (Munzner's "powerful and pervasive" idiom). The two use *different* encodings of shared data — Munzner's *multiform*.
- **Reading order** — the main chart (rank-1 task) is larger, so it holds the weight and is read first; the companion second; the brush link ties them. Keep their shared colours identical so the eye connects them (Baldonado's *consistency*).
- **Parts** — one companion chart, through the same mark/channel/fit/persona check as any chart, sharing the main chart's encoding for shared attributes. Two companions only if each clearly earns it against the parsimony gate.
- **Build** — `grid-template-columns:1.6fr 1fr;` (main wider) or stack on a narrow screen. Align a shared axis if they share one; colours from `docs/colors.md` identical across both; make the link a visible perceptual cue, and avoid miscuing (Baldonado's *self-evidence*).
- **Breaks when** — the two share an x and should align vertically (→ stacked strata); or the "companion" is only values (→ readout); or there are many groups of one shape (→ small multiples).
- **Instead** — [Stacked strata](#stacked-strata), [Focus + readout](#focus--readout), [Small-multiples grid](#small-multiples-grid).

### Small-multiples grid

- **Layout** — a grid of the same chart, one panel per group, shared axes and scale, panels ordered by what the task ranks.
  ```
  ┌─────┬─────┬─────┬─────┐
  │ ╱╲  │ ╱╲  │  ╱╲ │ ╱   │
  ├─────┼─────┼─────┼─────┤
  │╱  ╲ │ ╱╲  │ ╱╲  │╱╲   │
  └─────┴─────┴─────┴─────┘
   same chart, one per group
  ```
- **Suits** — explore / learn; an expert or a study; many groups (roughly 4+) where the task is each group's own shape and an overlay would tangle. Use small multiples for a **global** task — comparing slopes or discriminating across series — where overlay fails (Javed et al.); and for **analysis over animation**, which multiples beat for speed and accuracy (Robertson et al.; animation is for narrated presentation).
- **Realizes** — *facet → partition* into side-by-side views (Munzner). Partition on the attribute the task most needs to compare *within*, because splitting makes within-split comparison easy and across-split comparison harder.
- **Reading order** — equal-weight panels, so here the residual scan does apply: the eye runs the grid in the panels' *data* order (by the ranked attribute, never alphabetical — Tufte), comparing the same shape across cells. One small title per cell, quiet.
- **Parts** — the repeated chart is the whole composition; no off-plot parts. One shared legend and one shared axis label serve the grid.
- **Build** — `grid-template-columns:repeat(auto-fill,minmax(…,1fr));` every panel the **same scale domain** (`d3.max` over all groups, not per panel — an unshared scale invalidates the comparison), small per-panel titles, axes drawn on the edge panels only.
- **Breaks when** — few groups that share a scale and the task compares them at the same x (→ overlay them in [Lone focus](#lone-focus), a *local* task); or so many panels each is unreadable (→ filter, or aggregate groups — panel count is bounded by the smallest legible size, not a fixed number).
- **Instead** — [Lone focus](#lone-focus) with superimposed series, or a filtered subset.

## 4. Scaling to a dashboard

When several questions sit on one screen — the link step ([viz-prototype step 6](../../viz-prototype/SKILL.md#6-link-the-prototypes-across-questions)) or the app ([viz-integrate](../../viz-integrate/SKILL.md)) — the page gets a **page-layout pattern** and a **structure** across views, on top of each view's composition above. Name the page layout from Bach et al.'s five patterns (corpus frequency in brackets — a proxy for how default each is); **choose it with the persona-driven rules in [views-and-linking §3](../../viz-integrate/references/views-and-linking.md#3-layout)** (strategic/analytical/operational grids, fixed vs editable, the question-shape panel table), which is the single source of truth for the dashboard grid, not repeated here.

| Page layout (Bach et al.) | Widgets are… | Suits |
|---|---|---|
| **Stratified** (49%, the default) | ordered top-down, important on top | prioritising — put the answer at the top; novice/casual readers; strategic awareness |
| **Grouped** (33%) | clustered by relation, by proximity or a light enclosure (Gestalt) | expressing that a set of widgets belongs to one task |
| **Open** (22%) | varied sizes on a loose grid, no strong semantics | widgets that are equal peers, no hierarchy intended |
| **Table** (19%) | aligned into meaningful rows/columns, repeated encoding | several facets or repeated similar charts (small multiples of whole views) |
| **Schematic** (1%, rare) | placed by an external structure: a map, a network, a process | data that is inherently spatial, network- or process-shaped |

Page layouts **combine** (stratified + grouped, stratified + open are documented); the **structure** across pages is Single page (61%), Parallel (repeat a layout across facets, 16%), Hierarchical (drill-down levels, 19%) or Open. The four-parameter trade-off governs here too: a small screen (embedded, mobile) forces content across more pages or behind more interaction; **avoid overflow/scrolling in an analytic dashboard**, because scrolling breaks the comparison that analysis needs (Bach et al.).

**Match the whole dashboard to its audience by genre** (Sarikaya's clusters / Bach's genres), as a design checklist — pick by the persona's circulation, literacy and purpose (§2):

| Genre | Audience + purpose | Characteristic patterns |
|---|---|---|
| **Strategic / operational decision** | organizational; monitor or decide | interactive, benchmarks, multipage; stratified; updatable |
| **Static awareness** | organizational; glance (e-mailed, wall screen) | no interaction, single page, screenfit, low chart complexity |
| **Communication** | public; learn/communicate | plain presentation, narrative, no alerting/benchmarks (let the reader judge); may use infographic or narrative-scroll |
| **Quantified self** | individual; monitor/learn | interactive, alerting, often a social-comparison view; higher literacy |

## Sources

Grounded in, and safe to cite from, the following; the atlas paraphrases, it does not reproduce them.

- **Bach, Freeman, Abdul-Rahman, Turkay, Khan, Fan, Chen — "Dashboard Design Patterns," IEEE TVCG 2023** (arXiv:2205.00757; [dashboarddesignpatterns.github.io](https://dashboarddesignpatterns.github.io/)). The page-layout patterns and their frequencies, the screenspace/structure/interaction patterns, the four-parameter trade-off, the genres, and the "avoid overflow in analytic dashboards" rule.
- **Sarikaya, Correll, Bartram, Tory, Fisher — "What Do We Talk About When We Talk About Dashboards?" IEEE TVCG 2019.** The purposes (operational/tactical/strategic + communication/learning), the audience factors (circulation, visualization literacy, domain expertise), the clusters, and the combined-levels → overview+detail finding.
- **Few — *Information Dashboard Design* and "Why Most Dashboards Fail."** The single-screen principle, visual prominence for the most important data, one accent on a muted field, the strategic/analytical/operational types, and the design-mistake list.
- **Munzner — *Visualization Analysis and Design*, ch. 12 (Facet).** Juxtapose / superimpose / partition, the share-encoding × share-data coordination space, linked highlighting, "eyes beat memory"; the frame this atlas sits in. Mirrored in [handling-complexity.md](handling-complexity.md).
- **Baldonado, Woodruff, Kuchinsky — "Guidelines for Using Multiple Views," AVI 2000.** The rule of parsimony (add a view only for a compelling reason) and the eight guidelines (diversity, complementarity, decomposition, parsimony; space/time, self-evidence, consistency, attention).
- **Shneiderman — "The Eyes Have It," 1996.** The visual information-seeking mantra: overview first, zoom and filter, then details-on-demand.
- **Cockburn, Karlson, Bederson — "A Review of Overview+Detail, Zooming, and Focus+Context," ACM CSUR 2008.** Overview+detail preferred for comprehension; its integration cost on dynamic tasks; the browse-vs-reflect rule.
- **Javed, McDonnel, Elmqvist — "Graphical Perception of Multiple Time Series," InfoVis 2010**, and **Robertson, Fernandez, Fisher, Lee, Stasko — "Effectiveness of Animation in Trend Visualization," InfoVis 2008.** Superimpose for local tasks vs small multiples for global; small multiples beat animation for analysis.
- **Tufte — *Envisioning Information*.** Small multiples: shared scales, constant encoding, data-ordered panels.
- **Nielsen Norman Group** — reading patterns (F / layer-cake / spotted / commitment), the "reading order is designed, F/Z is the no-cue fallback" principle, and visual hierarchy by size/contrast/position/whitespace.

---

The atlas is a memory aid for choosing a composition: it names the layouts and what they fit. When an entry leaves you unsure, use your own judgement or the sources above.
