# Task abstraction: <project name>

Terms are defined in the `viz-task-abstract` skill's task-types.md. Questions and real needs come from `docs/visualization/domain-situation.md`; attributes from `docs/visualization/data-abstraction.md`.

| | |
|---|---|
| **Status** | <confirmed by user / draft: n assumptions, the O rows below> |

## 1. Tasks per question

One block per domain question. A task the domain doc implies but no question asks (the overview names a newsletter, so someone must present the answer) gets its own block headed `### Context: <where it comes from>`, and an O row asking whether it should become a question.

### Q1: <domain question, verbatim>

**Real need:** <what the user will do with the answer>

**Sorted:** task verbs: <…> · delivery verbs (dropped): <… / none> · data: `<attribute>`, … · targets: <…>

**Abstract task(s):**
- T1: <action> + <target> + <data, with card attribute names>. Analyze: <discover (generate / verify) / present / enjoy / annotate / record / derive>. Search: <lookup / locate / browse / explore>. Query: <identify / compare / summarize>.
- T2 (chained, if the goal needs several steps): <then …>

**Testable as:** <what a viewer reads off a chart to complete the task, e.g. "the three stations with the largest negative net flow at 8 am">

**Real-need check:** <unchanged / changed: ~~first version~~ → revised version, and why>

**Missing data:** <`<attribute>`: derive as <formula from raw attributes> / cannot be answered: <which part, why> / none>

## 2. Summary

| Domain question | Real need | Abstract task (action + target + data) | Attributes used | Derived or missing |
|---|---|---|---|---|
| Q1 | <…> | T1: <…> | `<attribute>`, … | <derived `<x>` / missing: … / none> |

## 3. Ranking

| Rank | Task | Primary? | Why |
|---|---|---|---|
| 1 | T1 | <yes / no> | <how it differs in action or target from the other primaries; or why not primary> |

## 4. Consistency check

- [ ] Every attribute in a primary task appears on the data card, as raw or derived attribute.
- [ ] Every derived attribute is needed by at least one task.
- [ ] Every attribute kept on the card is used by at least one task, or the card says why it is kept.
- [ ] Every data issue that affects a primary task has a stated handling (e.g. missing values in an attribute it compares).
- [ ] Every compared count or sum has the base the task means (groups of different size or exposure are read per base or as a share, not raw), and every aggregate read passed the [aggregate check](../../viz-data-abstract/references/data-types.md#8-from-raw-to-visualized-data). Spread or bin to show, also named in the task's data: <attribute: what / none>
- [ ] No task contains an output verb or a chart type.
- [ ] Each primary task can be answered with the data. Partly answerable: <which part cannot; primary only if the user said so / none>
- [ ] The visualized dataset type fits the primary tasks (paths or neighbours need a network, even if the file is a table).

<one line per exception: which item, why it is accepted>

## 5. Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | <Q1 / T1 / attribute> | <question asked> | <answer> | <consequence for the tasks or the card> |

## 6. Assumptions

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | <T1> | <question> | <guess> | <stakeholder / data owner> |

## Upstream-fit

The check from [visualization-blocks.md](../../viz-domain/references/visualization-blocks.md#the-upstream-fit-check), one line each, run before the doc was written. Mark an answer **assumed** when nobody confirmed the block it rests on.

| Outer block | Still served? | Evidence |
|---|---|---|
| Domain: the question and its real need | yes / no | <…> |
| Persona: readable in their moment of use | yes / no | <…> |
| Data: attribute types, real counts, aggregate integrity | yes / no | <…> |

## Related

From [domain-situation.md](domain-situation.md), [data-abstraction.md](data-abstraction.md). Feeds one [encoding/q<n>.md](encoding/) per question.
