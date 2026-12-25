# Readers, users and judges

Step 3 of [viz-benchmark](../SKILL.md) and the judged half of step 4. Skipped when the scope is the machine checks only.

## Use the page

Use the page and viewport saved in [step 4](../SKILL.md).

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

## Judge the rest

After the probe of step 4.

Two fresh judges, neutral and craft, answer met / not met with evidence from the PNGs, once per place it applies to. They also get step 3's command, for what a still picture can't settle:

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
