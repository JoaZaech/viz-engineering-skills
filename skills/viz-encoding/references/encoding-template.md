# Visual encoding and idioms: Q<n>: <question>

The block-3 doc for **one question**, written to `docs/encoding/q<n>.md`: the visual encoding (diagram, marks, channels, composition) and the interaction idioms that go with it, decided together as one combination. Every other question has its own file; this one is decided from this question's task and data alone. Terms are defined in the `viz-encoding` skill's marks-channels.md and handling-complexity.md. Tasks come from `docs/task-abstraction.md`, attribute types from `docs/data-abstraction.md`.

| | |
|---|---|
| **Status** | <confirmed by user / draft: n open questions, the O rows below> |
| **Scope** | The primary task(s) of Q<n> and their combination; colours are in docs/colors.md, cross-question reading rules in docs/shared-encoding.md |

## T1: <action + target + data, copied from the task abstraction>

**Dataset type for this task:** <table / network / tree / geometry / set / …>; derivation: <group by …, sum … / none, used as it is>

**Counts after derivation:** <n marks drawn; levels per key; n attributes shown; network: n nodes, n links; tree: n leaves, depth n>

### Attributes and channels

| Rank | Attribute | Type | Role | Levels / range | Channel | Reason |
|---|---|---|---|---|---|---|
| 1 | `<attribute>` | <categorical / ordinal / quantitative> | <key / value> | <n levels / min–max unit> | <position on common scale / …> | <expressiveness and effectiveness, tied to the task> |
| – | `<attribute>` | <…> | <…> | <…> | left out | <why it doesn't fit> |

**Mark(s):** one mark = <one item / one aggregate (which) / one link>; type <point / line / area / connection / containment>. <Further mark types, if the design combines them.>

**Arrangement:** <keys → regions: which key separates, ordered by what, aligned on what; number of keys → list / matrix / small multiples / nested> · **orientation:** <rectilinear / radial because <cyclic attribute> / parallel>

**Encoding:** <mark; top attribute→channel; attribute→channel; …>

**Atlas match:** <match: chart (family) / near match: chart (family), differs in <channel>, kept or adopted because … / combination: chart + chart on <shared axis> / own design, nearest rows: …>. Scale and Breaks when, checked against the counts: <the entry's limit vs our count → holds or not>.

**Reference marks and layout:** <mean tick, threshold rule, offset to separate ties, …: purpose of each / none>

**Effectiveness checklist:** <result of each check in viz-effectiveness.md §4, one line each>

### Charts considered

Shortlist and widening: target <…> → <families>; data <…> → <families>; by encoding: rows with this data on <other channels>.

| Chart considered | Family | Kept? | Reason (Data, Breaks when, Instead against this task and these counts) |
|---|---|---|---|
| <chart> | <family> | <kept / dropped> | <…> |

### Composition

<One view, or a main chart with supporting parts.> Main chart: <chart>. Supporting parts: <part — what it adds, each through the mark/channel/fit/persona check / none: the main chart answers the task alone>.

**Layout archetype:** <the dashboard-atlas archetype, e.g. KPI band + focus / Stacked strata / Lone focus; or own-layout, nearest archetypes: … and why kept>, chosen for <purpose + the persona's moment of use>. Fit check: <slots match the parts, no Breaks-when condition holds>.

### Idioms

**Idioms needed:** <none / the list below>. <If none: one line on why the still image answers the task on its own.>

| Family | Idiom | Decision | Why the task needs it |
|---|---|---|---|
| **Manipulate** | change / select / navigate | <what, or not needed> | <the user action it serves> |
| **Facet** | superimpose or juxtapose | <overlay / small multiples / one view> | <few groups & shared x → overlay; many groups or per-group shape → small multiples> |
| **Facet** | coordinate | <shared selection / linked highlighting / shared navigation / overview+detail (context strip) / single view> | <which parts of this view link, and on what> |
| **Reduce** | filter | <which attributes, or not needed> | <…> |
| **Reduce** | aggregate on demand | <granularity switch, or fixed> | <…> |
| **Reduce** | embed focus+context (one view) | <elide / superimpose layer / distort, or not needed> | <…> |
| **Navigate** | slice / cut / project | <not needed unless spatial> | <…> |

**Glance and controls** ([interaction-craft.md](interaction-craft.md)): the default state answers the task by <what the reader sees first> · **hover line:** `<mark name · value>` · **controls:** <idiom → gesture on the chart or widget + its option labels, at most three visible; or none>

### Decision

**Chosen:** <the diagram, composition and idioms in one line>. <2–3 sentences referring to the task.>

**Weakness:** <one thing the design shows badly, and which idiom or supporting part covers it>

**Contract check** (multi-question projects): <each shared attribute from docs/shared-encoding.md reads as the contract says here (axis, direction, unit, scale); or View override: `<attribute>` on `<channel>` because `<task reason>`. No other question's encoding is read.>

## Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | <T1 / attribute / idiom> | <question> | <answer> | <consequence> |

## Assumptions

| # | About | Question | Best guess used |
|---|---|---|---|
| O1 | <…> | <…> | <…> |

## Upstream-fit

The check from [visualization-blocks.md](../../viz-domain/references/visualization-blocks.md#the-upstream-fit-check), one line each, run before the doc was written. Mark an answer **assumed** when nobody confirmed the block it rests on.

| Outer block | Still served? | Evidence |
|---|---|---|
| Domain: the question and its real need | yes / no | <…> |
| Persona: readable in their moment of use | yes / no | <…> |
| Task: the primary task, right action on the right target | yes / no | <…> |
| Data: attribute types, real counts, aggregate integrity | yes / no | <…> |

## Related

From [task-abstraction.md](../task-abstraction.md), [data-abstraction.md](../data-abstraction.md). Colours in [colors.md](../colors.md); cross-question reading rules in [shared-encoding.md](../shared-encoding.md).
