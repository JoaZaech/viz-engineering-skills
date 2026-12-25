---
name: viz-iterate
description: "Change or fix an existing chart, dashboard or app built from data. Always load before editing one, however small or clear the change: order, labels, colours, chart type, wrong totals, 'she can't read it'. It keeps the design docs true and the old version recoverable. Not for a first version (viz-prototype, viz-auto)."
---

You are called by the user, never by another skill, and you run attended.

0. **Read the state** ([interview.md](../viz-domain/references/interview.md), "Start by reading the state") and say it in a few lines: docs and prototypes, requested changes not yet recorded, open assumed rows. Then go on: a clear, cheap request is done at once. Ask "continue from here?" and wait only when the state is unclear or the change is expensive (step 2), whatever interview.md says for other skills. Done when the state is said and any question asked is answered.
1. **Gather** what exists:
   - `docs/visualization/`: the block docs, the question's `encoding/q<n>.md`, `colors.md`, `shared-encoding.md`, and `application.md` with `app/<name>/dist/index.html` if there is an app;
   - `prototypes/<name>/`: `index.html` (screenshot with `<viz-prototype skill folder>/scripts/shot.py` if code doesn't tell), `decisions.md`, `prototypes/link.html`, and `benchmark/report.md`, whose lost points are evidence already placed at a level but from simulated readers, so the user's words win;
   - open rows (O in block docs, P in `decisions.md` section 6, A in the app's): an answer given in chat is a **user** decision, so move it to a D row (or set its source to **user**) before anything else; the rest stay assumed. Done when every open row and every requested change not yet recorded is listed, and every answer given in chat is a user row.

   A request in chat or second-hand (what an audience said) is the evidence; where it settles a call, record it as a **user** decision in the doc.
2. **Infer** before asking, reading the prototype against the question:
   - Take the exact change asked for, name the mark or feature, and look up its value in the model before guessing a fix.
   - **Assumed** rows the complaint points at are likely root causes; confirmed **user** rows are fixed.
   - Keep what `decisions.md` section 4 records; don't reintroduce what section 7 says was tried and dropped. An outcome marked **assumed** yields to the user's reaction, placed like any problem.
   - When the user likes something the target users report as noise, the target users win; keep what doesn't conflict and mark that **assumed**.

   List each change (evidence → block → change) and act in two tiers:
   - **Cheap and reversible** (encoding, idiom, colour, labelling, rendering): do it, update the doc that records the decision in the same pass (a pure rendering bug has none), and report it in one line with its evidence. No approval, also when you run `viz-encoding`: its wait for the user does not apply.
   - **Expensive or confirmed** (persona, question, definition, primary task, or a **user** row): **stop and ask first**: diagnosis, the assumption you think wrong, and your recommended answer, worded so "yes" accepts.

   Ask only what the evidence leaves open (or for the complaint, if there is no prototype yet). If the user can't answer now, go ahead as **assumed**. Closing questions follow interview.md: at most three, none if the user said not to ask.

   Done when every change has its evidence, block and tier, and no expensive one is started without a yes.
3. **Place** each problem in the earliest block it touches ([visualization-blocks.md](../viz-domain/references/visualization-blocks.md)):
   - wrong audience or question, missing context → `viz-domain`
   - attribute wrong, missing or to derive (period, unit, definition) → `viz-data-abstract`
   - doesn't support what users need to do, even if the chart looks like the problem → `viz-task-abstract`
   - wrong chart, mark or channel; hard to read, too busy → `viz-encoding`; colour → its step 7 (`colors.md`, then rebuild every view)
   - missing or wrong idiom (filter, drill-down, zoom, focus+context), small multiples vs. overlay → `viz-encoding` step 5; coordination across questions also `shared-encoding.md` and `link.html`
   - a label or message that doesn't match the data → check it against the data
   - **wrong numbers** → fix them in the prototype's `src/model/`, with a test against the real data; carry the fix into `app/<name>/src/metrics/` if there is an app
   - an idiom that feels wrong once built, or the prototype isn't right → `viz-prototype`, revising the one prototype, keeping what worked
   - app reads as unrelated tabs, frame confusing or idle → `viz-integrate` step 3; placement, KPIs, states or shipping spec → `viz-integrate`
   - rendering bug → fix the code

   Done when every problem has one block, the earliest it touches.
4. **Run** that skill, updating its doc in place so it states only what is true now and keeps its template's sections; each changed or new choice, requested ones too, gets its reason argued again, and the evidence goes in `decisions.md` section 7. Outside a git repo (`git rev-parse --is-inside-work-tree`), first copy the docs to `.previous/<YYYY-MM-DD-HHMM>/` at the project root. Prototype decisions carry into the block docs: **user** ones as confirmed, **assumed** ones only if the evidence supports them, else flagged open. Done when each changed doc states only what is true now and the evidence is in `decisions.md` section 7.
5. **Re-run** every block after the one you changed, keeping what still holds. Done when every later doc that exists is listed as updated, or unchanged with a reason (a rendering bug: none to list).
6. **Revise the prototype** yourself (one-subagent-per-question is for new builds), and `prototypes/link.html` when coordination is wrong; update `decisions.md` in the same pass (sections 4, 6, 7, 8; the user's answers as **user**), then `npm run build` in `prototypes/` and `viz-prototype`'s `scripts/build.py prototypes`. Done when both run clean and a screenshot you looked at shows each change on the list.
7. **Show** as in [viz-prototype step 4](../viz-prototype/SKILL.md#4-show-it-shape-it-with-viz-iterate) (persona, question, task first), then what changed in each doc, why, and the new viz. Name the one command to run next: `viz-benchmark` on the same test when a benchmark drove the change, a reaction to the revised design (or `viz-prototype` for another question), or `viz-integrate` once the user is happy. You never start it or decide the loop is over.

Done only when every decision you changed in code is reflected in its doc.
