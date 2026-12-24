---
name: viz-task-abstract
description: >-
  Task abstraction (Munzner's "Why?") — the task half of block 2 (viz-data-abstract is the data half): rewrite each stakeholder's domain question as an abstract task (action + target + data, with analyze, search and query level), check it against the real need behind the question, list missing or derived data, rank the tasks and pick 2-3 primary ones, then run the data/task consistency check. Use after the data abstraction, before choosing a visualization, or when the user asks what users need to do with the data, why they need a visualization, or which tasks a chart must support.
---

Translate each domain question into one or more **abstract tasks**: an *action* on a *target* in named *data*. Abstract tasks are domain-independent, so the encoding can be chosen and judged against them; a question still in domain words ("which stations run empty?") can't be checked against a chart, an abstract task ("locate + extremes + bike count per station and hour") can.

You are in **block 2, Data/task abstraction** (the task part, "Why?") of [visualization-blocks.md](../viz-domain/references/visualization-blocks.md). It needs block 1 (`docs/visualization/domain-situation.md`, from `viz-domain`) and the data part (`docs/visualization/data-abstraction.md`, from `viz-data-abstract`); if either is missing, run that skill first. Charts, marks and colours are deferred to `viz-encoding`.

Vocabulary (actions at three levels, targets, chained tasks), worked examples and what makes an abstraction good: [task-types.md](references/task-types.md). The vocabulary is a starting point, not a form to fill in: a good abstraction is **precise**, **shared with the domain expert** and **testable**, whichever words it uses. If Munzner's terms are too coarse for the data (graph or spatio-temporal tasks), borrow from the taxonomies listed there and say so; if nothing fits, describe the task in plain words rather than forcing a label. Output format: [task-abstraction-template.md](references/task-abstraction-template.md).

## 1. Ground

Read the domain questions, each with its **real need** (what the user will do with the answer) and source, from `docs/visualization/domain-situation.md`, and the attribute card from `docs/visualization/data-abstraction.md`.

Done when every domain question and every kept, derived and dropped attribute is known.

## 2. Abstract, one question at a time

Keep one block per question. For each:

1. **Mark** the verbs and nouns in the question and in its real need: verbs in **bold**, nouns in _italics_.
2. **Sort.** A verb either names a task (find, compare, see whether) or only says how the result is delivered ("show", "plot", "make a map"); drop the delivery verbs, because they name a solution, not a task. A question that arrives as a chart request ("show me a map of the stations") is the *solution-first trap*: its real need, not its chart, decides the task (see the bike-sharing example in [task-types.md](references/task-types.md#6-worked-examples)). A noun either names data on the card (an item, an attribute) or names what the user looks for in that data (a trend, an outlier, a neighbour); the second kind are the **targets**.
3. **Write** the abstraction as one or more sentences of the form *action + target + data*, with an action at all three levels: **analyze** (why at all: discover, either generating or verifying a hypothesis; present; enjoy; or produce: annotate, record, derive), **search** (what the user already knows: lookup, locate, browse, explore) and **query** (how much: identify, compare, summarize). Name the data with the card's attribute names. A complex goal is a **chain** ("derive net flow, then discover its daily pattern"): write each link as its own task, in order.
   Then test it: could you say what a viewer has to read off a chart to complete this task? If not, it is too vague to judge a design against; sharpen the target or the data.
4. **Check against the real need.** Read the real-need sentence again. If it changes the action, the target or the data, the stated question hid a different task: revise. Record the revision in the real-need check (first version struck through, then why it changed); the change is often the most useful finding of this block.
5. **List missing data.** For every attribute the task needs that is not on the card: say how to derive it (formula, raw attributes and, for a count or sum, its base: raw, per base or share), or say that this part of the question cannot be answered with this data.

Fill what the docs settle. Ambiguous words in a question ("good", "busy", "unusual") are doubts, not choices to make silently. Abstract the task of the target users from the domain doc; if the same view is also used to present the answer to someone else, that is a separate task (analyze: present), not a second reading of this one.

Done when every question has at least one abstract task, a real-need check and a missing-data line.

## 3. Rank and confirm

Rank all tasks by how much the target users' decision depends on them (the real need), then by how often they come up, and propose 2 or 3 as **primary**. The encoding will be judged against the primary tasks, so choose tasks that differ in action or target, not several variants of the same lookup.

Interview the user as described in [interview.md](../viz-domain/references/interview.md) on: the primary tasks, each real-need revision, the meaning of ambiguous words, and any task the data can only partly answer. Recommend an answer for each. Read each primary task back in the user's domain words ("so you want to find the stations that run empty most often, then see at what hour"): an abstraction the domain expert doesn't recognise is not shared yet.

Done when the primaries are confirmed and every doubt is confirmed by the user (attended) or recorded assumed with a best guess (unattended, or deferred by the user). If the user can't answer now, your proposed primaries stand as O rows and the doc is a draft, as in "If the user can't answer now" in [interview.md](../viz-domain/references/interview.md).

## 4. Consistency check

Data and task abstraction must fit each other. Go through this list and fix the tasks, or `docs/visualization/data-abstraction.md`, until every item holds:

- Every attribute in a primary task appears on the data card, as raw or derived attribute.
- Every derived attribute is needed by at least one task.
- Every attribute kept on the card is used by at least one task, or the card says why it is kept.
- Every data issue that affects a primary task has a stated handling (e.g. missing values in an attribute you compare).
- Every count or sum a primary task compares has the base the task means: when the task compares groups of different size or exposure, it reads a per-base value or a share, not the raw total. Every aggregate it reads has passed the aggregate check ([data-types.md §8](../viz-data-abstract/references/data-types.md#8-from-raw-to-visualized-data)). A wide spread or a sensitive bin is named in the task's data, so `viz-encoding` shows it.
- No task contains an output verb ("show", "display", "visualize") or a chart type.
- Each primary task can be answered with the data; if only partly, say which part cannot.
- The visualized dataset type fits the primary tasks (a task about paths or neighbours needs a network, even if the file is a table).

When a fix touches the data card, edit `docs/visualization/data-abstraction.md` in place, so both docs stay true. Only add to the card (a derived attribute a task needs, a row marked assumed if the user hasn't confirmed it); changing or removing what the card already says is a revision, left to `viz-iterate`.

Done when every item is ticked or carries a stated exception.

## 5. Write

Fill [task-abstraction-template.md](references/task-abstraction-template.md) into `docs/visualization/task-abstraction.md`: one block per question, the summary table, the ranking with primaries, the consistency checklist, decisions (D1, D2, …) and assumptions (O1, O2, …).

Finish with the primary tasks as one line each, what changed after the real-need checks, and any question the data cannot answer.

**Before you leave this block, run the [upstream-fit check](../viz-domain/references/visualization-blocks.md#the-upstream-fit-check)** on what you wrote: do the abstract tasks still serve the outer blocks that exist — the domain question and the real need, the persona, the data? Record the answers in the doc's **Upstream-fit** section. If any fails, the fault is in that outer block: re-open it with `viz-iterate`, don't patch it here.

**If the user called this skill directly, run the [cold-read check](../viz-domain/references/visualization-blocks.md#the-cold-read-check)** with `viz-encoding` as the next block.

**You are here → what to do next.** The task abstraction is written to `docs/visualization/task-abstraction.md`. Next: run **`viz-encoding`** to design block 3 for each primary task — its visual encoding and interaction idioms together, as one combination — in a fresh session if you like (`/clear`: the docs carry everything), or say "keep going" to continue here. (Print this note only when the user called this skill directly; when a conductor or another skill runs it as a step, skip it.)
