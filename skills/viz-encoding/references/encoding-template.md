# Visual encoding: <project name>

Terms are defined in the `viz-encoding` skill's marks-channels.md. Tasks come from `docs/task-abstraction.md`, attribute types from `docs/data-abstraction.md`. The interaction idioms that go with each encoding are decided together with it and recorded in `docs/idioms.md`.

| | |
|---|---|
| **Status** | <confirmed by user / draft: n open questions, the O rows below> |
| **Scope** | The visual encoding (diagram, marks, channels, composition) per task; the idioms it goes with are in docs/idioms.md |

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

### Decision

**Chosen:** <the diagram and composition in one line>. <2–3 sentences referring to the task.>

**Weakness:** <one thing the design shows badly, and what an idiom or a supporting part covers — see docs/idioms.md>

## Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | <T1 / attribute> | <question> | <answer> | <consequence> |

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

From [task-abstraction.md](task-abstraction.md), [data-abstraction.md](data-abstraction.md). Decided with [idioms.md](idioms.md); colours in [colors.md](colors.md); cross-view rules in [shared-encoding.md](shared-encoding.md).
