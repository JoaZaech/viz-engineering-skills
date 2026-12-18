# Prototype decisions template

The record for one question's prototype, written to `prototypes/<question>/decisions.md`, so the folder can be reused without the conversation and `viz-iterate` can read it.

Start it with `# Prototype decisions: Q<n>: <question>`, then this header table exactly (`build.py` reads the **Status** cell for the current round and shows only that round's ratings, so old verdicts don't land on new designs that reuse their numbers):

```
| | |
|---|---|
| **Status** | round 1. <one line: e.g. "run unattended: every call is assumed, nobody has rated these yet"> |
```

Number every decision (P1, P2, …) as a table row `| P<n> | decision | source |`, with the source from `viz-prototype` step 1 (**doc**, **data**, **assumed** or **user**). Each section is a heading of the form `## <n>. <Name>` with the numbers 1–10 below; `build.py` finds a section by its number and warns when one is missing or misnumbered.

Sections:

1. **Domain situation** — opens with the **read-back** (written after reading every block doc, before any design): the persona and their moment of use, the real need behind the question, the conclusion the chart must let them reach, the charts they can't read, the primary task as {action, target}. Then the stakeholder, the main question chosen and why, tone.
2. **Data abstraction** — windows or filters, time step, unit, groupings, derived attributes, handling of missing values, plus the key numbers the designs show.
3. **Task abstraction** — the main {action, target} task, secondary tasks, derived attributes needed.
4. **Encoding** — one table row per design, header `| # | Design | Marks | Strongest channel | Other channels | Best for | Trade-off | Principles |`, then one line per design with its four **Upstream-fit** answers (domain, persona, task, data: the check in [visualization-blocks.md](../../viz-domain/references/visualization-blocks.md#the-upstream-fit-check)), then the decisions that hold across designs (colours, scales, labelling). The **Principles** column names the theory each design applies, as `Name: how`, separated by `;`, e.g. `Effectiveness: share on aligned position; Weber: only the bottom stack layer is aligned; Gestalt enclosure: crisis band`. Use the terms from [marks-channels.md](../../viz-encoding/references/marks-channels.md) and [perceptual-principles.md](../../viz-encoding/references/perceptual-principles.md): expressiveness, effectiveness, Gestalt (proximity, similarity, enclosure, connection, continuity), Stevens, Weber, pop-out. (The `P<n>` ids and these rationales are `build.py`'s own; they are not shown on the page.)
5. **Build** — library and versions, layout, rendering choices.
6. **Open** — every **assumed** decision the user should confirm, as a checklist (`- [ ] P<n> …`).
7. **Feedback** — a table `| Round | Design | Closeness | Status | Issues |` (closeness as the user's star rating `n/5`, status `deleted`, `closest` (the user's pairwise pick) or empty, issues the tag list), written as the user reacts in chat or from `prototypes/<question>/feedback.md` — the rows the feedback pill writes for `index.html` — right away, so a new conversation finds them. Pins (the elements the user pointed at, with their data) go in the same file's Pins table and as a short line under the design's row. Ratings of `interactive.html` and `link.html` live in their own `feedback-interactive.md` and `feedback-link.md`; their verdicts go in sections 9 and 10, not here.
8. **Outcome** — the chosen design, what was mixed in from others, and why each rejected design lost. Empty until the winner is picked (step 6). Under it, the **Upstream-fit** answers for the chosen design (domain, persona, task, data), shown to the user before they sign off. Sections 1, 3, 8 and 9 together are the question's **ticket** for `viz-integrate`.
9. **Idiom round (round 2)** — one row per idiom built for the chosen design (`| P<n> | idiom → what it does | source |`, source **doc** when it comes from `docs/idioms.md`, else **assumed**), the idiom's own weakness, and the feedback on the interactive prototype. Empty until step 7.
10. **Link round (round 3)** — the questions linked, the shared selection/brush dimension (from `docs/shared-encoding.md`), how the views coordinate, and the feedback on the linked prototype. Empty until step 8.

`build.py` reads this file to generate `decisions.html` and `compare.html`, so keep the section numbering above, the decision rows as `| P<n> | decision | source |`, and the `Principles` column.
