# Interviewing the user

How `viz-domain`, `viz-data-abstract`, `viz-task-abstract` and `viz-encoding` ask their questions. The goal is a shared understanding with nothing silently assumed, at the lowest cost to the user.

**Work the design tree in rounds.** Each decision unblocks the ones that hang off it. The *frontier* is every question whose prerequisites are already settled. Ask the whole frontier in one round, then wait for the answers. A question that depends on an answer still open this round belongs to a later round. Recompute the frontier after every round.

**Number each question and recommend an answer**, worded so that "yes" accepts it. The user then only corrects what is wrong instead of composing every answer from scratch:

```
❓ **Q1** - **<title>**: <question, with choices if there are any>

➡️ <your recommended answer>

---

❓ **Q2** - ...
```

**Facts are yours to find, decisions are the user's.** Look up whatever the environment can answer (files, README, codebook, a profile script) before asking; ask only about meaning, intent and priorities. The calling skill may narrow this (in `viz-domain`, facts about the data's meaning come from the user, not from reading the files).

**Decisions and open questions are two kinds of row.** A **D row** (D1, D2, …, in the doc's Decisions table) is an answer the user gave or confirmed, or one a confirmed doc already settles. An **O row** (O1, O2, …, in the doc's Open questions table) is a question still waiting for the user, with the best guess the doc uses meanwhile. Never write a guess as a D row: a reader must be able to trust every D row without asking. When the user answers an O row, move it to Decisions as a new D row and log it in Changes ("O3 → D5").

**If the user can't answer now** (they asked you to go ahead, or you run unattended), this rule overrides every "ask", "confirm" and "wait" step in the calling skill:
1. Write the round to `docs/questions-for-user.md` in the format above, each question naming the O row it settles.
2. Continue with your recommended answers; each one becomes an O row, never a D row.
3. Write the doc anyway, with **Status** `draft: <n> open questions, see docs/questions-for-user.md`, and finish the skill's remaining steps.
4. In your final message, list the O rows that matter most, so the user knows what to check first.

**Done when the frontier is empty**: every branch visited, each item clear, a D row, or an O row with a best guess. When the user is reachable, confirm the summary with them before you write the doc; when they are not, the draft status above replaces that confirmation.
