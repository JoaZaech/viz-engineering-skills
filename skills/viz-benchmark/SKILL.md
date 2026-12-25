---
name: viz-benchmark
description: Score a built visualization 0-100 at each level of Munzner's nested model and say which block to fix.
disable-model-invocation: true
---

**The outcome:** a score per nested-model level for one question's prototype, each traceable to an item someone can check, and the earliest block that needs work.

Each level can fail in its own way, so each gets its own test ([evidence.md](references/evidence.md) has Munzner's threats and validation methods, and the studies behind the rules below):

| Level | The threat | What is measured here | Kind |
|---|---|---|---|
| Domain situation | wrong problem | needs quoted from the persona's row that the page meets | judged |
| Data/task abstraction | showing them the wrong thing | test items whose answer the page shows at all | measured |
| Encoding/idiom | the way it is shown doesn't work | **read correctly**: of the shown items, how many readers get right | measured |
| | | **labels and layout**, **interaction**, **motion**: checks on the live page, in every state | measured, partly judged |
| Algorithm | the computation is wrong or too slow | **correct**: every model function against a second implementation, and printed values against the raw data | measured |
| | | **speed, memory, scaling**: draw time, memory held, memory piling up, and the same again on 10x and 100x the data | measured |

**Three rules keep the numbers honest.** They exist because a model asked to "be Maria and rate this chart" gives a flattering number that says nothing:

- **Nobody rates.** Readers answer questions that have a right answer; judges say met or not met and point at the evidence. `score.py` does the arithmetic.
- **A persona supplies needs and conditions, never reading ability.** Told to have low chart literacy, a model still reads as well as an expert. So the persona decides *what* is asked and pursued, on which screen, with what input and how much patience, and its known charts and terms are compared with the page's. Accuracy comes from plain readers; what persona users find is reported beside the scores.
- **The test is written before anyone looks at the design,** from the docs and the raw data only. A test written from the prototype asks what the prototype happens to answer.

Simulated readers find problems early and compare versions. They do not show that real users succeed: say so once in the hand-back, without turning it into a task for the user.

## 1. Ground

Read the state as in [interview.md](../viz-domain/references/interview.md#interviewing-the-user). Settle which question, which page (the built `prototypes/<q>/index.html`, or a view of the app) and which personas use it (every one in the test unless the user names some; the primary always). It needs `docs/visualization/domain-situation.md` and `docs/visualization/task-abstraction.md`; if one is missing, name its skill and stop, because there is nothing to score against. Run `python <viz-auto skill folder>/scripts/preflight.py` for the interpreter and the screenshot command. Without playwright nobody can operate the page: everyone sees one screenshot of the default state, step 4 is skipped, and you say so.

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

Launch one fresh subagent as the **test author**. Give it `docs/visualization/domain-situation.md`, `docs/visualization/data-abstraction.md`, `docs/visualization/task-abstraction.md`, the raw data file, the question number and [formats.md](references/formats.md). Tell it not to open `docs/visualization/encoding/`, `prototypes/` or `app/`, and to pass over any chart idea in the other docs: those describe the design under test. It writes into `prototypes/<q>/benchmark/`:

- **Personas**: one card per S row that has this question, primary first. Every field quotes the domain doc; a field the doc doesn't cover stays empty. Add one **contrast persona** when the docs mention someone else the result reaches (the article's readers, the manager who gets the export), marked `assumed`; more when the user wants them. They vary what they need, when and on which device; age or character changes nothing measurable. They are scored on their own rows and never move the headline.
- **Items**, 6 to 10, covering every abstract task of the question: what the persona must be able to read off, in the persona's words, from the task's "Testable as" and the real need. Ask each thing once: four questions about one trend measure one thing. Prefer answers that can't be guessed: a value for one odd month, a date, a set of names, not yes/no. The first item is the **glance** item: "what is the main message?", with the conclusion the real need calls for.
- **`truth.py`**, which computes every answer from the raw data with the definitions in the docs. Where the result contradicts a number in the docs, report it instead of picking one.
- **Needs**, 5 to 8 per persona, each a yes/no statement with the doc line it comes from. No line to quote means no need. Cover the four things a visualization is worth to someone: **insight** (they can reach the decision), **time** (it fits the moment of use), **essence** (the big picture is there), **confidence** (terms and charts they know, definitions and gaps visible where they would mislead).

Then launch the **blind reader**: a fresh subagent that gets only the questions, no page and no docs, and gives its best guess for every one. What it gets right is common knowledge (public data often is), so it says nothing about the chart. Send those items back to the author, who still hasn't seen the design, to replace with ones a guess can't hit; do this once or twice, until what the guess missed adds up to about 5 questions (a set half guessed counts half). What works: sets of odd months or names, the exception instead of the trend, a tighter tolerance if the persona's use needs it. Keep the task's central question even when it can be guessed; it just weighs less in `score.py`. Keep the last answers for the run file.

Don't open the page or `docs/visualization/encoding/` yourself until the test is frozen, or your advice to the author carries the design into the test.

Then check it yourself: every abstract task has an item, every item has a computed truth, every need quotes a line that is really in the doc. **Show the user the items and needs in a compact list and ask whether this is what the persona must be able to do**; the test defines what the score means, so it is theirs to correct. Skip the question when they asked you to run without them, and mark the test `assumed`.

Done when `test.json` and `truth.py` exist, `truth.py` runs, and the user confirmed the test or handed it over.

## 3. Use the page

Save the page as `benchmark/pages/<n>.html`. Take the viewport from the persona's device.

**Everyone here operates the page, as in computer use.** Give each subagent its own empty temporary folder with a copy of the page, so it has nothing but the page, and this command:

`python <viz-prototype skill folder>/scripts/shot.py <page> <out.png> --width <w> --height <h> --session <log.json> --do "click 500,300"`

`<w>` and `<h>` are the viewport. Each call goes on from where the last one stopped. The agent looks at the picture, picks one action from what it sees, acts and looks again; the actions are in the script's docstring. It points from the picture only, and never opens the HTML or runs code on the data.

Launch these fresh subagents together, and have each return JSON in the run file's format, so nothing is retyped:

- **3 readers.** Each gets the page, the command and the item questions, without truths, docs or persona role-play. Its first message holds only two things to answer from the untouched page: the glance item, and "what can you do on this page, and where?" (for `found`). Send the other questions in a second message to the same reader. About 15 actions per viewport and no enlarged crops, since a person gives up too. An answer they can't read is `null`; guessing hides a failure. They return each answer, how many actions it took and where they saw it.
- **1 user per persona**: the page, the command and that persona's card, told to be this person. Three messages to the same agent, each sent after the one before is answered:
  1. The card alone: get what you came for. It works the page until it has something it would act on, or gives up, and returns that conclusion and every dead end as one sentence: what it did, what it expected, what happened. Looking for one item across panels or views after picking it in one counts.
  2. The item questions, answered by using the page further.
  3. The persona's needs: met / not met / can't tell, with what on the page shows it and after which action.

  The card sets the conditions: a glance or a couple of minutes is about 10 actions, a working session about 30, and a touch device has no hover.
- **1 neutral judge**: the page, the command, all needs and no card, with a reader's budget of actions. It tries the page before its verdicts. A need counts only when it and the persona's user agree, because simulated users lean towards praise.

Without a subagent tool the test can't be run blind: you have seen the docs and the design. Say so and offer the needs check only, marked as your own judgement.

Then do two things yourself:

- For every item most readers missed, find out whether the page shows the answer **in any state**, and where. Not anywhere: the wrong thing is shown (abstraction). There but missed: the way it is shown fails (encoding or idiom).
- Pick 6 to 10 values the page claims and recompute each from the raw data in `truth.py`: printed numbers, and what a line or bar shows under its label. Take at least half of them **after** a filter, zoom or toggle, where a label can stop being true. Note page errors.

Done when every reader and user has an answer or `null` for every item, and every need has its verdicts.

## 4. Probe the live page and bench the model

A picture can't show a delay, a jump or a control nobody finds, so measure the page while it is used.

**List the gestures** in `probes/<n>/gestures.json` ([format](references/formats.md#gesturesjson)): every idiom the question's `docs/visualization/encoding/q<n>.md` promises (now is the time to open it) and every one the page announces, usually 3 to 6. With more than one view or panel, that includes every link between them that `q<n>.md` or `docs/visualization/shared-encoding.md` promises (shared hover, selection, filter, zoom), started from two different views where both can start it. A still shows one state, so give combined states their own gesture: where a click keeps a selection, keep it and then point at something else; in a first run, also replay each dead end a persona user hit in a promised idiom. A promised gesture that does nothing is a finding, so list it too. Then run

`python <this skill folder>/scripts/probe.py <page> prototypes/<q>/benchmark/probes/<n>/gestures.json prototypes/<q>/benchmark/probes/<n> prototypes/<q>/benchmark/probes/<n>/10x.html`

The last argument is **the same page built on the grown data** (`data_factor`, 10 by default); without it nothing shows how drawing scales. Copy the project to a temporary folder, grow the data file the way it would really grow (more years, more stations; never duplicate keys the chart joins on), build, and copy the page to `probes/<n>/10x.html`. Keep that name, so runs compare. A page you can't rebuild gets none: say so.

For the start and for the state after each gesture it checks labels (overlap, cut off, size, contrast). For each gesture: does the page respond, how fast, do the controls stay put, can it be undone, is the target big enough and reachable by keyboard. When marks move: do the same items travel or jump, how long, does it stutter, does it respect reduced motion. **Look at the PNG before you trust a failure you can see** (overlap, cut-off, no response, jump); a wrong coordinate looks like a dead control. Fix the gesture file and rerun, never the result.

**Bench the model**, when the page is built on a model module (`src/model/`, or an app's `src/metrics/`). Write `benchmark/model.ts` ([format](references/formats.md#modelts)): the real rows and every exported function the page calls. A fresh subagent writes `benchmark/reference.ts`, the same results computed its own way: give it the data file, the two abstraction docs and each function's name, types and definition, never `src/model/`. Then, from the project folder:

`node <this skill folder>/scripts/bench.mjs <q>/benchmark/model.ts <q>/benchmark/probes/<n>/model.json`

Every function is compared on the real rows, shuffled, halved, one and none, then timed at 1x, at the grown size and at ten times that. Look at each mismatch before you report it: where the docs allow both readings, the definition is at fault, so fix `reference.ts`, rerun and say so. Without a model module there is nothing to bench: the report says so, and `viz-prototype` is the next step.

**Have the rest judged.** Two fresh judges, neutral and craft, answer met / not met with evidence from the PNGs, once per place it applies to. They also get step 3's command, for what a still picture can't settle:

| Part | Statement | Look at |
|---|---|---|
| Layout | Every mark can be identified without going back and forth to a legend | `start.png` |
| Layout | The marks that answer the question stand out most | `start.png` |
| Layout | Hover text and readouts don't cover the marks being compared | each hover's PNG |
| Layout | Views read against each other use the same colour, position and size for the same thing, and a scale that differs says so | `start.png`, when the page has several views or panels |
| Interaction | The page shows what is now selected or filtered; for a zoom or pan, the changed axis is enough | each gesture's PNG |
| Interaction | What is picked, filtered or zoomed in one view shows in every other view of the same items, or it is plain why not (an overview keeps its full range) | each gesture's PNG, when the page has several views or panels |
| Motion | In every frame the marks agree with the axis they are read against | each film with in-between frames |
| Motion | Every item can be followed; none is covered on the way | the same, if `keeps_items` |
| Motion | What moves is the same item, and it moves because its data or order changed | each film with in-between frames |

A two-frame film is a jump: the probe has already scored it, so there is nothing to judge.

Write their verdicts into `craft`, and into `found` which gestures each reader had named before trying anything.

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

Then name the next step: **`viz-iterate`** with the failed items as its evidence, starting at the earliest block that lost points, and after it `viz-benchmark` again on the same test to see whether it helped. You never start it yourself and never change the prototype or the docs here: a benchmark that edits what it measures can't be trusted.
