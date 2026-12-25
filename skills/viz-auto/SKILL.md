---
name: viz-auto
description: Turn a dataset into a finished dashboard or app without asking anything.
disable-model-invocation: true
---

**Outcome:** from a dataset and whatever the user said, an application in `app/<name>/` that answers the domain questions owning a primary task, opening from disk on the real data, with a shipping spec, plus its record: block docs, and a prototype folder and benchmark report per such question.

**Unattended mode.** Every judgement call is recorded **assumed**, in the row type "If the user can't answer now" in [interview.md](../viz-domain/references/interview.md) names for that file; that section replaces every ask, confirm and wait step in every skill you run. Existing block docs stand. Asked to build what is already built, this is a [rebuild](../viz-domain/references/visualization-blocks.md#rebuilding): move the old build to `.previous/<YYYY-MM-DD-HHMM>/` without asking or opening it, and report that folder. Only a request to continue an unfinished run uses `prototypes/` and `app/`, running what is missing from the first block with no doc.

**You are the conductor, and you stay thin.** Each stage is a **fresh subagent** that reads only the files on disk. Brief it with the goal, the stage's `SKILL.md` path (follow in full, unattended), the project root, the docs and data to read, exactly which paths it may write, and what to send back (files written, **assumed** count, what it could not do). The docs are the whole hand-off: a doc the next stage can't act on is fixed in the doc, not patched in the brief. Check each stage's "Done when" yourself (open the files, look at the screenshots) before the next. Independent stages run in parallel. Without an Agent tool, or when a launch fails, run the stage inline and say so in the hand-back.

**Preflight, once.** `cd` to the **project root** ([Files on disk](../viz-domain/references/visualization-blocks.md#files-on-disk)) and say which it is. Run `python <this skill folder>/scripts/preflight.py`: it prints the interpreter with `markdown`, Node, network and headless browser, then `READY` or `DEGRADED: …`. A missing tool never stops the run: pass the exact interpreter and screenshot command to every subagent, and each skipped check (no browser: designs unchecked; no Node or network: no app build) becomes an **assumed** row and a hand-back line. The one question you may ask is which dataset, when the working directory doesn't settle it.

## 1. Run the blocks

One subagent per block, in order: `viz-domain` → `viz-data-abstract` → `viz-task-abstract` → `viz-encoding`. Between blocks, check the next can use the doc: a specific persona, questions with real needs, every primary task naming action and target. `viz-prototype`'s first gate does not fire for you.

After `viz-task-abstract`, while no design exists, **freeze the benchmark test**: run [viz-benchmark](../viz-benchmark/SKILL.md) step 2 for each question that owns a primary task, launching its subagents yourself, into `prototypes/q<n>-<slug>/benchmark/` (this slug names the prototype folder).

Block 3 designs each question with no other question's design in its context:
1. One subagent per question that owns a primary task, all at once, runs `viz-encoding` steps 1–6 and 8 for it alone, writing only `docs/visualization/encoding/q<n>.md`, opening no other question's file or shared contract.
2. **Answer test:** a fresh subagent per question, not its designer, runs the test at the start of `viz-encoding` step 6 on that file, both ways: every part of the question has its figure and evidence, and nothing else is on the page. A gap, or a file over the budget, goes back to the designer with the clause named.
3. Then one subagent, the only one that sees several designs, runs steps 7 and 9 over all: `colors.md`, and for two or more questions `shared-encoding.md`, which changes no chart, composition or idiom.

Done when the block docs, one `encoding/q<n>.md` per such question, `colors.md` and (two or more) `shared-encoding.md` exist with Upstream-fit filled, and each such question has its `benchmark/test.json`.

## 2. Prototype every primary question

Set up what they share yourself: the Vite project and page kit in `prototypes/kit/` ([kit/README.md](../viz-prototype/kit/README.md)), and `prototypes/shared.ts` with the contract's variables, control options and common ranges. Then `viz-prototype` step 2, one subagent per `prototypes/q<n>-<slug>/`, all at once. Each writes its own folder only, and `benchmark/` stays closed to it.

Then `npm run build` in `prototypes/` (Vite), then `python <viz-prototype skill folder>/scripts/build.py prototypes` once. Screenshot each prototype in the four states of [build-craft.md](../viz-prototype/references/build-craft.md) ("Check before you show it") and compare the default states **side by side**: a shared variable has the same name, unit, colour and kind of axis, and each layout follows its own question. Run the five-second test on each; send a subagent back with the specific fault (a missing clause filled, an overloaded page cut).

Done when every prototype passed the five-second test in screenshots you saw, its model tests pass when you run them, and both builds ran without a warning.

## 3. Sign off in the user's place

Per question, run `viz-prototype`'s upstream-fit check, record section 7 (Outcome) marked **assumed** with its answers, and list it in section 6 (Open). Every `feedback*.md` stays the user's. Done when every primary question's prototype has both.

## 4. Link across questions

Two or more questions only: one subagent runs `viz-prototype` step 6 (`prototypes/link.html`), then rebuild as in stage 2. Done when your screenshots show it coordinating them, recorded **assumed**.

## 5. Integrate

One subagent runs `viz-integrate` unattended, steps 1–5 and step 6's upstream-fit check.

Then check it yourself: `npm run build` clean, `dist/index.html` opened from disk, every view and one selection carried between views screenshotted and looked at, numbers compared with the prototype data. Done when that passes and `application.md` has every section filled, shipping spec and **assumed** calls in Open.

## 6. Benchmark

Run `viz-benchmark` steps 1 and 3–5 on each prototype yourself, one at a time. Fixing what it finds is `viz-iterate`'s. Done when every primary question has a `benchmark/report.md` written by `score.py`.

## 7. Hand back

Open the hub and the app (`open` on macOS, `xdg-open` on Linux), then tell the user, in order:
1. absolute paths of `app/<name>/dist/index.html` and `prototypes/index.html`, and of the `.previous/` folder if a build was moved;
2. per question, the prototype in one line, its weakest benchmark score and what lost the points; then each domain question the app does not answer (it owns no primary task);
3. closing questions by [interview.md](../viz-domain/references/interview.md): at most three, the **assumed** calls most likely wrong that would change a block (persona, a definition, primary tasks, a combination), worded so "yes" accepts. When the user said not to ask, none: the number of assumptions and the one most consequential guess;
4. what is left for them: live data, the wired action, deploying, and what preflight degraded;
5. next: react to the prototypes, then run `viz-iterate`.

Say plainly what you did not check and what failed.
