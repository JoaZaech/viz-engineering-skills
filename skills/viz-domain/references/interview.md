# Interviewing the user

How `viz-domain`, `viz-data-abstract`, `viz-task-abstract`, `viz-encoding`, `viz-integrate` and `viz-iterate` ask their questions. The goal is a shared understanding with nothing silently assumed, at the lowest cost to the user.

**Two modes, one procedure.** Every skill runs the same steps whether or not a human is answering; only who supplies the answers changes.
- **Attended** — a human is in the loop: ask the frontier, wait, record each answer as a **D row**, and confirm the summary before writing the doc.
- **Unattended (autonomous)** — nobody is answering: the user said go ahead, or a calling skill runs you headless (e.g. `viz-prototype` settling its own blocks). You answer every question yourself from the files, the metadata and your judgement; each answer is an **O row** marked **assumed**, and the "If the user can't answer now" rule below replaces every ask/confirm/wait step. The doc you write is still a real doc — the O rows are exactly what the user reviews later.

Default to **attended** when the user is reachable and **unattended** when they are not, or whenever a calling skill runs you autonomously. The grill itself (rounds, numbered questions, recommended answers) is identical in both; in unattended mode you simply take your own recommended answer each time.

**Which mode is in force comes from the suite's one pause-dial** ([visualization-blocks.md](visualization-blocks.md#how-much-the-suite-pauses-one-dial-three-positions)). A block skill called directly runs **attended**. `viz-auto` runs every block **unattended**. The default position for a mode-less request is mixed: the two outer blocks (domain, task) run as **one short confirm round** — the target user and the primary tasks, recommended answers, not the full grill (the abstraction gate in `viz-prototype` step 1) — and everything from encoding inward runs **unattended**. A position set for the workflow carries through every block; don't silently switch modes block to block.

**Work the design tree in rounds.** Each decision unblocks the ones that hang off it. The *frontier* is every question whose prerequisites are already settled. Ask the whole frontier in one round, then wait for the answers. A question that depends on an answer still open this round belongs to a later round. Recompute the frontier after every round.

**Number each question and recommend an answer**, worded so that "yes" accepts it. The user then only corrects what is wrong instead of composing every answer from scratch:

```
❓ **Q1** - **<title>**: <question, with choices if there are any>

➡️ <your recommended answer>

---

❓ **Q2** - ...
```

**Facts are yours to find, decisions are the user's.** Look up whatever the environment can answer (files, README, codebook, a profile script) before asking; ask only about meaning, intent and priorities.

**Decisions and open questions are two kinds of row.** A **D row** (D1, D2, …, in the doc's Decisions table) is an answer the user gave or confirmed, or one a confirmed doc already settles. An **O row** (O1, O2, …, in the doc's Open questions table) is a question still waiting for the user, with the best guess the doc uses meanwhile. Never write a guess as a D row: a reader must be able to trust every D row without asking. When the user answers an O row, delete it from Open questions and add the answer to Decisions as a new D row; overwrite the doc in place, since git holds the earlier version.

**If the user can't answer now** (they asked you to go ahead, or you run unattended), this rule overrides every "ask", "confirm" and "wait" step in the calling skill:
1. Write the round to `docs/questions-for-user.md` in the format above, one heading per source file and each question keyed by the row it settles (`domain O3`, `prototype q1-months P15`, `app A12`) in place of a running Q-number, so it can't collide with the domain doc's own Q1–Q5. The file collects **every** assumed row a person could answer differently, not only block-doc O rows: a prototype's assumed choice rows (its section 6 Open) and the app's Open rows go in it too, appended when those stages finish.
2. Continue with your recommended answers; each one becomes an O row, never a D row.
3. Write the doc anyway, with **Status** `draft: <n> open questions, see docs/questions-for-user.md`, and finish the skill's remaining steps.
4. In your final message, list the O rows that matter most, so the user knows what to check first.

**Done when the frontier is empty**: every branch visited, each item clear, a D row, or an O row with a best guess. When the user is reachable, confirm the summary with them before you write the doc; when they are not, the draft status above replaces that confirmation.
