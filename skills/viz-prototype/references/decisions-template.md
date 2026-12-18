# Prototype decisions template

The record for one question's prototype, written to `prototypes/<question>/decisions.md`, so the folder can be reused without the conversation and `viz-iterate` can read it. Each question has **one** prototype — a single visualization that combines its diagram(s), composition, idioms and colours to answer the question — so this file describes that one thing, not a set of contenders.

Start it with `# Prototype decisions: Q<n>: <question>`, then this header table exactly (`build.py` reads the **Status** cell for the current round and shows only that round's feedback, so an old verdict doesn't land on a reworked prototype):

```
| | |
|---|---|
| **Status** | round 1. <one line: e.g. "run unattended: every call is assumed, nobody has reacted yet"> |
```

Number every decision (P1, P2, …) as a table row `| P<n> | decision | source |`, with the source from `viz-prototype` step 1 (**doc**, **data**, **assumed** or **user**). Each section is a heading of the form `## <n>. <Name>` with the numbers 1–9 below; `build.py` finds a section by its number and warns when one is missing or misnumbered.

Sections:

1. **Domain situation** — opens with the **read-back** (written after reading every block doc, before building): the persona and their moment of use, the real need behind the question, the conclusion the visualization must let them reach, the charts they can't read, the primary task as {action, target}. Then the stakeholder, the main question chosen and why, tone.
2. **Data abstraction** — windows or filters, time step, unit, groupings, derived attributes, handling of missing values, plus the key numbers the prototype shows.
3. **Task abstraction** — the main {action, target} task, secondary tasks, derived attributes needed.
4. **The visualization** — the one combination this prototype builds, as decision rows: the chosen diagram(s) and marks (from `docs/encoding.md`), the composition (main chart and any supporting parts, and what each adds), the idioms it carries (from `docs/idioms.md`: what the persona manipulates, filters, drills into, and what each is for), and the choices that hold across it (colours, scales, labelling). Then a line `**Principles:** Name: how; …` naming the theory the combination applies, and the four **Upstream-fit** answers (domain, persona, task, data: the check in [visualization-blocks.md](../../viz-domain/references/visualization-blocks.md#the-upstream-fit-check)). Use the terms from [marks-channels.md](../../viz-encoding/references/marks-channels.md) and [perceptual-principles.md](../../viz-encoding/references/perceptual-principles.md): expressiveness, effectiveness, Gestalt (proximity, similarity, enclosure, connection, continuity), Stevens, Weber, pop-out. (The `P<n>` ids and these rationales are `build.py`'s own; they are not shown on the page.)
5. **Build** — library and versions, layout, rendering choices.
6. **Open** — every **assumed** decision the user should confirm, as a checklist (`- [ ] P<n> …`).
7. **Feedback** — a table `| Round | Closeness | Issues |` (closeness the user's star rating `n/5` of how close the prototype is to what they imagined, issues the tag list), written as the user reacts in chat or from `prototypes/<question>/feedback.md` — the row the feedback pill writes — right away, so a new conversation finds it. Pins (the elements the user pointed at, with their data) go in the same file's Pins table and as a short line under the round's row.
8. **Outcome** — once the user signs the prototype off: the combination as it stands, what was changed along the way and why, and the **Upstream-fit** answers for it (domain, persona, task, data), shown to the user before they sign off. Empty until then. Sections 1, 3, 4 and 8 together are the question's **ticket** for `viz-integrate`.
9. **Link** — only when this question is linked with another (`viz-prototype`'s link step): the questions linked, the shared selection/brush dimension (from `docs/shared-encoding.md`), how the views coordinate, and the feedback on the linked prototype. Empty otherwise.

`build.py` reads this file to generate `decisions.html` and `compare.html`, so keep the section numbering above, the decision rows as `| P<n> | decision | source |`, and the `**Principles:**` line in section 4.
