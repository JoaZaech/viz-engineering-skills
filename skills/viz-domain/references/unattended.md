# Running unattended

For a skill run under `viz-auto`, or one the user handed over in words ([the pause dial](visualization-blocks.md#how-much-the-suite-pauses-one-dial-scoped-by-the-user)).

Every ask, confirm and wait step, and every "done when the user has confirmed", is replaced by [If the user can't answer now](interview.md#if-the-user-cant-answer-now). The steps, references and templates stay the same. Then apply your skill's section below, if it has one.

## viz-encoding

- Write each question's file as you finish it: the recommendation as decisions, judgement calls as assumptions, what the user would decide as O rows. It is a draft until confirmed.
- With subagents, give each question a fresh one, briefed with its question number and the shared paths only.
- A fresh subagent runs the step 6 test, given only the question, persona row, task, the data file and a copy of this question's file without its answer sentence: it writes the answer sentence itself, removes what no clause uses, and returns the design to step 1 with the clause named when removal can't fix a gap or the complexity.

## viz-prototype

A missing block run for you still follows that skill's steps and writes its doc in `docs/visualization/`, with your answers in place of the interview and every judgement call in that doc's Assumptions section (never only in `decisions.md`).

## viz-integrate

- Always build the app; record the buy option as **assumed**.
- Skip step 6's walk-through: the hand-back stands in for the user's reaction.

## A missing shadcn skill

Use the shadcn CLI alone and list the missing skill under Open.
