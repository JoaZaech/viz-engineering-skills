# Prototype decisions template

The record for one question's prototype, written to `prototypes/<question>/decisions.md`, so the folder can be reused without the conversation and `viz-iterate` can read it.

Start it with `# Prototype decisions: Q<n>: <question>`. Number every decision (P1, P2, …) as a table row `| P<n> | decision | source |`, with the source from `viz-prototype` step 1 (**doc**, **data**, **assumed** or **user**). A **Status** line carries the current round (`round 2. …`); `build.py` shows only that round's ratings, so old verdicts don't land on new designs that reuse their numbers.

Sections:

1. **Domain situation** — opens with the **read-back** (written after reading every block doc, before any design): the persona and their moment of use, the real need behind the question, the conclusion the chart must let them reach, the charts they can't read, the primary task as {action, target}. Then the stakeholder, the main question chosen and why, tone.
2. **Data abstraction** — windows or filters, time step, unit, groupings, derived attributes, handling of missing values, plus the key numbers the designs show.
3. **Task abstraction** — the main {action, target} task, secondary tasks, derived attributes needed.
4. **Encoding** — one table row per design, header `| # | Design | Marks | Strongest channel | Other channels | Best for | Trade-off | Principles |`, then one line per design with its four upstream-fit answers (domain, persona, task, data), then the decisions that hold across designs (colours, scales, labelling). The **Principles** column names the theory each design applies, as `Name: how`, separated by `;`, e.g. `Effectiveness: share on aligned position; Weber: only the bottom stack layer is aligned; Gestalt enclosure: crisis band`. Use the terms from [marks-channels.md](../../viz-encoding/references/marks-channels.md) and [perceptual-principles.md](../../viz-encoding/references/perceptual-principles.md): expressiveness, effectiveness, Gestalt (proximity, similarity, enclosure, connection, continuity), Stevens, Weber, pop-out. (The `P<n>` ids and these rationales are `build.py`'s own; they are not shown on the page.)
5. **Build** — library and versions, layout, rendering choices.
6. **Open** — every **assumed** decision the user should confirm, as a checklist.
7. **Feedback** — a table `| Round | Design | Closeness | Status | Issues |` (closeness as the user's star rating `n/5`, status `deleted` or empty, issues the tag list), filled from `prototypes/<question>/feedback.md` — the rows the feedback pill writes — or from what the user writes in chat.
8. **Outcome** — the chosen design, what was mixed in from others, and why each rejected design lost. Empty until the winner is picked (step 6).
9. **Idiom round (round 2)** — one row per idiom built for the chosen design (`| P<n> | idiom → what it does | source |`, source **doc** when it comes from `docs/idioms.md`, else **assumed**), the idiom's own weakness, and the feedback on the interactive prototype. Empty until step 7.
10. **Link round (round 3)** — the questions linked, the shared selection/brush dimension (from `docs/shared-encoding.md`), how the views coordinate, and the feedback on the linked prototype. Empty until step 8.

`build.py` reads this file to generate `decisions.html` and `compare.html`, so keep the section numbering above, the decision rows as `| P<n> | decision | source |`, and the `Principles` column.
