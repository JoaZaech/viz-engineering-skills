---
name: viz-prototype
description: >-
  Prototype an interactive D3 visualization, one per domain question, from a dataset or the visualization docs. Use when the user wants to see and try a chart, or is unsure which chart or interaction fits. Not for a dashboard or app (viz-integrate), changing a prototype on feedback (viz-iterate), or running the whole workflow unattended (viz-auto).
---

**The outcome:** one finished-looking, interactive visualization **per domain question** (not a set of contenders) that combines the diagram(s), composition, idioms and colours block 3 decided, answers the question for its persona and agrees with the block docs. The code is disposable, but the picture must look finished and work when touched: a rough prototype gets rejected for its look, not for its design.

**You are attended by default:** a missing block is run with the user through its own skill, and you settle calls alone only for the scope they handed over in words ("just prototype it", "draft the missing blocks yourself") or under `viz-auto` ([the dial](../viz-domain/references/visualization-blocks.md#how-much-the-suite-pauses-one-dial-scoped-by-the-user)). Every call you make for the user is recorded as **assumed** in `decisions.md`. **The user calls each skill:** never start `viz-iterate` or `viz-integrate` yourself; say what to run next.

**The test, while you build and before you show:** does it answer the question, can this persona use it in their moment of use, does it solve their problem? If not, fix it; don't polish it. A block doc sets the frame (question, attribute types, task, encoding, idioms): follow it and record any deviation as a decision. No persona in the docs: infer one, marked **assumed**.

## 1. Run only the blocks that are missing

1. A [rebuild](../viz-domain/references/visualization-blocks.md#rebuilding) follows that section before anything else.
2. Read the state ([interview.md](../viz-domain/references/interview.md#interviewing-the-user), "Start by reading the state"): docs, prototype folders, open rows, changes not yet in a `decisions.md`. Say it in a few lines and ask "continue from here?".
3. Fix the project root ([Files on disk](../viz-domain/references/visualization-blocks.md#files-on-disk)) and run `python <viz-auto skill folder>/scripts/preflight.py` (`markdown` package, Node, browser, network, interpreter). A missing tool degrades one step and never stops the run; record which (no browser: screenshots skipped, marked **assumed** unchecked).
4. List the docs in `docs/visualization/`; answer from the files what they can and ask only what is the user's to decide. A doc that exists is used as it stands. Run a skill only for a doc that is missing or empty, in this order, since each block builds on the one before:

| Doc | Skill, if missing | Note |
|---|---|---|
| `domain-situation.md` | `viz-domain`, with the user | stakeholder, tasks, questions; inferred from data and request only if this block was handed over |
| `data-abstraction.md` | `viz-data-abstract` on the data file | |
| `task-abstraction.md` | `viz-task-abstract` | the prototype answers one primary task of its question |
| `encoding/q<n>.md`, `colors.md` | `viz-encoding` for this question only: encoding and idioms together, the user naming chart types and idioms before the file is written | its combination and attribute ranking hold; every colour comes from `colors.md` (only that file missing: `viz-encoding` step 7) |
| `shared-encoding.md` (two or more questions) | `viz-encoding` step 9, after every question in the run is encoded, never first | reading rules for shared attributes (axis, direction, unit, scale), never a chart, composition or idiom; a question added later is designed without it and aligned afterwards |

**The first gate.** After the domain and task blocks, before encoding, stop once: put the target user, the starting question and its primary task to the user as one short round with recommended answers ([interview.md](../viz-domain/references/interview.md)), and proceed on their reply. Skip it only under `viz-auto` or when the user said not to ask.

Blocks handed over to you run by [unattended.md](../viz-domain/references/unattended.md#viz-prototype). Never change what an existing doc says: if the prototype shows it is wrong, note it in `decisions.md` section 6 and leave the fix to `viz-iterate`. Additions a block skill asks for are fine (a derived attribute, marked open, in `data-abstraction.md`; missing colours in `colors.md`).

**Folders.** One per question that owns a primary task, `q<n>-<slug>` (`q1-months`). A primary task spanning two questions goes in the first one's folder; two primary tasks of one question that one visualization answers share a folder. Build the questions the user names (or "all"), else the one the docs mark as core. Ask only if you don't know which dataset to use.

**One question at a time:** its task, encoding, prototype, the user's reaction and sign-off before the next starts, because the first reaction often corrects what the others would have repeated. Only when the user asks for several (or "all") at once, read [Build several at once](references/several-questions.md#build-several-at-once).

**Fix what the questions share before building:** the page kit, copied to `prototypes/kit/`, coloured from `colors.md` and set up as [kit/README.md](kit/README.md) says (no question edits it afterwards); the shared reading rules and control options from the contract; the data file and its path. These are the project's house style; each question's chart, composition and idioms stay its own.

Done when every missing doc is in `docs/visualization/`, the shared choices are fixed and each chosen question has a folder to build.

## 2. Build the one combined prototype

**Read the blocks first** (you or a subagent, per question): `domain-situation.md`, `data-abstraction.md`, `task-abstraction.md`, this question's `encoding/q<n>.md`, `colors.md`, and `shared-encoding.md` if there is one. The design comes from these alone: build this `src/` from scratch, without the other questions' encoding files or folders. Then write the **read-back** at the top of `decisions.md` section 1. Everything you build serves it; what needs a sentence of explanation to connect to it is overcomplication, so cut it.

**Build the combination:** the diagram and marks `q<n>.md` chose, in the composition it names (one main chart carrying the task's answer, plus the supporting parts it names, each answering something the others cannot), coloured from `colors.md`, with its idioms working from the first render. No independent charts to pick between, no still image first: the user reacts to the combined thing working.

**A small project:** TypeScript in `prototypes/<folder>/src/`, built by Vite into `prototypes/<folder>/index.html`, in three layers:

- **Model** (`src/model/`): compute every figure in pure functions here, apart from the view, each pinned by a test against the real data.
- **Data seam** (`src/data.ts`): `loadRows()`, the one place the data file is read. The file lives once in `prototypes/data/` and is never pasted into a page or module. Real data, never fake numbers.
- **View** (`src/charts/`): one render module per chart, drawing into a panel of the [page kit](kit/README.md). The charts are plain D3 and a question writes no React. Shared parts, axes and interactions come from the kit; names, units and colours from `prototypes/shared.ts`; charts, layout and KPIs are the question's own.

D3 v7 from npm, plus the extra modules a chart's atlas entry names (`d3-sankey`, `d3-hexbin`, …). Draw SVG with D3 and no other charting library; Vite bundles everything, so no CDN tags.

Then apply every point of [build-craft.md](references/build-craft.md), down to its checks and the five-second test, and write `prototypes/<folder>/decisions.md` by [decisions-template.md](references/decisions-template.md). Fill sections 1–6 now.

Done when `index.html` renders the combination and responds to its idioms (the four states looked at), the five-second test gives every clause of the doc's answer sentence with its number, and sections 1–6 are filled: every row argued in its why cell, every **assumed** call listed in Open, and section 4 recording the combination with its four [upstream-fit](../viz-domain/references/visualization-blocks.md#the-upstream-fit-check) answers (domain, persona, task, data).

## 3. Assemble the pages and open

1. `npm run build` in `prototypes/`: each question's self-contained `index.html`, which opens from disk.
2. `python <this skill folder>/scripts/build.py prototypes` (`--title` sets the hub title), with an interpreter that has `markdown`: the one preflight names, else try `python3`, then another on the PATH such as Anaconda's, and only then `pip install markdown`.

`build.py` generates each `decisions.html`, `compare.html` and the hub `prototypes/index.html` from the `decisions.md` files; never hand-edit them. It warns about a missing or misnumbered section, a why that names no principle, and a `src/` that skips the kit, draws its own page furniture or has a quantitative scale and no axis: fix each in the question, not the kit. Rerun it after every change to a `decisions.md`.

Done when each prototype is built, `build.py` runs without error, and the hub and `compare.html` open from disk with every thumbnail rendering.

## 4. Show it; shape it with `viz-iterate`

**Frame it before they look**, a short line each: who it is for (persona and moment of use), their question, and the task behind it including what the drill is for. Say it again with every revised chart. Open the hub (`prototypes/index.html`, or give its absolute path) and let them react **in chat**; its Decisions view lists the open calls first.

**Then stop.** This skill builds the first elaborate prototype; reshaping it is `viz-iterate`'s job. When the user wants any change (chart, idiom, colour, layout, or a wrong persona, question or definition upstream), name **`viz-iterate`** as the next step. The one thing you fix here is a build or rendering fault you catch before showing (rebuild, rerun `build.py`).

## 5. Record the outcome

Once the prototype is settled (shaped with `viz-iterate` until the user is happy), run the [upstream-fit check](../viz-domain/references/visualization-blocks.md#the-upstream-fit-check) against what the builder recorded, **show the user the four answers** and fill section 7. If one fails, or a correction changes an earlier block (wrong task, wrong attribute type), say so and name `viz-iterate`; don't patch it here. Keep the folder: `src/` plus `decisions.md` is the reusable record.

## 6. Link the prototypes across questions

Run when two or more questions will sit together (a dashboard, or "connect q1 and q2"): build `prototypes/link.html` as [Link the prototypes](references/several-questions.md#link-the-prototypes) says.

Done when the questions share a screenshot-checked `link.html` and section 8 of each records how the views coordinate.

---

**You are here → what to do next.** End every run, except under `viz-auto`, with each prototype in one line and the one command to run next with the evidence for it: `viz-prototype` for another question or the link step, `viz-integrate` to turn the settled prototypes into the application and its shipping spec, or `viz-iterate` for rework.
