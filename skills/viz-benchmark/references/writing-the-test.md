# Writing the test

Step 2 of [viz-benchmark](../SKILL.md), for a question with no `test.json`, or one whose quoted docs changed.

Launch one fresh subagent as the **test author**. Give it `docs/visualization/domain-situation.md`, `docs/visualization/data-abstraction.md`, `docs/visualization/task-abstraction.md`, the raw data file, the question number and [formats.md](formats.md). Tell it not to open `docs/visualization/encoding/`, `prototypes/` or `app/`, and to pass over any chart idea in the other docs: those describe the design under test. It writes into `prototypes/<q>/benchmark/`:

- **Personas**: one card per S row that has this question, primary first. Every field quotes the domain doc; a field the doc doesn't cover stays empty. Add one **contrast persona** when the docs mention someone else the result reaches (the article's readers, the manager who gets the export), marked `assumed`; more when the user wants them. They vary what they need, when and on which device; age or character changes nothing measurable. They are scored on their own rows and never move the headline.
- **Items**, 6 to 10, covering every abstract task of the question: what the persona must be able to read off, in the persona's words, from the task's "Testable as" and the real need. Ask each thing once: four questions about one trend measure one thing. Prefer answers that can't be guessed: a value for one odd month, a date, a set of names, not yes/no. The first item is the **glance** item: "what is the main message?", with the conclusion the real need calls for.
- **`truth.py`**, which computes every answer from the raw data with the definitions in the docs. Where the result contradicts a number in the docs, report it instead of picking one.
- **Needs**, 5 to 8 per persona, each a yes/no statement with the doc line it comes from. No line to quote means no need. Cover the four things a visualization is worth to someone: **insight** (they can reach the decision), **time** (it fits the moment of use), **essence** (the big picture is there), **confidence** (terms and charts they know, definitions and gaps visible where they would mislead).

Then launch the **blind reader**: a fresh subagent that gets only the questions, no page and no docs, and gives its best guess for every one. What it gets right is common knowledge (public data often is), so it says nothing about the chart. Send those items back to the author, who still hasn't seen the design, to replace with ones a guess can't hit; do this once or twice, until what the guess missed adds up to about 5 questions (a set half guessed counts half). What works: sets of odd months or names, the exception instead of the trend, a tighter tolerance if the persona's use needs it. Keep the task's central question even when it can be guessed; it just weighs less in `score.py`. Keep the last answers for the run file.

Don't open the page or `docs/visualization/encoding/` yourself until the test is frozen, or your advice to the author carries the design into the test.

Then check it yourself: every abstract task has an item, every item has a computed truth, every need quotes a line that is really in the doc. **Show the user the items and needs in a compact list and ask whether this is what the persona must be able to do**; the test defines what the score means, so it is theirs to correct. Skip the question when they asked you to run without them, and mark the test `assumed`.

Done when `test.json` and `truth.py` exist, `truth.py` runs, and the user confirmed the test or handed it over.
