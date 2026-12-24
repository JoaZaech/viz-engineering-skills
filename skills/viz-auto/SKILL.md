---
name: viz-auto
description: >-
  Run the whole viz suite unattended, from a dataset to a running application, marking every judgement call assumed for review afterwards. Use when the user wants the full visualization workflow done for them (full auto, end to end, "just build it, don't ask me") or hands over data and wants a finished dashboard or app back. Not for stepping through one block or steering the design yourself: run the block skills one at a time for that, or viz-iterate to rework a result.
---

**The outcome:** starting from a dataset and whatever the user said, a connected, placed application in `app/<name>/` that answers the domain questions — opening from disk against the real data, with its shipping spec written for the user's own build — and the full record behind it: block docs in `docs/visualization/`, a prototype folder per question with its benchmark report, every judgement call marked **assumed**, so the user's first act is to review a finished thing, not to answer a question.

**The suite works both ways.** Every skill it runs is also a skill the user can run alone, one block at a time, answering its questions and steering. This conductor only supplies the answers a user would give, as **assumed** rows, and carries on. So the block docs the user already has stand. Asked to build what is already built, this is a [rebuild](../viz-domain/references/visualization-blocks.md#rebuilding): delete the old build unread. Only a request to continue an unfinished run uses what is in `prototypes/` and `app/` and runs what is missing, from the first block with no doc. The mode's contract — your recommended answer becomes an **O row** in its own doc, the doc gets draft status, and the doubtful rows go to the user in chat at the end — is "If the user can't answer now" in [interview.md](../viz-domain/references/interview.md); it replaces every ask, confirm and wait step in every skill you run.

**You are the conductor, and you stay thin.** Run each stage as a **fresh subagent** (the Agent tool) that reads only the files on disk. The docs are the entire hand-off between stages, so nothing a stage knew can be lost between them, and a doc that a fresh reader can't act on is a defect to fix, not a gap to cover with chat context. Brief each subagent like a peer, in this order: the goal and the stage's skill (`SKILL.md` path, to follow in full, in autonomous mode); the project root; the docs and data to read; exactly which paths it may write (never another stage's files); and what to send back: the files written, the number of **assumed** rows, and anything it could not do. Then check the stage's own "Done when" yourself (open the files, look at the screenshots) before starting the next; never accept "done" on the subagent's word. Stages that don't depend on each other run in parallel (one prototype subagent per question). Without an Agent tool, or when launching one fails, run the stage yourself inline with the same steps and brief; say so in the hand-back.

**Preflight, once, before stage 1.** Work from the **project root** ([Files on disk](../viz-domain/references/visualization-blocks.md#files-on-disk): the cwd if it already holds `docs/visualization/` or `prototypes/`, otherwise the dataset's folder; `cd` there and say which it is). Run `python <this skill folder>/scripts/preflight.py`: it reports the interpreter that has the `markdown` package, Node and npm, the network, and a headless browser, and prints `READY` or `DEGRADED: …`. A missing tool never stops the run: it degrades one step, you pass the exact interpreter and screenshot command to every subagent, and each skipped check (no browser: screenshots, so designs unchecked; no Node or network: no app build) becomes an **assumed** row and a line in the hand-back. The one question you may ask the user is which dataset, when the working directory doesn't settle it.

## 1. Run the blocks

One fresh subagent per block, in order, each following its skill with the mode above: `viz-domain` → `viz-data-abstract` → `viz-task-abstract` → `viz-encoding`. Block 3 runs as several subagents, so each question is designed with no other question's design in its context: one fresh subagent per question that owns a primary task, all at once, runs `viz-encoding` steps 1–6 and 8 for that question only — deciding the visual encoding and the interaction idioms together, and writing only its `docs/visualization/encoding/q<n>.md`, never opening another question's file or a shared encoding contract; then the **answer test**: one fresh subagent per question, who did not design it, runs the test at the start of `viz-encoding` step 6 on that one file, in both directions: every part of the question has its figure and its evidence, and nothing else is on the page. A gap goes back to the designer with the clause named; a file over the budget goes back too. Only when every question has its file, one subagent runs steps 7 and 9 over all of them: `docs/visualization/colors.md`, then for two or more questions `docs/visualization/shared-encoding.md`, aligning how shared attributes read and changing no chart, composition or idiom. No other subagent sees more than one design. Each subagent writes its doc, marks every call **assumed**, runs its own upstream-fit check.

Between blocks, read the doc just written and check it is usable by the next: the persona is a specific person, the questions have real needs, every primary task names an action and a target. The abstraction gate of `viz-prototype` does **not** fire for you; the inferred persona and primary tasks are **assumed** rows for later review.

**Freeze the benchmark test** after `viz-task-abstract` and before `viz-encoding`, while no design exists: run [viz-benchmark](../viz-benchmark/SKILL.md) step 2 for each question that owns a primary task, launching its subagents yourself, into `prototypes/q<n>-<slug>/benchmark/`. The slug you pick here names the prototype folder. The test is **assumed**.

Done when `docs/visualization/` holds the block docs — including one `encoding/q<n>.md` per question that owns a primary task — (plus `shared-encoding.md` for two or more questions and `colors.md`), each with its Upstream-fit section filled, and each of those questions has its frozen `benchmark/test.json`.

## 2. Prototype every primary question

First set up what the questions share yourself: the Vite project and the page kit in `prototypes/kit/` ([kit/README.md](../viz-prototype/kit/README.md)), with the colours from `docs/visualization/colors.md`, and `prototypes/shared.ts` with the variables, control options and common ranges of the contract. Then run `viz-prototype` step 2: one fresh subagent per primary question's folder (`prototypes/q<n>-<slug>/`), all at once, each reading the block docs first and building **one** combined, interactive prototype from the combination in the docs — diagram + composition + idioms + colours (the persona-literacy gate applies). Its brief also names [viz-algorithm](../viz-algorithm/SKILL.md): follow steps 1–5 for the question's tested model before drawing the view. `benchmark/` stays closed to it, so the design is not built to the test. The prototype and `decisions.md` are theirs; `docs/visualization/`, `prototypes/kit/`, `prototypes/shared.ts` and the hub are not. When they finish, run `build.py` once (with the interpreter preflight named), screenshot each prototype in the four states of [build-craft.md](../viz-prototype/references/build-craft.md) ("Check before you show it"), and look at the default states **side by side**: the same variable has the same name, unit, colour and kind of axis on each, and each layout follows its own question. Run the cold glance on each. Send a subagent back with the specific fault for any that fail: a missing clause is filled, an overloaded page is cut.

Done when every primary question has a folder whose prototype you have seen in screenshots, each passed the cold glance, each model's tests pass when you run them, and `build.py` ran without a warning.

## 3. Sign off in the user's place

`viz-prototype`'s sign-off waits for the user's reaction. Do it yourself, per question: run `viz-prototype`'s upstream-fit check on the one prototype, then record section 7 (Outcome) marked **assumed** with the fit answers, and list it in section 6 (Open). Every `feedback*.md` stays the user's: it records what a person said.

Done when every primary question's prototype has section 7 (Outcome) filled, marked **assumed** and listed in Open.

## 4. Link across questions (optional)

The idioms are already decided (stage 1) and already built into each prototype (stage 2), so this stage is only the optional link across questions. For two or more questions, one fresh subagent runs `viz-prototype`'s link step to build `prototypes/link.html` coordinating them; skip the stage entirely for a single question. Your screenshot check of the linked behaviour stands in for the user's reaction, recorded as **assumed**. Run `build.py` again.

Done when, for two or more questions, a screenshot-checked `prototypes/link.html` coordinates them (nothing to do for a single question).

## 5. Integrate

One fresh subagent runs `viz-integrate` steps 1–5 on the prototypes, **unattended**: its step 6 (the walk-through with the user) is replaced by the hand-back below, and only its upstream-fit check runs. Its app interview is answered from the repo: an existing app's stack if there is one, otherwise the greenfield React + D3 app in `app/<name>/` on [app-stack.md](../viz-integrate/references/app-stack.md). It always builds the app, even when its own build-vs-buy would lean to buying, and records that as an **assumed** note. Live data, the wired action and deploying stay with the user's build, as decisions under the spec; the single-file build opens from disk against the real data so the user can walk the flow.

You then check it yourself: `npm run build` clean, `dist/index.html` opened from disk in the headless browser, every view and one selection carried between views screenshotted and looked at, and the numbers on screen compared with the prototype data.

Done when `npm run build` is clean, `app/<name>/dist/index.html` opens from disk with every view and one carried selection checked, and `docs/visualization/application.md` has every section filled, with the shipping spec and its **assumed** calls in Open.

## 6. Benchmark

Run `viz-benchmark` steps 1 and 3–5 on each question's prototype yourself, one question at a time: it launches its own readers and judges. The scores and lost points go into the hand-back; fixing them is the user's `viz-iterate`.

Done when every primary question has a `benchmark/report.md` written by `score.py`.

## 7. Hand back

Open the prototype hub and the app (`open <path>` on macOS, `xdg-open` on Linux), then tell the user, in this order:
1. what to open: `app/<name>/dist/index.html` and `prototypes/index.html`, by absolute path;
2. per question, the prototype in one line, its weakest benchmark score and what lost the points;
3. the **assumed** calls most likely to be wrong — the rows that, if answered differently, change a block (persona, a derived attribute's definition, the primary tasks, the prototype's combination) — as numbered questions worded so "yes" accepts the guess, all still open as O, P and A rows in their own docs;
4. what was left for them: live data, the wired action and deploying, from the shipping spec, and anything the preflight degraded (a check or build that could not run);
5. the next move: react to the prototypes in chat, answer the numbered questions, and run `viz-iterate`, which records the answers and re-runs from the earliest block an answer changes.

Say plainly what you did not check and what failed on the way.
