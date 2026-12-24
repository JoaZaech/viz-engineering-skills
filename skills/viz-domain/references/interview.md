# Interviewing the user

How `viz-domain`, `viz-data-abstract`, `viz-task-abstract`, `viz-encoding`, `viz-integrate` and `viz-iterate` ask their questions. The goal is a shared understanding with nothing silently assumed, at the lowest cost to the user.

**Two modes, one procedure.** Every skill runs the same steps whether or not a human is answering; only who supplies the answers changes.
- **Attended** — a human is in the loop: ask the frontier, wait, record each answer as a **D row**, and confirm the summary before writing the doc.
- **Unattended (autonomous)** — nobody is answering because the user said so ("run it autonomously", "go ahead", "don't ask me", or they ran `viz-auto`); a calling skill never grants this on its own. You answer every question yourself from the files, the metadata and your judgement; each answer is an **O row** marked **assumed**, and the "If the user can't answer now" rule below replaces every ask/confirm/wait step. The doc you write is still a real doc — the O rows are exactly what the user reviews later.

**Attended is the default; autonomy is opt-in and scoped.** A skill grills and gates unless the user's own words hand it the decisions, and then only for the scope they named: one skill ("run domain autonomously"), a few blocks, or the whole workflow (`viz-auto`, or "just build it"). Everything outside that scope stays attended, and a grant never carries into a later skill the user did not include. A skill never switches to unattended on its own, and none starts the next skill for the user: the user calls each one, and each says at the end what to run next. When a block the user did not hand over is missing, run that block's skill attended. Attended does not mean everything is asked: automate every fact (read the files, profile the data, build, screenshot, run the checks) and put a question to the user only where a judgement, a definition or a priority is theirs, as "Facts are yours to find, decisions are the user's" below says. The grill itself (rounds, numbered questions, recommended answers) is identical in both modes; in unattended mode you take your own recommended answer each time.

**Which mode is in force comes from the suite's pause-dial** ([visualization-blocks.md](visualization-blocks.md#how-much-the-suite-pauses-one-dial-scoped-by-the-user)). A block skill called directly runs **attended**. `viz-auto` runs every block **unattended**, as does any scope the user handed over in words. A position the user set carries through the blocks it covers; don't silently switch modes inside it.

**Start by reading the state.** (On a [rebuild](visualization-blocks.md#rebuilding), the old build is deleted first, unread.) Whichever skill the user calls, begin with a short state check before you ask or build anything: which docs exist in `docs/visualization/` (suite files still directly in `docs/` move there first: [Files on disk](visualization-blocks.md#files-on-disk)), the open rows (O, P, A) and what they assume, the prototype rounds and any feedback not yet written into a `decisions.md` section 7, and the current round. Say it in a few lines, say what you will do with it, and ask "continue from here?". Skip it only on an empty project. The files hold the state, so a fresh conversation resumes from them; there is no other state file.

**End by naming the next skill.** Finish every skill with the one command the user would run next and the evidence for it (for example "3 designs rated, 'Wrong chart type' on all three → run `viz-iterate`"). The user decides when to move on; the skill only says what the evidence suggests.

**Work the design tree in rounds.** Each decision unblocks the ones that hang off it. The *frontier* is every question whose prerequisites are already settled. Ask the whole frontier in one round, then wait for the answers. A question that depends on an answer still open this round belongs to a later round. Recompute the frontier after every round.

**Number each question and recommend an answer**, worded so that "yes" accepts it. The user then only corrects what is wrong instead of composing every answer from scratch:

```
❓ **Q1** - **<title>**: <question, with choices if there are any>

➡️ <your recommended answer>

---

❓ **Q2** - ...
```

**Facts are yours to find, decisions are the user's.** Look up whatever the environment can answer (files, README, codebook, a profile script) before asking; ask only about meaning, intent and priorities.

**Attended: ask it, don't file it.** When the user is answering, every question that is theirs to decide is put to them in the current round and waits for the answer; it becomes a D row. An attended run writes no O row and no "best guess": a guess filed as an assumption is a decision the user was never asked to make. The only O rows an attended run may hold are ones the user deferred in words ("not sure", "later"). Don't manufacture assumptions either: something you can read from the files or data is a fact, a statement about this run's scope ("Q2 not yet encoded") is a status line, and neither is an assumption. Assumptions with a best guess belong to unattended runs, below.

**Decisions and assumptions are two kinds of row.** A **D row** (D1, D2, …, in the doc's Decisions table) is an answer the user gave or confirmed, or one a confirmed doc already settles. An **O row** (O1, O2, …, in the doc's Assumptions table) is an answer the agent assumed, still waiting for the user to confirm, with the best guess the doc uses meanwhile. Never write a guess as a D row: a reader must be able to trust every D row without asking. When the user answers an O row, delete it from Assumptions and add the answer to Decisions as a new D row; overwrite the doc in place, since git holds the earlier version.

**Write math in LaTeX.** Anywhere a doc you write shows a mathematical symbol or formula — a delta, a Greek letter, a ratio, a derived-attribute definition such as $\mathrm{share} = \mathrm{renewable} / \mathrm{total}$ — write it as LaTeX between `$…$`, which Obsidian renders, in place of a raw Unicode glyph like Δ or ÷. (A rendered prototype typesets the same math through MathJax; see `viz-prototype`'s [build-craft.md](../../viz-prototype/references/build-craft.md).) This is the output the reader sees; the skills' own reference prose is not bound by it.

**If the user can't answer now** (they asked you to go ahead, or you run unattended), this rule overrides every "ask", "confirm" and "wait" step in the calling skill:
1. Continue with your recommended answers. Each one becomes an O row (or a P row in a prototype's `decisions.md`, an A row in the app's `application.md`), never a D row. Those rows in their own docs are the record of what is assumed; there is no separate questions file.
2. Write the doc anyway, with **Status** `draft: <n> assumptions, the O rows below`, and finish the skill's remaining steps.
3. In your final message, put the questions that matter most to the user in chat, as numbered questions worded so "yes" accepts the guess, ordered by how much a different answer would change: persona, definitions, primary tasks and the chosen design first. The user answers in chat; `viz-iterate` moves each answered row into a D row (or sets the row's source to **user**) and re-runs from the earliest block the answer changes.

**Done when the frontier is empty**: every branch visited, each item clear or a D row (attended), or, unattended or where the user deferred it, an O row with a best guess. When the user is reachable, confirm the summary with them before you write the doc; when they are not, the draft status above replaces that confirmation.
