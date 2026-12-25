# Prototype decisions template

The record for one question's prototype, `prototypes/<question>/decisions.md`, so the folder can be reused without the conversation and `viz-iterate` and `build.py` can read it.

Start it with `# Prototype decisions: Q<n>: <question>`.

Sections 1–5 each hold at least one decision row, since `compare.html` shows only the rows. Number every decision (P1, P2, …) as a table row `| P<n> | decision | why | instead of | source |` (no `|` inside a cell). The user judges the design by these rows, so each argues its choice. Layout and build rules that come from the skill itself are not decisions; leave them out.

- **decision**: what the reader of the page sees or can do, naming the attribute or view.
- **why**: one `<Principle>: <what it lets this persona read or do with this data>.` sentence for every principle the choice rests on. The names: **Effectiveness**, **Expressiveness**, **Stevens**, **Weber**, **Pop-out**, **Separability**, **Gestalt proximity / similarity / enclosure / continuity / connection / closure**, **Eyes over memory**, **Linked views**, **Superimpose**, **Overview**, **Details on demand**, **Semantic zoom**, **Integrity** (a number means what it looks like), **Task** (it serves the action on the target). The reason names this question's data, marks or task; a sentence that would fit any chart is still missing its reason. Where the choice reads worse than the alternative, end with `Cost: <what gets harder>`.
- **instead of**: `<the alternative weighed>. <Principle>: <what it would break here, or what it would do better>`; `–` where there was none.
- **source**:
  - **doc**: settled by a block doc the user wrote or confirmed;
  - **data**: read from the data file by your profiling script (a count, a range, which columns are empty);
  - **assumed**: your choice where neither decides (a definition, a threshold, which measure to plot), including what comes from an assumption in a doc you wrote this run. The user checks these first, so never mark a judgement call doc or data;
  - **user**: the user said so. Its why still says what the request does for the reader, and `Cost:` what it gives up.

| # | Decision | Why | Instead of | Source |
|---|---|---|---|---|
| P7 | Renewable share as a line over months | Effectiveness: position on one % axis, so 2021 against 2025 is a height difference. Expressiveness: a share is ordered, and height shows order. | Stacked TWh areas. Weber: the share would be judged from thick bands with no common baseline | assumed |
| P21 | No value labels on the chart | Details on demand: the lines keep their shape, figures sit in the card. Cost: a quote needs a hover | Labels on the peaks. Task: quicker to quote, but text sits on the lines | user |

Sections are headings of the form `## <n>. <Name>`, numbered 1–8 as below; `build.py` finds a section by its number.

1. **Domain situation** — opens with the **read-back**, written after reading every block doc and before building: the persona and their moment of use, the real need behind the question, the conclusion the visualization must let them reach, the charts they can't read, the primary task as {action, target}. Then the stakeholder, the main question chosen and why, tone.
2. **Data abstraction** — windows or filters, time step, unit, groupings, derived attributes, handling of missing values, the key numbers the prototype shows.
3. **Task abstraction** — the main {action, target} task, secondary tasks, derived attributes needed.
4. **The visualization** — the one combination, as decision rows: diagram(s) and marks (from `docs/visualization/encoding/q<n>.md`), composition (main chart and supporting parts, and what each adds), idioms (from the same file: what the persona manipulates, filters, drills into, and what each is for), and the choices that hold across it (colours, scales, labelling). Then the four **Upstream-fit** answers (domain, persona, task, data: [the check](../../viz-domain/references/visualization-blocks.md#the-upstream-fit-check)).
5. **Build** — library and versions, layout, rendering choices.
6. **Open** — every **assumed** decision the user should confirm, as a checklist (`- [ ] P<n> …`), worded as a question with the choices and their numbers. These head the decisions page.
7. **Outcome** — empty until the prototype is settled: the combination as it stands, what changed along the way and why, and its **Upstream-fit** answers. Sections 1, 3, 4 and 7 with each surviving call marked **user** or **assumed** are the question's **ticket** for `viz-integrate`, with the fit check as its acceptance test.
8. **Link** — empty unless this question is linked with another: the questions linked, the shared selection/brush dimension (from `docs/visualization/shared-encoding.md`), how the views coordinate.
