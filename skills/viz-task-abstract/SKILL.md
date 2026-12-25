---
name: viz-task-abstract
description: >-
  What do users need to do with the data? Task abstraction (Munzner's "Why?"): each domain question as action + target + data, ranked into 2-3 primary tasks. Use when asked why they need a visualization or which tasks a chart must support, or as the task half of block 2, after viz-data-abstract.
---

Translate each domain question into **abstract tasks**: an *action* on a *target* in named *data*, so a design can be chosen and judged against it. Charts, marks and colours wait for `viz-encoding`.

It needs `docs/visualization/domain-situation.md` (`viz-domain`) and `docs/visualization/data-abstraction.md` (`viz-data-abstract`); if either is missing, run that skill first.

Vocabulary: [task-types.md](references/task-types.md). Output: [task-abstraction-template.md](references/task-abstraction-template.md).

## 1. Ground

From the domain doc read each question, its **real need** (what the user will do with the answer) and its source; from the data doc, every kept, derived and dropped attribute.

## 2. Abstract, one question at a time

1. **Sort** the verbs and nouns of the question and its real need ([§4](references/task-types.md#4-verbs-and-nouns)): delivery verbs ("show", "plot", "make a map") name a solution and are dropped; task verbs become actions; nouns are data on the card or targets. A chart request is decided by its real need, not its chart ([example](references/task-types.md#6-worked-examples)).
2. **Write** *action + target + data*, with an action at all three levels (**analyze**, **search**, **query**) and the card's attribute names. A complex goal is a **chain** ("derive net flow, then discover its daily pattern"): each link its own task, in order. Test it: can you say what a viewer must read off a chart to complete it? If not, sharpen the target or data.
3. **Check against the real need.** If re-reading it changes the action, target or data, revise, and record the first version struck through with why.
4. **List missing data.** For each needed attribute not on the card: how to derive it (formula, raw attributes and, for a count or sum, its base: raw, per base or share), or which part of the question this data cannot answer.

Ambiguous words ("good", "busy", "unusual") are doubts to ask about. Abstract the target users' task; presenting the same view to someone else is a separate task (analyze: present).

Done when every question has at least one abstract task, a real-need check and a missing-data line.

## 3. Rank and confirm

Rank tasks by how much the users' decision depends on them, then by frequency, and propose 2 or 3 as **primary**, differing in action or target. A task the data can only partly answer is not primary unless the user says so.

Interview the user as [interview.md](../viz-domain/references/interview.md) describes on: the primaries, each real-need revision, ambiguous words, and partly answerable tasks. Read each primary back in the user's domain words ("so you want to find the stations that run empty most often, then see at what hour").

Done when the primaries and every doubt are confirmed or recorded assumed.

## 4. Consistency check

Go through the checklist in section 4 of the template, fixing the tasks or the data card until every box holds or carries a stated exception. Fix the card in place, only by adding (a derived attribute a task needs, marked assumed if unconfirmed); changing or removing what it says is left to `viz-iterate`.

## 5. Write

Fill every section of the template into `docs/visualization/task-abstraction.md`. Run the [upstream-fit check](../viz-domain/references/visualization-blocks.md#the-upstream-fit-check) and record it in the doc's **Upstream-fit** section.

Finish with one line per primary task, what the real-need checks changed, and any question the data cannot answer. Assumptions and closing questions follow "If the user can't answer now" in [interview.md](../viz-domain/references/interview.md): at most three questions, none if the user said not to ask.

Reread the doc as [the cold-read check](../viz-domain/references/visualization-blocks.md#the-cold-read-check) says. Only if the user called this skill directly, name the next step, `viz-encoding`.
