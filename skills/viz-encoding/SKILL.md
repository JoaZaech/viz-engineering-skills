---
name: viz-encoding
description: >-
  Visual encoding and interaction idiom (Munzner's "How?", the whole of block 3, in two phases). Encoding phase: for each primary task, rank its attributes, choose the mark, assign channels by expressiveness and effectiveness, compare three static alternatives drawn from 10-20 real values, and pick one with its reason and its weakness. Idiom phase, once the static design is confirmed: decide the interaction and multiple-view idioms each task needs — manipulate, facet (superimpose vs small multiples, how views link), reduce (filter, aggregate, focus+context) — and write docs/idioms.md. Use after the data and task abstraction, or when asked which chart, mark, colour or channel fits an attribute or a task, why one encoding beats another, or whether a chart needs filtering, linked views, drill-down, small multiples versus overlay, zoom or focus+context.
---

This skill runs the **whole of block 3** in two phases. The **encoding phase** (steps 1–7) designs a **static** visual encoding for each primary task: one still image that answers the task without tooltips, filtering, zooming, animation or linked views, so the encoding itself has to carry the answer. The phase is **catalog-first**: you start from the charts that already serve this task — the [atlas](references/chart-atlas.md) — and derive the mark and channels to adapt the best candidate, choosing among charts that exist rather than composing a new one from primitives. Only once that design is confirmed does the **idiom phase** (steps 8–13) decide the interaction and multiple-view idioms each task needs — so interaction is layered onto a design that already works as a still image, never used to paper over a weak one. `viz-integrate` builds the idioms later.

You are in **block 3, Visual encoding/interaction idiom** of [visualization-blocks.md](../viz-domain/references/visualization-blocks.md), and this skill covers **both halves** — visual encoding first, interaction idiom second. It needs block 1 (`docs/domain-situation.md`, from `viz-domain`) and block 2 (`docs/data-abstraction.md` from `viz-data-abstract`, `docs/task-abstraction.md` from `viz-task-abstract`); if one is missing, run that skill first.

References:
- [marks-channels.md](references/marks-channels.md): marks, channels, the channel ranking, expressiveness and effectiveness ([marks.png](assets/marks.png), [channels.png](assets/channels.png), [channel-effectiveness.png](assets/channel-effectiveness.png)).
- [perceptual-principles.md](references/perceptual-principles.md): why the ranking holds (Gestalt, Stevens, Weber) and a design checklist.
- [chart-atlas.md](references/chart-atlas.md): the charts that exist, reached by encoding, task target, data shape or name; each family file under [references/atlas/](references/atlas/) gives, per chart, its data, task, marks and channels, what it shows well, when it breaks and how to build it in D3. **Step 1 shortlists candidate charts from it, top-down** (by task target and data shape); steps 2–3 derive the mark and channels to adapt the best and confirm the match; step 4 widens from it.
- [viz-effectiveness.md](references/viz-effectiveness.md): accuracy, discriminability, separability, popout, grouping, and the effectiveness checklist ([example_seperability.png](assets/example_seperability.png)).
- [handling-complexity.md](references/handling-complexity.md): the full interaction-idiom space — derive, manipulate, facet, reduce, navigate ([handling-complexity.png](assets/handling-complexity.png), [manipulate.png](assets/manipulate.png), [facet.png](assets/facet.png)) — read by the idiom phase (steps 8–13); [idioms-template.md](references/idioms-template.md) is that phase's output template.

Output format: [encoding-template.md](references/encoding-template.md). Work through the steps below for each primary task, or, when the user names a question or task, only for that one: list the other primaries under Open questions as not yet encoded. Start with the top-ranked one. Each task gets its own view; combining views is a later decision. If the primaries are not yet confirmed, go ahead, but list the encoding's dependence on them under Open questions.

## Before the per-task steps: the shared encoding contract (multi-question projects)

When the project has more than one question whose views will later sit together in one application, one decision comes **before** encoding any single task: the handful of attributes that appear in more than one question get **one** agreed encoding, so the views cohere by construction instead of being reconciled late. Munzner's rule is to use consistent visual encoding across views so the eye can connect them — a design decision, not a cleanup chore. Decide it once, write it to `docs/shared-encoding.md` ([shared-encoding-template.md](references/shared-encoding-template.md)), and have every later view honour it: each per-task encoding here, every `viz-prototype` design, and `viz-integrate`.

The contract holds three things:
- **Shared attributes.** Every attribute used by more than one question, with its one agreed encoding: the channel and, where it matters for cross-view reading, the axis orientation and the scale domain (so time runs the same way and the same quantity uses the same scale on every screen). Colour stays defined once in `docs/colors.md` (step 6), the single colour source; the contract points to it rather than copying hues.
- **Linkable dimensions.** Which attributes a selection, brush or filter travels on when the views are later linked (usually time and the main category). Naming them now tells each design which dimension to make selectable, so the link round of `viz-prototype` and `viz-integrate` land on an encoding built for it.
- **Open questions.** Where two questions want to encode a shared attribute differently and the conflict isn't resolved yet — an O row, as elsewhere.

A single-question project has nothing to share: say so in one line and skip to step 1. Don't invent cross-view agreements a one-view project will never use.

## 1. Task, attributes, and candidate charts

Copy the task from `docs/task-abstraction.md` (action + target + data). List the attributes it uses with their type from the data card, their **role** (a **key** indexes the items, such as station or month; a **value** is what is measured per key, such as trip count), and their number of levels (categorical, ordinal) or range (quantitative). Rank them by importance **for this task**: the attribute the target is about comes first. When the task or the data card's aggregate check names a spread or a bin to show, that spread (min–max, quartiles, the item level) is an attribute of this task too, ranked like the others.

Name the **dataset type this task reads the data as**, chosen from the possible types on the data card, and the derivation that produces it. The file's shape and the task's shape differ often: a table of trips is links for a task about what moves from where to where (group by origin and destination, sum the count), and a tree for a task about parts within parts (nest by region, then station).

Then count, with a short script on the real data **after** the derivation, the quantities that chart scale limits are stated in: the marks the view draws, the levels of each key, and the attributes shown. For a network, also count the nodes and the links. For a tree, count the leaves and the depth. Every atlas entry's Data and Breaks-when lines give their limits in these units, so step 3's match is checked against these numbers, not against the size of the file.

**Then shortlist the candidate charts — this is where the design comes from.** From the task's **target** ([chart-atlas.md §1](references/chart-atlas.md#1-by-task-target)) and the **data shape** after derivation ([chart-atlas.md §2](references/chart-atlas.md#2-by-the-data-the-task-can-supply)), name **3–5 candidate charts** in the families those two tables point to ([chart-atlas.md §3](references/chart-atlas.md#3-families) lists every family and its charts), so you are choosing among charts that exist rather than inventing one. Read each candidate's full entry against the **fit check** ([chart-atlas.md](references/chart-atlas.md#reading-an-entry): Data, Breaks-when, Instead) and drop any it rules out. Steps 2–3 then derive the mark and channels to **adapt the survivors**, not to compose a chart from primitives.

**The persona is part of the fit check.** Read the persona's chart literacy from `docs/domain-situation.md` (for example "everyday charts only, no statistics training"; infer it and mark **assumed** if the doc is silent) and drop any candidate that reader can't read at a glance. A chart that assumes training the persona lacks — box plot, ECDF/cumulative, violin, parallel coordinates, radial/nightingale, cycle plot — is out for a lay persona **unless the task needs exactly what only that chart gives and no everyday chart (column, bar, line, labelled grid) does**. The simplest chart that answers the task for this persona is the one to keep; an exotic chart is a cost the task must earn, never a default or a way to look sophisticated.

Done when every attribute the task uses is listed with its type, role, levels or range and rank; the dataset type and its derivation are named; the counts after derivation are written down; and **3–5 named candidate charts pass the fit check, the persona-literacy gate included** (any ruled out named with the check that killed them).

## 2. Mark

Derive the mark from the dataset type and the level the task reads at: a table gives item or aggregate marks, links and a network give connection marks between node marks, a tree gives connection or containment, geometry gives the regions' own areas. State what one mark represents (one item, one aggregate, or one link) and its type (point, line or area for an item; connection or containment for a link). If the task's data is an aggregate (a mean per month), the mark is the aggregate, not the raw item — and an aggregate mark can state the opposite of the rows under it, so run the aggregate-integrity check in [handling-complexity.md §4](references/handling-complexity.md#4-reduce) (Simpson's paradox, Anscombe, MAUP) before building on it.

Done when the mark, its type and what one mark represents are named, and any aggregate mark has passed the integrity check: the attribute it pools over is named, its direction survives its subgroups, and its unit (bin width, boundary, granularity) is stated.

## 3. Channels

Assign one channel per attribute, in priority order:
- **Expressiveness**: ordered attributes (ordinal, quantitative) get magnitude channels; categorical attributes get identity channels. A magnitude channel on a categorical attribute invents an order that isn't there.
- **Effectiveness**: the most important attribute gets the most effective channel still free, usually position on a common scale.
- **Arrange by role.** Values are **expressed** on position or length. Keys **separate** the space into regions: one bar, row, cell or panel per level. An ordered attribute **orders and aligns** those regions: the value itself when the task is ranking or extremes, otherwise the key's own order (time, an ordinal scale). Aim for separated, aligned and ordered: alphabetical or file order hides rank, and unaligned regions hide magnitude. The number of keys picks the layout:
  - 0 keys: a scatter (values on both axes).
  - 1 key: a list (bars, dots, a line).
  - 2 keys: a matrix (heatmap) or small multiples of a list.
  - 3 or more keys: aggregate a key away if the task allows it. Otherwise nest: small multiples of a 2-key layout, or recursive subdivision (mosaic, treemap). The innermost split sits aligned inside one view and is compared most directly, so put the comparison the task needs most there.
- **Axis orientation** is a decision. Rectilinear is the default: two planar axes read best, and a third (depth) barely reads ([§5](references/viz-effectiveness.md#5-rules-of-thumb)). Choose radial only when the attribute on the angle is **cyclic** and the task actually reads **continuity across the wrap** (Dec→Jan, 23:00→00:00) — a cyclic key alone never justifies radial. A task that compares magnitudes across a cyclic key ("which month is highest") stays rectilinear, where aligned length reads the comparison accurately; radial only trades that accuracy away. Radial is also an option for two attributes of very unequal importance. Angle reads less precisely than aligned length, and sector area grows with the radius. For non-cyclic data, a radial layout (radar, radial bar, sunburst, rose) is the rectilinear chart at lower accuracy. Parallel axes handle many attributes, but only for readers trained to read them.
- A cyclic attribute (month, hour, weekday) keeps its order on the axis; say how the wrap is handled (repeat a month so Dec sits next to Jan, or a radial layout by the rule above).
- **Bins**: each attribute's levels fit its channel's bins ([viz-effectiveness.md §1](references/viz-effectiveness.md#1-discriminability)). For colour, the bins depend on mark size, and the categorical budget counts the background, the greys and the highlight too. Keep to about 5 clearly different shapes.
- An attribute that doesn't fit is left out, and you say so. A cluttered encoding answers no task well.
- Several series or groups (one line per region, one histogram per year): whether to **superimpose** them (overlay) or **juxtapose** them (small multiples) is a facet idiom, decided in the idiom phase ([step 10](#10-facet)), not here. For the static sketches in step 4, draw the arrangement the task's main comparison needs, and record the choice as an idiom-phase question so it's settled there.
- An attribute named in `docs/shared-encoding.md` keeps the contract's channel, axis orientation and scale domain, so this view reads the same way as the others; deviate only with a reason, recorded as a View override in the contract.
- Reference marks (a mean tick, a threshold rule) and layout devices (a small offset to separate ties) are not data attributes; list them separately with their purpose.

Run the effectiveness checklist in [viz-effectiveness.md](references/viz-effectiveness.md#4-effectiveness-checklist) on the result.

Then **confirm the match** against your step-1 candidates: the encoding you derived should be one of them. Write it as one line (mark; attribute→channel for each, top attribute first) and find the rows of [atlas/by-encoding.md](references/atlas/by-encoding.md) whose main value sits on your top attribute's channel and whose mark is yours. Read each such chart's full entry in its family file, with the **fit check** ([chart-atlas.md](references/chart-atlas.md#reading-an-entry)). The match ends in one of three outcomes:
- **Match** (the expected outcome): the encoding is one of your step-1 candidates. Name the design after that chart, check its Data line's scale and its Breaks-when line against step 1's counts and the real values, and build from its D3 line.
- **Near match**: it differs from a candidate in one channel. Adopt the candidate's channel when its Shows-well line names a reason that applies to this task; otherwise keep yours and record the difference.
- **Own design** (rare, and earned): no atlas chart — none of your candidates, and none in [atlas/by-encoding.md](references/atlas/by-encoding.md) — carries every attribute you kept. First try to **combine** two rows that share an axis and a scale (bars with a target tick, a line with an interval band, points with a trend line). Keep it as your own design only when no combination fits, and then **name the 2–3 nearest atlas charts and why each was rejected**; their Breaks-when lines still apply. An invented chart with no named neighbours is a red flag — return to the step-1 shortlist.

Done when every attribute has one channel or is explicitly left out with a reason, the keys' regions are ordered and aligned and the axis orientation is named with its reason, the effectiveness checklist passes (rules of thumb included), and the encoding line is matched: a chart, a near chart and the difference kept, a combination, or your own design with its nearest rows, each with its scale and Breaks-when line checked against step 1's counts.

## 4. Three alternatives

Sketch three designs that differ in the **mark** or in the **channel of a top-priority attribute**, not only in colour. Three restyles of one chart give the user no real choice. Each alternative should be one you could defend for the task **and one this persona can read at a glance** — the step-1 persona-literacy gate applies here too, so a chart that assumes training the persona lacks is not a defensible alternative for them, however distinct it looks. Don't add a deliberately weak design as filler, and if two candidates turn out nearly equal in effectiveness, say so: that's a finding too. Changing only the orientation is not a different design: a radial version of a rectilinear chart reads the same data at lower accuracy, so it counts as an alternative only when step 3's orientation rule allows radial. The step-3 encoding is the first. For the other two, **widen**: look the task up in [chart-atlas.md](references/chart-atlas.md) by its target (§1) and by the data it can supply, derived shapes included (§2), and in [atlas/by-encoding.md](references/atlas/by-encoding.md) for rows with this data whose main value sits on a different channel. List each chart you consider as kept or dropped, with its reason from the fit check. When the kept charts that clear the step-1 persona gate span two or more atlas families, the three alternatives span at least two, so the user compares different readings of the data (a flow against a ranked comparison) and sees what each costs — but spanning families serves the choice, it never licenses reaching into a fancier family for difference's sake when a plainer one the persona reads already answers the task. Describe each alternative in marks and channels and run step 3's channel rules on it before keeping it.

Draw them from **10 to 20 real values** taken from the data with a short script; never invent values. If the mark is an aggregate and the task compares a small complete set (12 months × 4 years), use the whole set rather than cutting the comparison, and say so. A small real sample shows the actual problems (a skewed value, a long label, a tie) that fake data hides. List the sample in the doc.

Render the three sketches side by side in `docs/encoding-sketches.html`: one self-contained page, D3.js v7 from a pinned CDN URL (`https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js`), the sample inlined, no tooltips or other interaction. A chart whose atlas entry names a D3 module outside the core bundle (`d3-sankey`, `d3-hexbin`, `topojson-client`, …) loads it from the pinned URL given there. When the page is written, run `python <viz-prototype skill folder>/scripts/build.py --vendor docs/encoding-sketches.html`: it inlines the vendored copy of every pinned library, so the sketches open offline. Under each, one line: mark, the channel of the top attribute, and what it shows well. Take a screenshot with a headless browser if one is available, look at it, and fix overlapping or clipped labels.

Done when the charts considered in widening are listed as kept or dropped with their reason, and three designs that differ in mark or in a top-attribute's channel are drawn from 10–20 real values and render side by side in `docs/encoding-sketches.html` with no clipped or overlapping labels.

## 5. Decide

Recommend one design, with the reason in 2 to 3 sentences that refer to the task (not to taste), and name one thing it shows badly. Every encoding has a weakness, and naming it shows what a second view or the interaction milestone must cover. Ask the user to confirm the choice, as in [interview.md](../viz-domain/references/interview.md); if they can't answer now, the choice is an O row and the doc a draft, as described there.

Done when one design is recommended with a task-based reason and its one named weakness, and the choice is confirmed (D row) or recorded open (O row).

## 6. Colour definition

Colour is defined once for the whole project, not per chart: the same value of an attribute gets the same colour in every view, prototype and dashboard, at any time. Write it to `docs/colors.md`; if it already exists, read it and only add what is missing. You may recolour an existing entry, but it is a project-wide change, not a per-chart one: every view built so far depends on it. So don't do it silently or on a whim — change the entry in the file (mark it **assumed**, not **user**), record the old and new hue and the reason in the Changes section, surface the change to the user so they can confirm or revert it, and rebuild every view from the file rather than patching one chart. Keep an entry the user has confirmed (**user**) unless you have a real reason to change it and you say what it is.

First decide what colour is **for** in each view, because the goal sets the palette ([viz-effectiveness.md](references/viz-effectiveness.md) on pop-out and discriminability):
- **Identity:** tell categories apart (a line per fuel, a stacked bar). Uses the categorical colours below.
- **Pop-out:** make one item or group stand out (the record year, the selected region). The focus keeps its own defined hue, everything else turns to the grey context colour; don't invent a new highlight hue for a category that already has one.
- **Magnitude:** show an amount (heatmap cells, a choropleth). Uses the attribute's sequential or diverging scale, not category hues.
- **None:** colour adds nothing (one series, position already says it all); use the single neutral mark colour. If the one series is a value that has its own colour (good days, which are the `Good` outcome), you may use that hue instead; either way, record the choice in View overrides.

Even when this task's view uses no colour, still write the categorical entries below for the attributes other primary tasks or likely next views will colour, so the next build doesn't invent them; mark them **assumed** until a view uses them.

Consistency is the default, and the exceptions are deliberate and written down: a view may use colour differently when its goal needs it (a pop-out view greys out the other categories; a heatmap of coal output uses a sequential scale built from coal's hue rather than the categorical swatch). Record every such case as a row in the file's **View overrides** table (`| View | Colour goal | What differs | Why |`), so the next agent sees it was intended and doesn't "fix" it, and keep even then the mapping intact: a value that is coloured always gets its own hue, never another category's.

- **Categorical attributes** that get a colour (every one that could ever be coloured, not only those in this task's design): one row per value with its hex code and the reason. Start from the domain's own convention and the meaning of the thing: coal near-black or dark brown, gas grey-blue, solar yellow, wind light blue, a political party its party colour, a brand its brand colour. Values without a convention get distinct hues from a colourblind-safe categorical palette (Okabe–Ito or Tableau 10). The fixed roles below take up part of the same hue budget ([viz-effectiveness.md §1](references/viz-effectiveness.md#1-discriminability): 6–12 on small marks, counting background, greys and highlight). So keep to about 6–8 category hues, and group the rest into an "Other" in neutral grey. Related values get related hues (hard coal and lignite two browns; onshore and offshore wind two blues), still far enough apart to pass the check below on the smallest mark they appear on.
- **Mark size:** small marks (points, thin lines) need a saturated hue, and large areas (stacked areas, treemap cells, map regions) need a lighter, less saturated version of the same hue. When a value colours both kinds of mark, give it an **area hex** next to its main hex, so the value keeps its hue in every view and each build picks the hex by mark size.
- **Quantitative and ordinal attributes** that may be coloured: one ordered scale, with its name (`d3.interpolateBlues`) and its domain:
  - **Sequential**: luminance changes monotonically from low to high. Use one hue when the task reads large-scale structure. Use multiple hues ordered by luminance (`d3.interpolateViridis`, `d3.interpolateCividis`) when fine structure matters. A rainbow or turbo scale is the trap here: its hues have no perceived order, and its steps look uneven.
  - **Diverging**: for an attribute with a meaningful midpoint (zero, a target, an average). A light neutral at the midpoint, saturated colours at both ends, and two hues; blue–orange stays distinct for colour-blind readers.
  - **Cyclic**: an attribute that wraps (hour, month, direction) gets a scale whose ends meet (`d3.interpolateSinebow`, or a two-hue cyclic ramp), so 23:00 and 00:00 look alike.
  - **Segmented or continuous**: segmented classes (`d3.scaleQuantize`, `scaleThreshold`) when readers match a colour to a legend value, within the luminance bins of [viz-effectiveness.md §1](references/viz-effectiveness.md#1-discriminability). Continuous when the overall shape matters more than reading single values.
  - **Interpolation**: a scale between your own endpoints interpolates in a perceptual space, `d3.interpolateLab` or `d3.interpolateHcl` (for example `d3.scaleSequential(d3.interpolateLab(lo, hi))`). D3 interpolates colour ranges in RGB unless told otherwise, which gives muddy midtones and uneven steps, so always name the interpolator. Judge lightness by CIELAB L* (`d3.lab(c).l`); HSL lightness is not perceived luminance.
- **Fixed roles:** missing data, "Other", grey context for de-emphasised items, the highlight for a selection, reference lines, the background and text colours.
- **Check:**
  - Each pair of colours that can appear in the same view stays distinct for red–green colour blindness (simulate it). That includes the pairs of a category against a role colour: a category close to the context grey reads as de-emphasised.
  - Every mark differs from the background in **luminance**, not only in hue: WCAG contrast of at least 3:1 for marks and 4.5:1 for text. Yellow on a light background fails, so darken it to a gold.
  - Where two categories must be told apart on small marks, they also differ in luminance or carry a second cue (shape, a direct label), so hue is never the only cue.
  - Note in the doc which pairs failed and how you fixed them.

Format: a table per attribute `| Value | Hex | Area hex | Reason | Source |` (Area hex `—` when the value never fills a large area), with the source **doc**, **assumed** or **user** as elsewhere. Then a short "D3 snippet" with the scales as code (`d3.scaleOrdinal().domain([...]).range([...])`, ordered scales with their named interpolator) that builds can copy unchanged, the View overrides table, and a Changes section (date, what changed, why).

Done when `docs/colors.md` covers every attribute any primary task could colour, each ordered scale named with its type, domain and interpolator, plus the fixed roles and the colour-blind, role-contrast and luminance-contrast checks, with a D3 snippet a build can copy unchanged.

## 7. Write

Fill [encoding-template.md](references/encoding-template.md) into `docs/encoding.md`: one section per primary task with the task sentence, the attribute table (attribute, type, role, levels or range, rank, channel, reason), the dataset type and the counts after derivation, the mark, the arrangement and orientation, the encoding line and its atlas match, the charts considered when widening, the three alternatives, the real-value sample, the chosen design and its weakness. Record decisions (D1, …) and open questions (O1, …). The colours themselves live only in `docs/colors.md`; `docs/encoding.md` refers to it.

Done when `docs/encoding.md` is filled for every primary task, and **each chosen design names a real atlas chart (its family and name) with the fit check passed, or is a justified own-design that names the 2–3 nearest atlas charts it was kept over** — a design naming no atlas chart and no rejected neighbours is not done, and sends you back to the step-1 shortlist.

State each primary task, its chosen design in one line and its weakness. If a step showed that a task or an attribute is wrong, hand off to `viz-iterate` instead of patching it here. The static encoding is now settled, which is the one prerequisite the idiom phase needs — **continue in this skill with step 8**, the interaction idiom for each task.

---

# Phase B — interaction idiom (steps 8–13)

Now decide the **interaction idioms** for each primary task: what the user manipulates, how the data is split across views, and what is filtered or aggregated. This is the interaction half of block 3, and it runs only now, on the confirmed static design from the encoding phase, because an idiom is a behaviour added to a design that already works as a still image. You decide which idioms each task needs and write them down; `viz-prototype`'s idiom round builds a runnable prototype of them to react to, and `viz-integrate` ships them.

Read [handling-complexity.md](references/handling-complexity.md) before deciding — the full idiom space (derive, manipulate, facet, reduce, navigate) with its figures; the steps below are the decision, it is the catalogue. Output goes to `docs/idioms.md` via [idioms-template.md](references/idioms-template.md). Work through steps 8–13 for each primary task (or, when the user named one task, only that one). Most tasks need few idioms, or none: an idiom earns its place only when the static image can't answer the task on its own, so the default for each step is "not needed", and you say why when you add one.

## 8. Does the task need an idiom?

Take the task's chosen design from step 5 and its named weakness (every design named one). Ask: can the static image answer this task for the real data size? If yes, the task's idioms are **none** — record that and move on. If the weakness is something interaction must cover (too many items to show at once, several groups that tangle, a detail the overview hides), steps 9–12 name the lever. Derived data is the first lever to try: if the task really wants a *change*, a *share* or a *deviation*, that is a new attribute for `docs/data-abstraction.md` (see Derive in [handling-complexity.md](references/handling-complexity.md#1-derive)), not an interaction — adding it may remove the need for any idiom.

## 9. Manipulate

Decide whether the user changes one view over time ([handling-complexity.md §2](references/handling-complexity.md#2-manipulate)):
- **Change** — re-sort, re-scale (linear/log), re-align on demand.
- **Select** — pick items to highlight, or to drive other views (this is also what links facets in step 10).
- **Navigate** — zoom (geometric or semantic), pan, constrain; the time drill-down and granularity switch are the common case, built in [views-and-linking §5](../viz-integrate/references/views-and-linking.md#5-drill-down-and-linking).

Name only the manipulations this task needs, each tied to what the user is trying to do. A strategic overview often needs none; an analytical task usually needs select and navigate. Two rules of thumb ([viz-effectiveness.md §5](references/viz-effectiveness.md#5-rules-of-thumb)) hold here. **Eyes beat memory**: change over time by animation suits a transition between two states, while comparing many states is a facet (small multiples, step 10). **Responsiveness**: name the feedback time each manipulation must meet (hover 0.1 s, click 1 s, a progress indicator near 10 s).

## 10. Facet

Decide whether the task stays in **one view** or splits across **several** ([handling-complexity.md §3](references/handling-complexity.md#3-facet)). The core decision, wherever a chart shows several series or groups (one line per region, one histogram per year):

**Superimpose or juxtapose.** Decide explicitly whether to **superimpose** them in one chart (overlay) or **juxtapose** them as small multiples, and say why. Superimpose when there are few groups (up to about 4), they share a scale, and the task compares them at the same x; it puts the comparison on aligned position. Juxtapose when there are more groups, the overlay tangles (lines cross often, areas hide each other), or the task is each group's own shape or outliers; keep the axes shared so the panels stay comparable, and order the panels by the attribute that matters for the task, not alphabetically. A middle way: small multiples with all other groups as grey context lines in each panel. Which attribute splits the multiples follows the attribute ranking of the task in the encoding phase.

**Coordinate.** When a task spans more than one view, decide how they link: a shared selection (brush or click one, the others filter), linked highlighting (the same items light up everywhere), shared navigation (zoom one, the others follow), or overview+detail navigation (a context strip that drives a zoomed detail view). The coordination matrix (share encoding × share data → redundant / overview-detail / small multiples / multiform) is in [handling-complexity.md §3](references/handling-complexity.md#3-facet); the built form is [views-and-linking §4–5](../viz-integrate/references/views-and-linking.md#4-juxtapose-or-superimpose).

## 11. Reduce

Decide what is shown versus hidden ([handling-complexity.md §4](references/handling-complexity.md#4-reduce)):
- **Filter** — by range or category; the staple of drill-down. Say which attributes filter.
- **Aggregate** — if the mark is already an aggregate (a mean per month), that was fixed in the encoding phase; here decide only whether the user re-aggregates on demand (a granularity switch). Aggregate correctly across granularities (sum quantities, average rates, recompute shares), per [views-and-linking §5](../viz-integrate/references/views-and-linking.md#5-drill-down-and-linking).
- **Embed** focus and context in **one** view, when navigating loses the user's place: **elide** (the focus in full, the rest filtered or aggregated by distance from it), **superimpose** a focus layer over the context, or **distort** (fisheye, stretched axis), which only suits tasks that read order or topology, not magnitude ([handling-complexity.md §4](references/handling-complexity.md#4-reduce)). A context strip beside a zoomed chart is overview+detail, decided in step 10, not an embed.

## 12. Navigate spatial data

Only for genuinely spatial or 3D data (volumes, maps, scans), from `docs/data-abstraction.md`: decide whether the task needs **slice**, **cut** or **project** ([handling-complexity.md §5](references/handling-complexity.md#5-navigate-spatial-data)). For the tabular, time-and-category data this suite usually handles, this step is **not needed** — say so and move on.

## 13. Write the idioms

Fill [idioms-template.md](references/idioms-template.md) into `docs/idioms.md`: one section per primary task, each naming its idioms (manipulate, facet, reduce, navigate), or **none** with the reason. Record decisions (D1, …) and open questions (O1, …), with sources (**doc**, **data**, **assumed**, **user**) as elsewhere in the suite. For each idiom, write one line on *why the task needs it* — the same test `viz-integrate` applies to every chart it builds.

If deciding idioms shows the task or the encoding is wrong (every option tangles, the data can't support the drill-down), hand off to `viz-iterate` instead of patching here.

Done when `docs/idioms.md` names each primary task's idioms (or **none**, with a reason), every idiom has a one-line why, and every judgement call is a D row or an O row.

---

**Before you leave this block, run the [upstream-fit check](../viz-domain/references/visualization-blocks.md#the-upstream-fit-check)** on the encoding and idioms: do they still serve the outer blocks — the domain question and the real need, the persona and their chart literacy, the primary task, the data? Record the answers in `docs/encoding.md`. If any fails, the fault is in that outer block: re-open it with `viz-iterate`, don't patch it here.

**You are here → what to do next.** Block 3 is complete: `docs/encoding.md`, `docs/colors.md` and `docs/idioms.md` are written (plus `docs/shared-encoding.md` for a multi-question project). Next: run **`viz-prototype`** to build the chosen designs out and react to them (it builds the static designs in round 1, these idioms in round 2, and links questions in round 3), then **`viz-integrate`** to connect them into linked views and ship. (In full-auto mode the conductor proceeds to `viz-prototype` on its own — don't print this.)
