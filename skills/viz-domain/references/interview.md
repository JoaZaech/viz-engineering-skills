# Interviewing the user

How the block skills, `viz-integrate` and `viz-iterate` ask their questions.

**Two modes, same steps.** Which is in force: [the pause dial](visualization-blocks.md#how-much-the-suite-pauses-one-dial-scoped-by-the-user). Attended unless the user's own words hand you the decisions.
- **Attended:** ask, wait, record each answer as a **D row**, confirm the summary before writing the doc.
- **Unattended:** answer every question yourself from the files and your judgement; follow [unattended.md](unattended.md).

## Start by reading the state

Unless the project is empty, begin with a short state check: which docs exist in `docs/visualization/` (suite files still directly in `docs/` [move there](visualization-blocks.md#files-on-disk) first), the open rows (O, P, A) and what they assume, the prototype rounds and feedback not yet written into a `decisions.md` section 7. Say it in a few lines, say what you will do, and ask "continue from here?" (`viz-iterate` sets when it asks). The files are the only state. On a [rebuild](visualization-blocks.md#rebuilding), follow that section first.

## Rounds

The *frontier* is every question whose prerequisites are settled. Ask the whole frontier in one round, wait, recompute. A question that depends on an answer still open belongs to a later round.

Number each question and recommend an answer worded so that "yes" accepts it:

```
❓ **Q1** - **<title>**: <question, with choices if there are any>

➡️ <your recommended answer>

---

❓ **Q2** - ...
```

**Facts are yours to find, decisions are the user's.** Read, profile and run whatever answers a question; ask only about meaning, intent and priorities.

## Rows

- **D row** (D1, …, Decisions table): an answer the user gave or confirmed, or one a confirmed doc settles. Never a guess: a reader trusts every D row without asking.
- **O row** (O1, …, Assumptions table): an answer you assumed, with the best guess the doc uses meanwhile. When the user answers it, delete it, add the answer as a new D row and overwrite the doc in place.

**Attended: ask it, don't file it.** The only O rows of an attended run are questions the user deferred ("not sure", "later"). A fact you can read, or a note on this run's scope ("Q2 not yet encoded"), is neither question nor assumption.

## If the user can't answer now

They asked you to go ahead, or you run unattended.
1. Take your recommended answers. Each becomes an O row (a P row in a prototype's `decisions.md`, an A row in `application.md`), never a D row. Those rows are the only record; there is no separate questions file.
2. Write the doc anyway, **Status** `draft: <n> assumptions, the O rows below`, and finish the skill's remaining steps.
3. Close with **at most three** numbered questions, worded so "yes" accepts the guess, only those whose answer would change the design (persona, definitions, primary tasks and chosen design first); the rest stay O rows. **If the user said not to ask**, end with no questions: give the number of assumptions and the one most consequential guess. `viz-iterate` records later answers and re-runs from the earliest block they change.

## Finishing

**Done when the frontier is empty:** every item is clear or a D row (attended), or an O row with a best guess (unattended or deferred).

**End by naming the next skill:** the one command the user would run next and the evidence for it ("3 designs rated 'wrong chart type' → run `viz-iterate`"). The user decides when.

**Write math in LaTeX** in the docs: `$\mathrm{share} = \mathrm{renewable} / \mathrm{total}$`, not a raw Δ or ÷.
