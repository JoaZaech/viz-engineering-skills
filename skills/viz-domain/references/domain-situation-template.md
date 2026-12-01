# Domain situation: <project name>

| | |
|---|---|
| **Date** | <YYYY-MM-DD> |
| **Status** | <confirmed by user / draft: n open questions, see docs/questions-for-user.md> |

## 1. Overview

| | |
|---|---|
| **Problem** | <what problem needs to be addressed, in one or two sentences> |
| **Data** | <what data exists, as described by the user: `<path>`, what it means to them, their conventions, known gaps, needed transformations> |
| **Resources** | <existing people, systems or documentation in the domain beyond the data, or none> |

**Domain definitions**
- **<term>:** <the one meaning the users give it, or "none" if no term needed pinning down>

## 2. Target users

One primary user group as a concrete role; supporting stakeholders (audience, decision maker, data owner) only if they exist.

| # | Who | Role | Knowledge | Context of use |
|---|---|---|---|---|
| S1 | <concrete role, e.g. a transit planner at the city of Heilbronn> | <primary user> | <what they already know about the subject: expertise, terms, charts they read> | <the situation they face the problem in: when, alone or with others> |

**Personas**

One persona per S row: a specific person who stands for that stakeholder, not a job title. If the user knows a real person, use them (first name only); otherwise build one from the interview and mark the source as assumed.

| # | Name, role | Day-to-day work | Moment of use | Goal and decision | Today without it | Source |
|---|---|---|---|---|---|---|
| S1 | <e.g. Maria, dispatcher for the Heilbronn bike-share operator, 6 years on the job> | <what they actually do, in their terms: the routine this visualization has to fit into> | <the last or typical occasion: when, where, which device, how much time, alone or with others> | <what they want out of it and which action follows> | <what they do now instead, and what is painful about it> | <real person / stakeholder / assumed> |

## 3. Tasks

| # | Stakeholder | Task |
|---|---|---|
| T1 | S1 | <what they want to accomplish, in domain terms> |

## 4. Questions to answer

At least 5, in the users' words, in story order: the answer to one leads to the next.

| # | Question | Real need | Source | Data |
|---|---|---|---|---|
| Q1 | <question the visualization must answer, as the user would say it> | <what the user will do with the answer> | <documentation / stakeholder / published use / assumed> | <attributes or dataset needed: available / partial / missing> |

**Story:** <one or two sentences on how the questions lead into each other>

## 5. Decisions

Answers the user gave or confirmed. A guess you made goes under Open questions instead.

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | <S1 / T1 / Q1 / data> | <question asked in the interview> | <answer> | <consequence for the design> |

**Deferred to later blocks:** <downstream topics the user raised (encoding, interaction, deliverable, deadline), or none>

## 6. Open questions

Questions still waiting for the user. Each has the best guess this doc uses until then; when answered, it moves to Decisions.

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | <S1 / T1 / Q1 / data> | <question> | <guess> | <user / stakeholder / data owner> |

## 7. Changes

The domain situation is a working document: when a later block shows a question or user was wrong, keep the first version and log the change.

| Date | What changed | Why (evidence) |
|---|---|---|
| <YYYY-MM-DD> | <first version> | <—> |
