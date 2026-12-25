---
name: viz-benchmark
description: Score a built visualization 0-100 at each level of Munzner's nested model and say which block to fix.
disable-model-invocation: true
---

**The outcome:** a score per nested-model level for one question's prototype, each traceable to an item someone can check, and the earliest block that needs work. What each level measures, and the studies behind these rules: [evidence.md](references/evidence.md).

**Three rules keep the numbers honest.**

- **Nobody rates.** Readers answer questions that have a right answer; judges say met or not met and point at the evidence. `score.py` does the arithmetic.
- **A persona supplies needs and conditions; accuracy comes from plain readers.** A model told to have low chart literacy still reads like an expert, so the persona decides *what* is asked and pursued, on which screen, with what input and patience. What persona users find is reported beside the scores.
- **The test is written from the docs and the raw data, before anyone looks at the design.**

Say once in the hand-back that simulated readers compare versions and find problems early, and do not show that real users succeed. It is a caveat, not a task for them.

## 1. Ground

Read the state as in [interview.md](../viz-domain/references/interview.md#interviewing-the-user). Settle which question, which page (the built `prototypes/<q>/index.html`, or a view of the app) and which personas use it (every one in the test unless the user names some; the primary always). It needs `docs/visualization/domain-situation.md` and `docs/visualization/task-abstraction.md`; if one is missing, name its skill and stop. Run `python <viz-auto skill folder>/scripts/preflight.py` for the interpreter and the screenshot command. Without playwright nobody can operate the page: everyone sees one screenshot of the default state, step 4 is skipped, and you say so.

If `prototypes/<q>/benchmark/test.json` exists, **reuse it unchanged** and go to step 3: only the same test makes two runs comparable. Rewrite it only when the docs it quotes have changed, and then move the old folder aside (`benchmark-<date>/`).

A rerun keeps as much as it can: the same test and blind answers, the same gestures (same ids, new coordinates; one whose control has gone stays in, since its loss is a finding) and the same page values where the page still shows them. If `score.py` marks an earlier run "other rules", the checks have changed since: probe its saved page again into its own folder and have it judged again, or the comparison shows the change in the rules.

**Ask what is good and what is bad before anything runs.** When `test.json` has no `budgets`, ask the user (in one go), offering the defaults:

- **speed**: page drawn (`draw_ms` 2000), hover and drag answered (`hover_ms` 100), click answered (`click_ms` 1000), one calculation (`compute_ms` 100);
- **memory** one open page may hold (`memory_mb` 100), on which device;
- **data growth** to test (`data_factor` 10: more years, more stations, finer steps; 1 leaves scaling out);
- **scope**: which questions, and whether to run readers and judges (about eight subagents a question) or only the machine checks of step 4.

Save the limits as `"budgets": {…}` in `test.json`; `probe.py`, `bench.mjs` and the report read them there, and later runs keep them. When the user asked you to run without them, keep the defaults and say in the hand-back that nobody chose them.

Done when the question, the page, new test or rerun, the limits and the scope are settled.

## 2. Write the test

On a new test, follow [writing-the-test.md](references/writing-the-test.md): a fresh test author and a blind reader, neither of whom sees the design. Without a subagent tool the test can't be run blind: say so, skip to step 4, and offer the needs check only, marked as your own judgement.

Done when `test.json` and `truth.py` exist, `truth.py` runs, and the user confirmed the test or handed it over.

## 3. Use the page

With readers and judges in scope, follow [judging.md](references/judging.md#use-the-page): fresh subagents operate the page from screenshots alone.

Done when every reader and user has an answer or `null` for every item, and every need has its verdicts.

## 4. Probe the live page and bench the model

A picture can't show a delay, a jump or a control nobody finds, so measure the page while it is used.

Save the page as `benchmark/pages/<n>.html` and take the viewport from the persona's device, in every scope.

**List the gestures** in `probes/<n>/gestures.json` ([format](references/formats.md#gesturesjson)): every idiom the question's `docs/visualization/encoding/q<n>.md` promises (now is the time to open it) and every one the page announces, usually 3 to 6. With more than one view or panel, that includes every link between them that `q<n>.md` or `docs/visualization/shared-encoding.md` promises (shared hover, selection, filter, zoom), started from two different views where both can start it. A still shows one state, so give combined states their own gesture: where a click keeps a selection, keep it and then point at something else; in a first run, also replay each dead end a persona user hit in a promised idiom. A promised gesture that does nothing is a finding, so list it too. Then run

`python <this skill folder>/scripts/probe.py <page> prototypes/<q>/benchmark/probes/<n>/gestures.json prototypes/<q>/benchmark/probes/<n> prototypes/<q>/benchmark/probes/<n>/10x.html`

The last argument is **the same page built on the grown data** (`data_factor`, 10 by default); without it nothing shows how drawing scales. Copy the project to a temporary folder, grow the data file the way it would really grow (more years, more stations; never duplicate keys the chart joins on), build, and copy the page to `probes/<n>/10x.html`. Keep that name, so runs compare. A page you can't rebuild gets none: say so.

For the start and for the state after each gesture it checks labels (overlap, cut off, size, contrast). For each gesture: does the page respond, how fast, do the controls stay put, can it be undone, is the target big enough and reachable by keyboard. When marks move: do the same items travel or jump, how long, does it stutter, does it respect reduced motion. **Look at the PNG before you trust a failure you can see** (overlap, cut-off, no response, jump); a wrong coordinate looks like a dead control. Fix the gesture file and rerun, never the result.

**Bench the model**, when the page is built on a model module (`src/model/`, or an app's `src/metrics/`). Write `benchmark/model.ts` ([format](references/formats.md#modelts)): the real rows and every exported function the page calls. A fresh subagent writes `benchmark/reference.ts`, the same results computed its own way: give it the data file, the two abstraction docs and each function's name, types and definition, never `src/model/`. Then, from the project folder:

`node <this skill folder>/scripts/bench.mjs <q>/benchmark/model.ts <q>/benchmark/probes/<n>/model.json`

Every function is compared on the real rows, shuffled, halved, one and none, then timed at 1x, at the grown size and at ten times that. Check each mismatch before you report it: where the docs allow both readings, the definition is at fault, so fix `reference.ts`, rerun and say so. Without a model module there is nothing to bench: the report says so, and `viz-prototype` is the next step.

**Have the rest judged** as [judging.md](references/judging.md#judge-the-rest) says.

Done when the probe ran, the model was benched or there is none, visible failures are confirmed by eye, and `benchmark/runs/<n>.json` is complete.

## 5. Score and report

Run `python <this skill folder>/scripts/score.py prototypes/<q>/benchmark`. It writes `report.md` with every run side by side, and refuses a run that lacks an answer. Never edit the numbers; if one looks wrong, the item is wrong.

- **For a rerun, "Since run n" comes first**: which faults are new and which are gone answers "did it get better?" better than any score.
- **The headline is the weakest row** that rests on at least three checks, not an average: an outer mistake makes the inner levels irrelevant, and an average would hide it.
- **Compare runs only beyond the noise.** The report prints it for the encoding score (one question's worth, or the spread between readers); in the other rows a single check more or less is no trend.
- **100 is not proof.** It means this test found nothing. **n/a** means too little evidence; never report it as a pass.
- **Times are this machine's.** A result close to its budget can flip between runs: rerun before you call it a change.
- **Leads** are measured but not scored, such as a faint line that may be a gridline. Decide each by eye.

Look at each lost point before you report it. A question two readers understood differently is a bad item: fix the item, rerun it for all readers, and say so.

## 6. Hand back

In this order, short: for a rerun, whether it got better and through what; the scores and the weakest one; what lost the points, each with the evidence (say when several lost points are one fault) and the block it belongs to; what the personas got out of the page and where they got stuck; what held up well; where persona and neutral judge disagreed; what the run could not test. If the persona is `assumed` in the domain doc, say that the domain score is only as good as that guess.

Then name the next step, [after `/clear`](../viz-domain/references/visualization-blocks.md#a-fresh-conversation-per-stage): **`viz-iterate`** with the failed items as its evidence, starting at the earliest block that lost points, and after it `viz-benchmark` again on the same test to see whether it helped. You never start it yourself and never change the prototype or the docs here: a benchmark that edits what it measures can't be trusted.
