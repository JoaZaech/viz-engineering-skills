---
name: viz-auto
description: >-
  Autonomous end-to-end run of the whole viz suite: from a dataset and a request to a running application without asking the user anything — every design block, the three prototype rounds and the integration, each judgement call marked assumed for review afterwards. Use when the user wants the full visualization workflow run for them (full auto, end to end, "just build it, don't ask me"), or hands over data and wants a finished dashboard or app back rather than options to choose from.
---

**The outcome:** starting from a dataset and whatever the user said, a connected, placed application in `app/<name>/` that answers the domain questions — opening from disk against the real data, with its shipping spec written for the user's own build — and the full record behind it: block docs in `docs/`, a prototype folder per question, every judgement call marked **assumed**, so the user's first act is to review a finished thing, not to answer a question.

You are the **conductor**: you run the suite's skills in order, each in **autonomous** mode, and decide in the user's place wherever a skill waits for them. The work itself is in the skills; a stage here is done when the skill it names reaches its own final "Done when", so open that skill's `SKILL.md` and follow it in full rather than working from this summary. The mode's contract — your recommended answer becomes an **O row**, the questions go to `docs/questions-for-user.md`, the doc gets draft status — is "If the user can't answer now" in [interview.md](../viz-domain/references/interview.md); it replaces every ask, confirm and wait step in every skill you run.

**What already exists stands.** A block doc, a prototype folder, a rating in `feedback.md` or an outcome the user chose is the user's word: use it as it is and run only what is missing. Scan `docs/`, `prototypes/` and `app/` to see which blocks already have their output and resume from the first one that doesn't.

The one question you may ask: which dataset, when the working directory doesn't settle it.

## 1. Prototype every primary question

Run `viz-prototype` round 1 (its steps 1–4). Its step 1 runs the missing blocks and writes their docs; its abstraction gate does **not** fire for you — you are the never-pause end of the dial, so the inferred persona and primary tasks become **assumed** rows for later review, not a question. Build a prototype folder for the question behind **each primary task** in `docs/task-abstraction.md`, since the application needs all of them.

Done when `docs/` holds all four block docs (plus `docs/shared-encoding.md` when there are two or more questions), every primary question has a folder whose designs you have checked in screenshots, and `build.py` has run clean.

## 2. Choose in the user's place

`viz-prototype` steps 5–6 wait for the user's ratings. Take the choice yourself: per question, the design that `viz-integrate` step 1 would select (its rule 3: the design whose "Best for" matches the question's main task most directly, ties broken by the persona's moment of use). Write it into section 8 of that question's `decisions.md` marked **assumed**, with the runner-up and why each other design lost, and list it in section 6 (Open). Section 7 (Feedback) and `feedback.md` stay the user's: they record what a person said, so leave them as they are.

Done when every primary question has one chosen design in section 8, marked **assumed** and listed in Open.

## 3. Make it interactive, then link it

Run `viz-prototype` round 2 (step 7) for every chosen design; it runs `viz-encoding`'s idiom phase and skips a question whose task needs no idiom. With two or more questions, run round 3 (step 8). Where a round ends on the user's reaction, your screenshot check of the behaviour stands in for it, recorded in sections 9–10 as **assumed**.

Done when `docs/idioms.md` covers every primary task, each task that needs an idiom has a checked `interactive.html`, and two or more questions share a checked `prototypes/link.html`.

## 4. Integrate

Run `viz-integrate` steps 1–6 on the chosen designs. Its app interview is answered from the repo: an existing app's stack if there is one, otherwise a greenfield React + D3 app in `app/<name>/` on the stack in [app-stack.md](../viz-integrate/references/app-stack.md).

**Build the views, spec the ship.** `viz-integrate` builds the chosen designs into linked views on the persona's surfaces as a real app, and writes the shipping spec (data seam, metrics, states, the action, where it deploys and the success metric) into `app/<name>/decisions.md`. Live data, the wired action and deploying stay with the user's build. The app's single-file build opens from disk against the real data so the user can walk the flow; everything the build must still do is a decision under the spec, and the riskiest calls are **assumed** in Open.

Done when `npm run build` is clean and `app/<name>/dist/index.html` opens from disk (checked in a headless browser, every view and one drill-down), and `app/<name>/decisions.md` has every section filled, with the shipping spec and its **assumed** calls in Open.

## 5. Hand back

Open the prototype hub and the app, then tell the user, in this order:
1. what to open: `app/<name>/dist/index.html` and `prototypes/index.html`, by absolute path;
2. per question, the chosen design in one line;
3. the **assumed** calls most likely to be wrong — the O rows that, if answered differently, change a block (persona, a derived attribute's definition, the primary tasks, the chosen design) — and that all of them are in `docs/questions-for-user.md`;
4. what was left for them: live data, the wired action and deploying, from the shipping spec (step 4);
5. the next move: rate the designs with the feedback pill and run `viz-iterate`, which re-runs from the earliest block an answer changes.
