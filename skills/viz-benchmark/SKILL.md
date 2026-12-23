---
name: viz-benchmark
description: >-
  Benchmark a built visualization against its own domain situation, persona and task abstraction, and give numbers: one 0-100 score per level of Munzner's nested model, plus what lost the points and which block to fix. Builds a test from the docs (questions with answers computed from the raw data, needs quoted from the persona), has fresh readers answer it by operating the page, has personas check their needs, and probes the live page for label placement, interaction (response, undo, discoverability) and motion (transitions filmed and timed). Use when the user asks how good a chart or prototype is, how well it fits the persona, question or task, wants it scored, evaluated, validated or tested, wants its labels, interactions or animations checked, wants two versions compared, or wants to know whether a viz-iterate change helped. Not for changing the design (viz-iterate).
---

**The outcome:** a score per nested-model level for one question's prototype, each traceable to an item someone can check, and the earliest block that needs work.

Each level can fail in its own way, so each gets its own test ([evidence.md](references/evidence.md) has Munzner's threats and validation methods, and the studies behind the rules below):

| Level | The threat | What is measured here | Kind |
|---|---|---|---|
| Domain situation | wrong problem | needs quoted from the persona's row that the page meets | judged |
| Data/task abstraction | showing them the wrong thing | test items whose answer the page shows at all | measured |
| Encoding/idiom | the way it is shown doesn't work | **read correctly**: of the shown items, how many readers get right | measured |
| | | **labels and layout**, **interaction**, **motion**: checks on the live page, in every state | measured, partly judged |
| Algorithm | the computation is wrong | printed and drawn values that match a recomputation from the raw data | measured |

**Three rules keep the numbers honest.** They exist because a model asked to "be Maria and rate this chart" gives a flattering number that says nothing:

- **Nobody rates.** Readers answer questions that have a right answer; judges say met or not met and point at the evidence. `score.py` does the arithmetic.
- **A persona supplies needs and conditions, never reading ability.** Told to have low chart literacy, a model still reads as well as an expert. So the persona decides *what* is asked, on which screen and with how much patience, and its known charts and terms are compared with the page's. Accuracy comes from plain readers.
- **The test is written before anyone looks at the design,** from the docs and the raw data only. A test written from the prototype asks what the prototype happens to answer.

Simulated readers find problems early and compare versions. They do not show that real users succeed: say so once in the hand-back, without turning it into a task for the user.

## 1. Ground

Read the state as in [interview.md](../viz-domain/references/interview.md#interviewing-the-user). Settle which question and which page (the built `prototypes/<q>/index.html`, or a view of the app). It needs `docs/domain-situation.md` and `docs/task-abstraction.md`; if one is missing, name its skill and stop, because there is nothing to score against. Run `python <viz-auto skill folder>/scripts/preflight.py` for the interpreter and the screenshot command. Without playwright nobody can operate the page: readers see the default state only, step 4 is skipped, and you say so.

If `prototypes/<q>/benchmark/test.json` exists, **reuse it unchanged** and go to step 3: only the same test makes two runs comparable. Rewrite it only when the docs it quotes have changed, and then move the old folder aside (`benchmark-<date>/`).

A rerun keeps as much as it can: the same test and blind answers, the same gestures (same ids, new coordinates; one whose control has gone stays in, since its loss is a finding) and the same page values where the page still shows them. If `score.py` marks an earlier run "other rules", the checks have changed since: probe its saved page again into its own folder and have it judged again, or the comparison shows the change in the rules.

Done when the question, the page, and new test or rerun are settled.

## 2. Write the test

Launch one fresh subagent as the **test author**. Give it `docs/domain-situation.md`, `docs/data-abstraction.md`, `docs/task-abstraction.md`, the raw data file, the question number and [formats.md](references/formats.md). Tell it not to open `docs/encoding/`, `prototypes/` or `app/`, and to pass over any chart idea in the other docs: those describe the design under test. It writes into `prototypes/<q>/benchmark/`:

- **Personas**: one card per S row that has this question, primary first. Every field quotes the domain doc; a field the doc doesn't cover stays empty. Add one **contrast persona** when the docs mention someone else the result reaches (the article's readers, the manager who gets the export), marked `assumed`; more when the user wants them. They vary what they need, when and on which device; age or character changes nothing measurable. They are scored on their own rows and never move the headline.
- **Items**, 6 to 10, covering every abstract task of the question: what the persona must be able to read off, in the persona's words, from the task's "Testable as" and the real need. Ask each thing once: four questions about one trend measure one thing. Prefer answers that can't be guessed: a value for one odd month, a date, a set of names, not yes/no. The first item is the **glance** item: "what is the main message?", with the conclusion the real need calls for.
- **`truth.py`**, which computes every answer from the raw data with the definitions in the docs. Where the result contradicts a number in the docs, report it instead of picking one.
- **Needs**, 5 to 8 per persona, each a yes/no statement with the doc line it comes from. No line to quote means no need. Cover the four things a visualization is worth to someone: **insight** (they can reach the decision), **time** (it fits the moment of use), **essence** (the big picture is there), **confidence** (terms and charts they know, definitions and gaps visible where they would mislead).

Then launch the **blind reader**: a fresh subagent that gets only the questions, no page and no docs, and gives its best guess for every one. What it gets right is common knowledge (public data often is), so it says nothing about the chart. Send those items back to the author, who still hasn't seen the design, to replace with ones a guess can't hit; do this once or twice, until what the guess missed adds up to about 5 questions (a set half guessed counts half). What works: sets of odd months or names, the exception instead of the trend, a tighter tolerance if the persona's use needs it. Keep the task's central question even when it can be guessed; it just weighs less in `score.py`. Keep the last answers for the run file.

Don't open the page or `docs/encoding/` yourself until the test is frozen, or your advice to the author carries the design into the test.

Then check it yourself: every abstract task has an item, every item has a computed truth, every need quotes a line that is really in the doc. **Show the user the items and needs in a compact list and ask whether this is what the persona must be able to do**; the test defines what the score means, so it is theirs to correct. Skip the question when they asked you to run without them, and mark the test `assumed`.

Done when `test.json` and `truth.py` exist, `truth.py` runs, and the user confirmed the test or handed it over.

## 3. Run it

Save the page as `benchmark/pages/<n>.html` and copy it into an empty temporary folder, so a reader has nothing but the page. Take the viewport from the persona's device. Launch these fresh subagents together, and have each return its answers as JSON in the run file's format, so nothing is retyped:

- **3 readers.** Each gets the temporary page, the screenshot command and the item questions, without truths, docs or persona role-play. Its first message holds only two things to answer from one screenshot of the untouched page: the glance item, and "what can you do on this page, and where?" (for `found`). Send the other questions in a second message to the same reader. It answers them by operating the page only as a person could: `shot.py <page> <out.png> --do "hover 500,300"` (also `click`, `drag`, `scroll`; see its docstring), judging from the picture where to point. They never open the HTML or run code on the data. About 12 screenshots per viewport and no enlarged crops, since a person gives up too. An answer they can't read is `null`; guessing hides a failure. They return each answer, the actions it took and where they saw it.
- **1 judge per persona, plus 1 neutral judge**: the page, the screenshot command, and the needs. A persona judge gets that persona's card; the neutral one gets all needs and no card. The same limit on screenshots holds. Each returns, per need, met / not met / can't tell with what on the page shows it. A need counts only when both agree, because simulated users lean towards praise.

Without a subagent tool the test can't be run blind: you have seen the docs and the design. Say so and offer the needs check only, marked as your own judgement.

Then do two things yourself:

- For every item most readers missed, find out whether the page shows the answer **in any state**, and where. Not anywhere: the wrong thing is shown (abstraction). There but missed: the way it is shown fails (encoding or idiom).
- Pick 6 to 10 values the page claims and recompute each from the raw data in `truth.py`: printed numbers, and what a line or bar shows under its label. Take at least half of them **after** a filter, zoom or toggle, where a label can stop being true. Note page errors.

Done when every reader has an answer or `null` for every item, and every need has its verdicts.

## 4. Probe the live page

A picture can't show a delay, a jump or a control nobody finds, so measure the page while it is used.

**List the gestures** in `probes/<n>/gestures.json` ([format](references/formats.md#gesturesjson)): every idiom the question's `docs/encoding/q<n>.md` promises (now is the time to open it) and every one the page announces, usually 3 to 6. A promised gesture that does nothing is a finding, so list it too. Then run

`python <this skill folder>/scripts/probe.py <page> prototypes/<q>/benchmark/probes/<n>/gestures.json prototypes/<q>/benchmark/probes/<n>`

For the start and for the state after each gesture it checks labels (overlap, cut off, size, contrast). For each gesture: does the page respond, how fast, do the controls stay put, can it be undone, is the target big enough and reachable by keyboard. When marks move: do the same items travel or jump, how long, does it stutter, does it respect reduced motion. **Look at the PNG before you trust a failure you can see** (overlap, cut-off, no response, jump); a wrong coordinate looks like a dead control. Fix the gesture file and rerun, never the result.

**Have the rest judged.** Two fresh judges, neutral and craft, answer met / not met with evidence from the PNGs, once per place it applies to:

| Part | Statement | Look at |
|---|---|---|
| Layout | Every mark can be identified without going back and forth to a legend | `start.png` |
| Layout | The marks that answer the question stand out most | `start.png` |
| Layout | Hover text and readouts don't cover the marks being compared | each hover's PNG |
| Interaction | The page shows what is now selected or filtered; for a zoom or pan, the changed axis is enough | each gesture's PNG |
| Motion | In every frame the marks agree with the axis they are read against | each film with in-between frames |
| Motion | Every item can be followed; none is covered on the way | the same, if `keeps_items` |
| Motion | What moves is the same item, and it moves because its data or order changed | each film with in-between frames |

A two-frame film is a jump: the probe has already scored it, so there is nothing to judge.

Write their verdicts into `craft`, and into `found` which gestures each reader had named before trying anything.

Done when the probe ran, its failures are confirmed by eye, and `benchmark/runs/<n>.json` is complete.

## 5. Score and report

Run `python <this skill folder>/scripts/score.py prototypes/<q>/benchmark`. It writes `report.md` with every run side by side, and refuses a run that lacks an answer. Never edit the numbers; if one looks wrong, the item is wrong.

- **For a rerun, "Since run n" comes first**: which faults are new and which are gone answers "did it get better?" better than any score.
- **The headline is the weakest row** that rests on at least three checks, not an average: an outer mistake makes the inner levels irrelevant, and an average would hide it.
- **Compare runs only beyond the noise.** The report prints it for the encoding score (one question's worth, or the spread between readers); in the other rows a single check more or less is no trend.
- **100 is not proof.** It means this test found nothing. **n/a** means too little evidence; never report it as a pass.
- **Leads** are measured but not scored, such as a faint line that may be a gridline. Decide each by eye.

Look at each lost point before you report it. A question two readers understood differently is a bad item: fix the item, rerun it for all readers, and say so.

## 6. Hand back

In this order, short: for a rerun, whether it got better and through what; the scores and the weakest one; what lost the points, each with the evidence (say when several lost points are one fault) and the block it belongs to; what held up well; where persona and neutral judge disagreed; what the run could not test. If the persona is `assumed` in the domain doc, say that the domain score is only as good as that guess.

Then name the next step: **`viz-iterate`** with the failed items as its evidence, starting at the earliest block that lost points, and after it `viz-benchmark` again on the same test to see whether it helped. You never start it yourself and never change the prototype or the docs here: a benchmark that edits what it measures can't be trusted.
