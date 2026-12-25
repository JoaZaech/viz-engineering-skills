---
name: viz-prototype
description: >-
  Prototype an interactive D3 chart per domain question. Use when the user wants to see and try a chart for their data, or is unsure which chart fits. Not for a dashboard or app (viz-integrate) or changing an existing one (viz-iterate).
---

**The outcome:** one finished-looking, interactive visualization **per domain question** that combines the diagram(s), composition, idioms and colours block 3 decided, answers the question for its persona and agrees with the block docs. The code is disposable, but the picture must look finished and work when touched: a rough prototype gets rejected for its look, not for its design.

**Attended by default:** a missing block runs with the user through its own skill, and you settle calls alone only for the scope they handed over in words ("just prototype it", "draft the missing blocks yourself") or under `viz-auto` ([the dial](../viz-domain/references/visualization-blocks.md#how-much-the-suite-pauses-one-dial-scoped-by-the-user)). Record every call you make for the user as **assumed** in `decisions.md`. The user calls `viz-iterate` and `viz-integrate`; you say which to run next.

**The test, while you build and before you show:** does it answer the question, can this persona use it in their moment of use, does it solve their problem? If not, fix it; don't polish it. A block doc sets the frame (question, attribute types, task, encoding, idioms): follow it and record any deviation as a decision. No persona in the docs: infer one, marked **assumed**.

## 1. Run only the blocks that are missing

1. A [rebuild](../viz-domain/references/visualization-blocks.md#rebuilding) follows that section before anything else.
2. Read the state ([interview.md](../viz-domain/references/interview.md#interviewing-the-user), "Start by reading the state"), say it in a few lines and ask "continue from here?".
3. Fix the project root ([Files on disk](../viz-domain/references/visualization-blocks.md#files-on-disk)) and run `python <viz-auto skill folder>/scripts/preflight.py`. A missing tool degrades one step and never stops the run; record which (no browser: screenshots skipped, marked **assumed** unchecked).
4. List the docs in `docs/visualization/`; answer from the files what they can and ask only what is the user's to decide. A doc that exists is used as it stands. Run a skill only for a doc that is missing or empty, in this order:

| Doc | Skill, if missing | Note |
|---|---|---|
| `domain-situation.md` | `viz-domain`, with the user | inferred from data and request only if this block was handed over |
| `data-abstraction.md` | `viz-data-abstract` on the data file | |
| `task-abstraction.md` | `viz-task-abstract` | the prototype answers one primary task of its question |
| `encoding/q<n>.md`, `colors.md` | `viz-encoding` for this question only, the user naming chart types and idioms before the file is written | its combination and attribute ranking hold; every colour comes from `colors.md` (only that file missing: `viz-encoding` step 7) |
| `shared-encoding.md` (two or more questions) | `viz-encoding` step 9, after every question in the run is encoded | reading rules for shared attributes, never a chart, composition or idiom; a question added later is designed without it and aligned afterwards |

**The first gate.** After the domain and task blocks, before encoding, stop once: put the target user, the starting question and its primary task to the user as one short round with recommended answers, and proceed on their reply. Skip it only under `viz-auto` or when the user said not to ask.

Ask which dataset only when you can't tell.

Blocks handed over to you run by [unattended.md](../viz-domain/references/unattended.md#viz-prototype). Never change what an existing doc says: if the prototype shows it is wrong, note it in `decisions.md` section 6 and leave the fix to `viz-iterate`. Additions a block skill asks for are fine (a derived attribute, marked open; missing colours).

**Folders.** One per question that owns a primary task, `q<n>-<slug>` (`q1-months`). A primary task spanning two questions goes in the first one's folder; two primary tasks of one question that one visualization answers share a folder. Build the questions the user names (or "all"), else each question that owns a primary task.

**One question at a time:** its task, encoding, prototype, the user's reaction and sign-off before the next starts, because the first reaction often corrects what the others would have repeated. Only when the user asks for several at once, read [Build several at once](references/several-questions.md#build-several-at-once).

**Fix what the questions share before building:** the page kit, copied to `prototypes/kit/`, coloured from `colors.md` and set up as [kit/README.md](kit/README.md) says (no question edits it afterwards); the shared reading rules and control options; the data file and its path.

Done when every missing doc is in `docs/visualization/`, the shared choices are fixed and each chosen question has a folder to build.

## 2. Build the one combined prototype

**Read the blocks first** (you or a subagent, per question): the three block docs, this question's `encoding/q<n>.md`, `colors.md`, and `shared-encoding.md` if there is one. The design comes from these alone: build this `src/` from scratch, without the other questions' encoding files or folders. Then write the **read-back** at the top of `decisions.md` section 1. Everything you build serves it; what needs a sentence of explanation to connect to it is overcomplication, so cut it.

**Build the combination** `q<n>.md` chose: its marks and composition, coloured from `colors.md`, with its idioms working from the first render. One combined, working thing for the user to react to, not contenders or a still image.

**A small project:** TypeScript in `prototypes/<folder>/src/`, built by Vite into `prototypes/<folder>/index.html`, in three layers:

- **Model** (`src/model/`): every figure computed in pure functions, apart from the view, each pinned by a test against the real data.
- **Data seam** (`src/data.ts`): `loadRows()`, the one place the data file is read; no page or module holds a pasted copy. The file lives once in `prototypes/data/`. Real data, never fake numbers.
- **View** (`src/charts/`): one render module per chart, drawing into a panel of the [page kit](kit/README.md). Plain D3, no React in a question. Shared parts, axes and interactions come from the kit; names, units and colours from `prototypes/shared.ts`; charts, layout and KPIs are the question's own.

D3 v7 from npm, plus the extra modules a chart's atlas entry names (`d3-sankey`, `d3-hexbin`, …). Draw SVG with D3 and no other charting library; Vite bundles everything, so no CDN tags.

Then apply every point of [build-craft.md](references/build-craft.md), down to its checks and the five-second test, and write `prototypes/<folder>/decisions.md` by [decisions-template.md](references/decisions-template.md). Fill sections 1–6 now.

Done when `index.html` renders the combination and responds to its idioms (the four states looked at), the five-second test gives every clause of the doc's answer sentence with its number, and sections 1–6 are filled: every row argued in its why cell, every **assumed** call listed in Open, and section 4 recording the combination with its four [upstream-fit](../viz-domain/references/visualization-blocks.md#the-upstream-fit-check) answers.

## 3. Assemble the pages and open

1. `npm run build` in `prototypes/`: each question's self-contained `index.html`, which opens from disk.
2. `python <this skill folder>/scripts/build.py prototypes` (`--title` sets the hub title), with an interpreter that has `markdown`: the one preflight names.

`build.py` generates each `decisions.html`, `compare.html` and the hub `prototypes/index.html` from the `decisions.md` files; never hand-edit them. Fix each of its warnings in the question, not the kit. Rerun it after every change to a `decisions.md`.

Done when each prototype is built, `build.py` runs without error, and the hub and `compare.html` open from disk with every thumbnail rendering.

## 4. Show it; shape it with `viz-iterate`

**Frame it before they look**, a short line each: who it is for (persona and moment of use), their question, and the task behind it including what the drill is for. Say it again with every revised chart. Open the hub (`prototypes/index.html`, or give its absolute path) and let them react **in chat**; its Decisions view lists the open calls first.

**Then stop.** When the user wants any change (chart, idiom, colour, layout, or a wrong persona, question or definition upstream), name **`viz-iterate`** as the next step, [after `/clear`](../viz-domain/references/visualization-blocks.md#a-fresh-conversation-per-stage), with the change stated again. The one thing you fix here is a build or rendering fault you catch before showing.

## 5. Record the outcome

Once the prototype is settled, run the [upstream-fit check](../viz-domain/references/visualization-blocks.md#the-upstream-fit-check) against what you recorded, **show the user the four answers** and fill section 7. If one fails, or a correction changes an earlier block, say so and name `viz-iterate`. Keep the folder: `src/` plus `decisions.md` is the reusable record.

## 6. Link the prototypes across questions

When two or more questions will sit together (a dashboard, or "connect q1 and q2"), build `prototypes/link.html` as [Link the prototypes](references/several-questions.md#link-the-prototypes) says.

Done when the questions share a screenshot-checked `link.html` and section 8 of each records how the views coordinate.

---

End every run, except under `viz-auto`, with each prototype in one line and the one command to run next with the evidence for it: `viz-prototype` (another question, or the link step), `viz-integrate` or `viz-iterate`.
