# Prototype decisions template

The record for one question's prototype, written to `prototypes/<question>/decisions.md`, so the folder can be reused without the conversation and `viz-iterate` can read it. Each question has **one** prototype — a single visualization that combines its diagram(s), composition, idioms and colours to answer the question — so this file describes that one thing, not a set of contenders.

Start it with `# Prototype decisions: Q<n>: <question>`.

Number every decision (P1, P2, …) as a table row `| P<n> | decision | why | instead of | source |`. The user reads these rows to judge the design, so each one argues its choice:

- **decision**: what the reader of the page sees or can do, naming the attribute or view.
- **why**: one `<Principle>: <what it lets this persona read or do with this data>.` sentence for every principle the choice rests on. The names, each defined in `GLOSSARY` in [build.py](../scripts/build.py): **Effectiveness**, **Expressiveness**, **Stevens**, **Weber**, **Pop-out**, **Separability**, **Gestalt proximity / similarity / enclosure / continuity / connection / closure**, **Eyes over memory**, **Linked views**, **Superimpose**, **Overview**, **Details on demand**, **Semantic zoom**, **Integrity** (a number means what it looks like), **Task** (it serves the action on the target). The reason names this question's data, marks or task; a sentence that would fit any chart is still missing its reason. Where the choice reads worse than the alternative, end with `Cost: <what gets harder>`.
- **instead of**: `<the alternative weighed>. <Principle>: <what it would break here, or what it would do better>`; `–` where there was none.
- **source**: from `viz-prototype` step 1 (**doc**, **data**, **assumed** or **user**).

A **user** row is judged like your own choice: its why says what the request does for the reader, and `Cost:` says what it gives up.

| # | Decision | Why | Instead of | Source |
|---|---|---|---|---|
| P7 | Renewable share as a line over months | Effectiveness: position on one % axis, so 2021 against 2025 is a height difference. Expressiveness: a share is ordered, and height shows order. | Stacked TWh areas. Weber: the share would be judged from thick bands with no common baseline | assumed |
| P21 | No value labels on the chart | Details on demand: the lines keep their shape, figures sit in the card. Cost: a quote needs a hover | Labels on the peaks. Task: quicker to quote, but text sits on the lines | user |

Each section is a heading of the form `## <n>. <Name>` with the numbers 1–8 below; `build.py` finds a section by its number and warns when one is missing or misnumbered.

Sections:

1. **Domain situation** — opens with the **read-back** (written after reading every block doc, before building): the persona and their moment of use, the real need behind the question, the conclusion the visualization must let them reach, the charts they can't read, the primary task as {action, target}. Then the stakeholder, the main question chosen and why, tone.
2. **Data abstraction** — windows or filters, time step, unit, groupings, derived attributes, handling of missing values, plus the key numbers the prototype shows.
3. **Task abstraction** — the main {action, target} task, secondary tasks, derived attributes needed.
4. **The visualization** — the one combination this prototype builds, as decision rows: the chosen diagram(s) and marks (from `docs/visualization/encoding/q<n>.md`), the composition (main chart and any supporting parts, and what each adds), the idioms it carries (from the same file: what the persona manipulates, filters, drills into, and what each is for), and the choices that hold across it (colours, scales, labelling). Then the four **Upstream-fit** answers (domain, persona, task, data: the check in [visualization-blocks.md](../../viz-domain/references/visualization-blocks.md#the-upstream-fit-check)).
5. **Build** — library and versions, layout, rendering choices.
6. **Open** — every **assumed** decision the user should confirm, as a checklist (`- [ ] P<n> …`), worded as a question with the choices and their numbers. These head the decisions page.
7. **Outcome** — once the prototype is settled (shaped with `viz-iterate` until the user is happy): the combination as it stands, what was changed along the way and why, and the **Upstream-fit** answers for it (domain, persona, task, data), shown to the user. Empty until then. Sections 1, 3, 4 and 7 together are the question's **ticket** for `viz-integrate`.
8. **Link** — only when this question is linked with another (`viz-prototype`'s link step): the questions linked, the shared selection/brush dimension (from `docs/visualization/shared-encoding.md`), and how the views coordinate. Empty otherwise.

`build.py` reads this file to generate `decisions.html` and `compare.html`, so keep the section numbering above and the five-cell rows (no `|` inside a cell). It prints every row whose why names no principle.
