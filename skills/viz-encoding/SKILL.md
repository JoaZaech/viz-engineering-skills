---
name: viz-encoding
description: >-
  Visual encoding (Munzner's "How?"): for each primary task, rank its attributes, choose the mark, assign channels by expressiveness and effectiveness, compare three static alternatives drawn from 10-20 real values, and pick one with its reason and its weakness. Use after the data and task abstraction, or when asked which chart, mark, colour or channel fits an attribute or a task, or why one encoding beats another.
---

Design a **static** visual encoding for each primary task: one still image that answers the task without tooltips, filtering, zooming, animation or linked views. Interaction is a separate step: the sibling skill `viz-idiom` decides the interaction idioms, which `viz-integrate` builds later. A static image forces the encoding itself to carry the answer.

You are in **block 3, Visual encoding/interaction idiom** of [visualization-blocks.md](../viz-domain/references/visualization-blocks.md), the **visual-encoding half**; the interaction half is the sibling skill `viz-idiom`, which runs after this one. It needs block 1 (`docs/domain-situation.md`, from `viz-domain`) and block 2 (`docs/data-abstraction.md` from `viz-data-abstract`, `docs/task-abstraction.md` from `viz-task-abstract`); if one is missing, run that skill first.

References:
- [marks-channels.md](references/marks-channels.md): marks, channels, the channel ranking, expressiveness and effectiveness ([marks.png](assets/marks.png), [channels.png](assets/channels.png), [channel-effectiveness.png](assets/channel-effectiveness.png)).
- [perceptual-principles.md](references/perceptual-principles.md): why the ranking holds (Gestalt, Stevens, Weber) and a design checklist.
- [chart-atlas.md](references/chart-atlas.md): a catalogue of chart types to browse for candidates; no recommendations.
- The rest of the "How?" idiom space — manipulate, facet, reduce, navigate — is the **interaction half** of block 3 and lives in the sibling skill [`viz-idiom`](../viz-idiom/SKILL.md) (run it after this one); it decides which idioms each task needs and writes `docs/idioms.md`.
- [viz-effectiveness.md](references/viz-effectiveness.md): accuracy, discriminability, separability, popout, grouping, and the effectiveness checklist ([example_seperability.png](assets/example_seperability.png)).

Output format: [encoding-template.md](references/encoding-template.md). Work through the steps below for each primary task, or, when the user names a question or task, only for that one: list the other primaries under Open questions as not yet encoded. Start with the top-ranked one. Each task gets its own view; combining views is a later decision. If the primaries are not yet confirmed, go ahead, but list the encoding's dependence on them under Open questions.

## Before the per-task steps: the shared encoding contract (multi-question projects)

When the project has more than one question whose views will later sit together in one application, one decision comes **before** encoding any single task: the handful of attributes that appear in more than one question get **one** agreed encoding, so the views cohere by construction instead of being reconciled late. Munzner's rule is to use consistent visual encoding across views so the eye can connect them — a design decision, not a cleanup chore. Decide it once, write it to `docs/shared-encoding.md` ([shared-encoding-template.md](references/shared-encoding-template.md)), and have every later view honour it: each per-task encoding here, every `viz-prototype` design, and `viz-integrate`.

The contract holds three things:
- **Shared attributes.** Every attribute used by more than one question, with its one agreed encoding: the channel and, where it matters for cross-view reading, the axis orientation and the scale domain (so time runs the same way and the same quantity uses the same scale on every screen). Colour stays defined once in `docs/colors.md` (step 6), the single colour source; the contract points to it rather than copying hues.
- **Linkable dimensions.** Which attributes a selection, brush or filter travels on when the views are later linked (usually time and the main category). Naming them now tells each design which dimension to make selectable, so the link round of `viz-prototype` and `viz-integrate` land on an encoding built for it.
- **Open questions.** Where two questions want to encode a shared attribute differently and the conflict isn't resolved yet — an O row, as elsewhere.

A single-question project has nothing to share: say so in one line and skip to step 1. Don't invent cross-view agreements a one-view project will never use.

## 1. Task and attributes

Copy the task from `docs/task-abstraction.md` (action + target + data). List the attributes it uses with their type from the data card and their number of levels (categorical, ordinal) or range (quantitative), and rank them by importance **for this task**: the attribute the target is about comes first.

Done when every attribute the task uses is listed with its type, its levels or range, and its rank.

## 2. Mark

State what one mark represents (one item, one aggregate, or one link) and its type (point, line, area). If the task's data is an aggregate (a mean per month), the mark is the aggregate, not the raw item.

Done when the mark, its type and what one mark represents are named.

## 3. Channels

Assign one channel per attribute, in priority order:
- **Expressiveness**: ordered attributes (ordinal, quantitative) get magnitude channels; categorical attributes get identity channels. A magnitude channel on a categorical attribute invents an order that isn't there.
- **Effectiveness**: the most important attribute gets the most effective channel still free, usually position on a common scale.
- Keep to about 8 hues and 5 shapes; beyond that, viewers can no longer tell the categories apart.
- An attribute that doesn't fit is left out, and you say so. A cluttered encoding answers no task well.
- A cyclic attribute (month, hour, weekday) keeps its order on the axis; say how the wrap is handled (Dec next to Jan: repeat a month, or a radial layout if the wrap matters for the task).
- Several series or groups (one line per region, one histogram per year): whether to **superimpose** them (overlay) or **juxtapose** them (small multiples) is a facet idiom, decided in [`viz-idiom`](../viz-idiom/SKILL.md#3-facet), not here. For the static sketches in step 4, draw the arrangement the task's main comparison needs, and record the choice as a `viz-idiom` question so it's settled there.
- An attribute named in `docs/shared-encoding.md` keeps the contract's channel, axis orientation and scale domain, so this view reads the same way as the others; deviate only with a reason, recorded as a View override in the contract.
- Reference marks (a mean tick, a threshold rule) and layout devices (a small offset to separate ties) are not data attributes; list them separately with their purpose.

Run the effectiveness checklist in [viz-effectiveness.md](references/viz-effectiveness.md#4-effectiveness-checklist) on the result.

Done when every attribute has one channel or is explicitly left out with a reason, and the effectiveness checklist passes.

## 4. Three alternatives

Sketch three designs that differ in the **mark** or in the **channel of a top-priority attribute**, not only in colour. Three restyles of one chart give the user no real choice. Each alternative should be one you could defend for the task; don't add a deliberately weak design as filler, and if two candidates turn out nearly equal in effectiveness, say so: that's a finding too. For ideas, look through [chart-atlas.md](references/chart-atlas.md), a plain catalogue of chart types with the data each takes and how they derive from each other; it shows what is possible, not what to pick, and a good design may be in none of its rows. Other sources: From Data to Viz (by data type), the FT Visual Vocabulary (by what the chart should show), the D3 gallery. Describe each candidate in marks and channels and check it against step 3 before keeping it.

Draw them from **10 to 20 real values** taken from the data with a short script; never invent values. If the mark is an aggregate and the task compares a small complete set (12 months × 4 years), use the whole set rather than cutting the comparison, and say so. A small real sample shows the actual problems (a skewed value, a long label, a tie) that fake data hides. List the sample in the doc.

Render the three sketches side by side in `docs/encoding-sketches.html`: one self-contained page, D3.js v7 from a pinned CDN URL (`https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js`), the sample inlined, no tooltips or other interaction. Under each, one line: mark, the channel of the top attribute, and what it shows well. Take a screenshot with a headless browser if one is available, look at it, and fix overlapping or clipped labels.

Done when three designs that differ in mark or in a top-attribute's channel are drawn from 10–20 real values and render side by side in `docs/encoding-sketches.html` with no clipped or overlapping labels.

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

- **Categorical attributes** that get a colour (every one that could ever be coloured, not only those in this task's design): one row per value with its hex code and the reason. Start from the domain's own convention and the meaning of the thing: coal near-black or dark brown, gas grey-blue, solar yellow, wind light blue, a political party its party colour, a brand its brand colour. Values without a convention get distinct hues from a colourblind-safe categorical palette (Okabe–Ito or Tableau 10). At most about 8 hues; group the rest into an "Other" in neutral grey. Related values get related hues (hard coal and lignite two browns; onshore and offshore wind two blues).
- **Quantitative and ordinal attributes** that may be coloured: one sequential scale (light to dark in one hue) or, for an attribute with a meaningful midpoint, one diverging scale with its midpoint; name the scale (for example `d3.interpolateBlues`) and the domain.
- **Fixed roles:** missing data, "Other", grey context for de-emphasised items, the highlight for a selection, reference lines, the background and text colours.
- **Check:** each pair of hues that can appear in the same view is still distinct for red–green colourblindness (simulate it, or avoid red–green pairs), and every colour is legible against the background. Note in the doc which pairs failed and how you fixed them.

Format: a table per attribute `| Value | Hex | Reason | Source |`, with the source **doc**, **assumed** or **user** as elsewhere, a short "D3 snippet" with the scales as code (`d3.scaleOrdinal().domain([...]).range([...])`) that builds can copy unchanged, the View overrides table, and a Changes section (date, what changed, why).

Done when `docs/colors.md` covers every attribute any primary task could colour, the fixed roles and the colourblind check, with a D3 snippet a build can copy unchanged.

## 7. Write

Fill [encoding-template.md](references/encoding-template.md) into `docs/encoding.md`: one section per primary task with the task sentence, the attribute table (attribute, type, levels or range, rank, channel, reason), the mark, the three alternatives, the real-value sample, the chosen design and its weakness. Record decisions (D1, …) and open questions (O1, …). The colours themselves live only in `docs/colors.md`; `docs/encoding.md` refers to it.

Finish with each primary task, its chosen design in one line and its weakness. If a step showed that a task or an attribute is wrong, hand off to `viz-iterate` instead of patching it here. Then regenerate `docs/progress.md` (the progress tracker in [visualization-blocks.md](../viz-domain/references/visualization-blocks.md)). Next: `viz-idiom` to decide the interaction idioms for each task, then `viz-prototype` to build the chosen designs out, then `viz-integrate` to connect them into linked views and ship them in the application.
