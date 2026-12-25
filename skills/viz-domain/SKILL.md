---
name: viz-domain
description: >-
  Domain situation for a visualization: interview the user on who it is for and what it should answer. Use at the start of a visualization project, or when the audience or question is unclear or wrong.
---

Establish the **domain situation** (block 1) in the users' own terms, in `docs/visualization/domain-situation.md`, from [domain-situation-template.md](references/domain-situation-template.md).

**The domain test.** Ask only what the user could answer without knowing anything about visualization. Everything else (abstract types and tasks, charts, layout, interaction, tooling, deadline) is **deferred**: one line under Deferred, then back to the domain. A chart request ("a bar chart of sales by region") gets the question behind it ("what do you want to find out?").

## 1. Ground

Fix the project root ([Files on disk](references/visualization-blocks.md#files-on-disk)). Read the user's words, README, docs and enough of the data to ask better questions; full profiling is `viz-data-abstract`'s. What a field *means to the users* comes from them: turn what you read into questions ("do you trust `status`, or go by the bike count?").

Done when every template field is filled or listed as a gap.

## 2. Grill

Interview the user on the gaps as in [interview.md](references/interview.md). Recommended answers are claims about their domain, never about a visualization. Pin vague answers to a concrete case ("the last time this happened", "what do you do today") and overloaded terms to one meaning, recorded under Domain definitions.

The design tree, each node unblocking the next:

1. **Problem:** what goes wrong today, why now, what changes if solved.
2. **Target users:** one primary user group as a concrete role ("a transit planner at the city of Heilbronn"); audience, decision makers and data owners are supporting rows. Each S row gets a **persona**, one specific person (real if the user knows one, else proposed and marked assumed), including the tool they are in at the moment of use. "A data analyst" is not a persona: ask "who last asked you this, and what were they doing?"
3. **Tasks:** what each stakeholder wants to accomplish, and the decision that follows.
4. **Questions:** the user's own, in their words ("which region lost customers last quarter?"); ask for the last real one they tried to answer. Propose more, marked **assumed**, only as far as they serve the same decision, up to five in total. Each gets:
   - **Real need:** what the user will do with the answer. A stated request ("a map of stations") often hides another task ("find when stations run empty"), and the task abstraction checks against the need.
   - **Source:** dataset documentation, a real stakeholder, published use of the data, or **assumed**.
   - A place in one story: each answer leads to the next question.
5. **Data:** what each file, table and field means to the users, units and codes, origin, known gaps and errors, needed transformations, who can explain it; other resources (people, systems, documentation). Per question: available, partial or missing.

Done when every node is covered and every question has a real need, a source and a data status.

## 3. Confirm

Summarize who, tasks, questions and data in a few lines; wait for the user's confirmation before writing.

## 4. Write

Fill the template. Figures about the data follow the [figures rule](references/visualization-blocks.md#the-upstream-fit-check). Then reread the doc per [the cold-read check](references/visualization-blocks.md#the-cold-read-check).

Done when every stakeholder has a persona, every question a real need and a source, and every answer is a D or O row.

Finish with the primary persona in a sentence, the question story, and which questions lack data. Called directly, end by naming `viz-data-abstract`, [after `/clear`](references/visualization-blocks.md#a-fresh-conversation-per-stage).
