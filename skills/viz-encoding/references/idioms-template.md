# Interaction idioms: <project name>

Terms are defined in [handling-complexity.md](handling-complexity.md), the idiom phase's reference. Tasks come from `docs/task-abstraction.md`; the static design each idiom is added to comes from `docs/encoding.md`. `viz-integrate` builds what this doc decides.

| | |
|---|---|
| **Status** | <confirmed by user / draft: n open questions> |
| **Scope** | Interaction and multiple-view idioms only. The static encoding is in docs/encoding.md; the build is in viz-integrate. |

## T1: <action + target + data, copied from the task abstraction>

**Static design (from docs/encoding.md):** <the chosen design in one line> · **its weakness:** <the one thing it shows badly>

**Idioms needed:** <none / the list below>. <If none: one line on why the still image answers the task on its own.>

| Family | Idiom | Decision | Why the task needs it |
|---|---|---|---|
| **Manipulate** | change / select / navigate | <what, or not needed> | <the user action it serves> |
| **Facet** | superimpose or juxtapose | <overlay / small multiples / one view> | <few groups & shared x → overlay; many groups or per-group shape → small multiples> |
| **Facet** | coordinate | <shared selection / linked highlighting / shared navigation / overview+detail (context strip) / single view> | <which views link, and on what> |
| **Reduce** | filter | <which attributes, or not needed> | <…> |
| **Reduce** | aggregate on demand | <granularity switch, or fixed> | <…> |
| **Reduce** | embed focus+context (one view) | <elide / superimpose layer / distort, or not needed> | <…> |
| **Navigate** | slice / cut / project | <not needed unless spatial> | <…> |

**Glance and controls** ([interaction-craft.md](interaction-craft.md)): the default state answers the task by <what the reader sees first> · **hover line:** `<mark name · value>` · **controls:** <idiom → gesture on the chart or widget + its option labels, at most three visible; or none>

## Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | <T1 / facet> | <question> | <answer> | <consequence> |

## Open questions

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
