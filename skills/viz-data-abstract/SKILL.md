---
name: viz-data-abstract
description: >-
  Data abstraction: dataset type, items, keys, attribute types, derived attributes and quality issues. Use after viz-domain and before choosing a chart, or when the user asks what kind of data they have.
---

**Block 2**, the data half ("What?") of [visualization-blocks.md](../viz-domain/references/visualization-blocks.md): describe the **dataset type(s)**, the **items** and each **attribute**'s type. Types follow **semantics**, never storage: `"5k"` is a string but ordinal; a ZIP code is an integer but categorical. Charts, marks and colours wait for `viz-encoding`.

Use the vocabulary of [data-types.md](references/data-types.md) only (attribute, not column; data model, not storage type; dataset type, data type and attribute type are three different things), with visual summaries [summary_data_types.png](assets/summary_data_types.png) and [summary_dataset_types.png](assets/summary_dataset_types.png).

## 1. Ground

Read `docs/visualization/domain-situation.md` (stakeholders, questions, data); run `viz-domain` first if it is absent. Identify the dataset it concerns, possibly several files, looking in the project root (the cwd if it holds `docs/visualization/`, otherwise the data file's folder) if the user didn't name it.

Done when the file(s) are named and the stakeholders' questions are known.

## 2. Profile

Never read the dataset into context. Write a small Python script (pandas or the standard library) that answers [the template](references/data-abstraction-template.md)'s fields, run it, and read its output: counts, ranges and at most a few example rows.

- per file: the item, item count, attribute count, file size on disk, and which data types it has (attributes, links, positions, grids)
- per attribute: data model, nulls, distinct count, range or top values
- key candidates: simple and compound attributes, tested for uniqueness on **all** rows; print the duplicate count
- links between files: join attributes, match rate, unmatched ids
- missing values: every encoding (empty, `NA`, `null`, `-99`, `0`, `"unknown"`) and its count per attribute
- implausible or impossible values: negatives where impossible, end before start, coordinates out of range, outliers
- inconsistent units or number formats: decimal comma vs point, mixed date formats, mixed units in one attribute
- labels against measurements: cross-tabulate a categorical label with the measured attribute it describes (a status with a count, a grade with a score), so contradictions show (stations marked "empty" with bikes docked)
- drift over time: counts per category and value ranges per year or period; a sudden jump usually means the recording method changed, not the world, and a label that drifts can't be compared across periods
- hierarchies, 1:1 code/label pairs, constant attributes
- links, positions, grids, when the dataset type has them

Read every metadata file (README, codebook, schema) in full. If the project has none but the data comes from a known public source (a named package, portal or agency), read that source's documentation and the script that produced the file, if public; record its URL under Metadata. Tag each fact with its source: `D` if the script showed it, `M` if the metadata states it.

Done when each template field is answered or listed as a doubt.

## 3. Grill

Interview the user on the doubts as in [interview.md](../viz-domain/references/interview.md). The stakeholders' questions decide which readings matter (temperature can be quantitative, ordinal or categorical, depending on the task). Cover:

- **Dataset type**: every dataset type the data can be read as (a table of trips is also a network of stations), which one to visualize, and the transformation to get there.
- **Item and key**: what one item (row, node, cell) is in each file, how files link, whether the key is unambiguous (unique by meaning).
- **Attributes**: meaning, unit or order the script and metadata could not settle.
- **Keep, derive, drop**: which attributes the questions need, which derived attributes they need (formula and raw inputs), and one reason for each dropped one. Every derived count or sum gets its **base** (raw, per base or share), and every aggregate a question reads gets its **aggregate check** against the item-level rows, run with the profile script ([data-types.md §8](references/data-types.md#8-from-raw-to-visualized-data)). A base the question leaves ambiguous ("busiest station": most trips, or most trips per dock?) is asked, with a recommendation.
- **Data issues**: for each finding, the handling: filter, impute, flag, or keep and show.

Done when every attribute and issue is **clear**, **confirmed** by the user, or recorded **assumed** with a best guess. No doubts: skip this step.

## 4. Write

Fill [data-abstraction-template.md](references/data-abstraction-template.md) into `docs/visualization/data-abstraction.md`. Every section is filled; write "none" rather than leaving one out.

- **Size** covers raw and kept items × attributes and the size as loaded in the browser, after the transformation and in the shipped format. Above ~10 MB, say what aggregation or format change brings it down.
- **Attributes** lists kept attributes only, raw and derived. Attribute type is exactly categorical, ordinal or quantitative; nuance goes in Meaning. Ordering direction is `—` for categorical.
- **Derived attributes** each have their Base and Aggregate check filled (`—` where it is not a count, sum or aggregate).
- **Dropped attributes** each have their attribute type and one reason. Kept plus dropped equals all raw attributes, and every raw attribute has a type: a later question may need it back.
- **Data issues** has a row for each check, even when nothing was found, plus a row for any other finding.
- Answers the user gave or confirmed, and settled facts from a confirmed doc, go into **Decisions** (D1, D2, …); a guess goes into **Assumptions** (O1, O2, …, with the best guess used) only when the user can't or won't answer. Cite them in the attribute's confidence (`confirmed (D1)`, `assumed (O1)`).

Run the [upstream-fit check](../viz-domain/references/visualization-blocks.md#the-upstream-fit-check) and record it in **Upstream-fit**; a failure belongs to the outer block: reopen it with `viz-iterate`.

Finish with the visualized dataset type, the attribute count per type, the issues and their handling, and the assumptions. Called directly, also run the [cold-read check](../viz-domain/references/visualization-blocks.md#the-cold-read-check) with `viz-task-abstract` as the next block, and end by naming it, [after `/clear`](../viz-domain/references/visualization-blocks.md#a-fresh-conversation-per-stage).
