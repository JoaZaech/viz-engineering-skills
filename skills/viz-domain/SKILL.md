---
name: viz-domain
description: >-
  Domain situation (Munzner's first block): interview the user about the target users, their goal, at least 5 domain questions with the real need behind each, and the data, before any visualization is designed. Use at the start of a visualization project, or when asked who a visualization is for or what it should answer.
---

Establish the **domain situation**: who the visualization is for, what they need to do, which questions it must answer, and what data exists, in the users' own terms. Abstract types and tasks belong to `viz-data-abstract`.

Output: [domain-situation-template.md](references/domain-situation-template.md). You are in **block 1, Domain situation** of [visualization-blocks.md](references/visualization-blocks.md) ([diagram](assets/levels-of-viz-design.png)); check it when unsure whether a topic belongs to this block or a later one.

## The domain test

Ask only what passes: _could the user answer this without knowing anything about visualization?_ What fails is **deferred** to a later block: attribute and dataset types, abstract tasks, chart types, marks, colors, layout, interaction, format, framework, hosting, performance, deadline.

When the user drifts, return to the domain and record the drift under Deferred in one line. A chart request ("a bar chart of sales by region") gets the question behind it ("what do you want to find out?").

## 1. Ground

Fix the **project root** first ([Files on disk](references/visualization-blocks.md#files-on-disk): the cwd if it already holds `docs/visualization/`, otherwise the dataset's folder), work from it and say which folder it is. Then read what the user already said, plus README and docs if present. List the data files and look at them as far as it helps you ask better questions (the columns, the period, a few rows). What a field *means to the users* still comes from them: turn what you read into questions ("is `weather` something you trust, or do you go by the rain amount?"), not into answers. The full profile belongs to `viz-data-abstract`. Fill the template with what is settled; list the rest as gaps.

Done when every template field is filled or listed as a gap.

## 2. Grill

Interview the user on the gaps as described in [interview.md](references/interview.md): rounds, numbered questions, a recommended answer for each. Three rules from this block override or sharpen it:

- **Read the facts, ask for the meaning.** Look up what the files, README and docs can answer (columns, period, units); ask the user what the fields mean to them, which ones matter and what they trust.
- **Recommended answers are claims about the user's domain** that they can confirm or correct. Never recommend a visualization.
- **Pin vague answers to a concrete case**: "the last time this happened", "what do you do today". Pin vague or overloaded terms too ("renewable" meaning two things): settle one meaning and record it under Domain definitions.

The design tree, root first. Each node unblocks the next:

1. **Problem**: what goes wrong today, why now, what changes if solved.
2. **Target users**: one concrete role ("a transit planner at the city of Heilbronn"), not "everyone interested in X". Settle one primary user group: a different stakeholder per question splits the design into unrelated charts later. Audience, decision makers and data owners can be added as supporting rows. For each: role, what they already know (terms, charts they read), when and where they face the problem. Then derive a **persona** for each stakeholder (primary and supporting): one specific person per S row (a real one if the user knows them) with their day-to-day work, the concrete moment they use the visualization, the application or tool they are in at that moment (an existing product, a spreadsheet, nothing yet), the decision that follows and what they do today. "A journalist" or "a data analyst" is not a persona: ask "who is the last person who asked you this, and what were they doing at that moment?" Without a real person, propose one from the answers and label it assumed.
3. **Tasks**: what each stakeholder wants to accomplish, and which decision or action follows.
4. **Questions**: at least 5 that the target users would ask, in their words ("which region lost customers last quarter?"), before anyone thinks about charts. Ask for the last real question they tried to answer. For each question:
   - **Real need**: one sentence on what the user will do with the answer. A stated request ("show me a map of stations") often hides a different task ("find out when stations run empty"), and the real need is what the task abstraction checks against.
   - **Source**: dataset documentation, a real stakeholder, published use of the data, or **assumed**. Assumed questions are allowed when labelled.
   - Order the questions so they tell one story: the same users pursue one goal, and the answer to one question leads to the next (first find the stations that run empty, then when, then compare them with nearby stations).
5. **Data**: what each file, table and field means to the users; their units, codes and names; where it comes from; known gaps and errors; what must be transformed before use; who can explain it. For each question: is the data available, partial or missing? Also existing resources: people, systems, documentation.

Done when every node is covered, there are at least 5 questions with a real need and a source each, and every question is marked data available, partial or missing.

## 3. Confirm

Summarize the understanding in a few lines (who, tasks, questions, data) and ask the user to confirm it.

Done when the user confirms; wait for that before writing. If the user can't answer now, don't wait: follow "If the user can't answer now" in [interview.md](references/interview.md) and write the doc as a draft.

## 4. Write

Fill the template into `docs/visualization/domain-situation.md`:

- One S row for the primary target users (plus supporting rows if any) each with its persona, one T row per task, one Q row per question with its real need, source and the data needed (or marked missing), in story order.
- Every answer the user gave or confirmed is a D row (D1, D2, ...: about, question, answer, consequence); an O row under Assumptions exists only for an unattended run or a question the user deferred, never for something an attended run could have asked, as defined in [interview.md](references/interview.md).
- Every defined term goes under Domain definitions; every deferred item under Deferred.

Done when the target users are one concrete role and a specific persona for every stakeholder, every question has a real need and a source, and every grill answer is a D row (an O row only when unattended or deferred).

Finish with the primary persona in one sentence, the questions as the story they tell, and the questions with missing data.

**If the user called this skill directly, run the [cold-read check](references/visualization-blocks.md#the-cold-read-check)** with `viz-data-abstract` as the next block.

**You are here → what to do next.** The domain situation is written to `docs/visualization/domain-situation.md`. Next: run **`viz-data-abstract`** to type the data, in a fresh session if you like (`/clear`: the doc carries everything), or say "keep going" to continue here. (Print this note only when the user called this skill directly; when a conductor or another skill runs it as a step, skip it.)
