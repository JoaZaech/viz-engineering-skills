---
name: viz-data-abstract
description: >-
  Data abstraction (Munzner's "What?"): identify and describe a dataset's type(s), items, keys, attributes and their types, derived and dropped attributes, data-quality issues and assumptions. Use as the data half of block 2 in the viz suite (after viz-domain, before viz-task-abstract), or when the user asks what kind of data they have before choosing a visualization.
---

Describe the dataset in abstract terms: its **dataset type(s)**, its **items**, and each **attribute**'s type. Types follow **semantics**, never storage: `"5k"` is a string but ordinal; a ZIP code is an integer but categorical.

You are in **block 2, Data/task abstraction** (the data part, "What?") of [visualization-blocks.md](../viz-domain/references/visualization-blocks.md). It needs block 1 (`viz-domain`) done; topics from later blocks (charts, marks, colors) are deferred to `viz-encoding`.

Vocabulary and allowed values: [data-types.md](references/data-types.md), with visual summaries [summary_data_types.png](assets/summary_data_types.png) and [summary_dataset_types.png](assets/summary_dataset_types.png). Use its terms only (attribute, not column; data model, not storage type; dataset type, data type and attribute type are three different things). Output format: [data-abstraction-template.md](references/data-abstraction-template.md). Every template section must be filled; write "none" rather than leaving one out.

## 1. Ground

Read the domain situation (stakeholders, questions, data) from `docs/visualization/domain-situation.md`; if absent, run `viz-domain` first. Identify the dataset it concerns, which may be several files, looking in the project root (the cwd if it holds `docs/visualization/`, otherwise the folder the data file sits in) if the user didn't name it.

Done when the file(s) are named and the stakeholders' questions are known.

## 2. Profile

Never read the dataset into context. Write a small Python script (pandas or the standard library) that answers the template's fields for this dataset, run it, and read its output. It prints counts, ranges and at most a few example rows:

- per file: the item, item count, attribute count, file size on disk, and which data types it has (attributes, links, positions, grids)
- per attribute: data model, nulls, distinct count, range or top values
- key candidates: simple and compound attributes, tested for uniqueness on **all** rows; print the duplicate count
- links between files: join attributes, match rate, unmatched ids
- missing values: every encoding (empty, `NA`, `null`, `-99`, `0`, `"unknown"`) and its count per attribute
- implausible or impossible values: negatives where impossible, end before start, coordinates out of range, outliers
- inconsistent units or number formats: decimal comma vs point, mixed date formats, mixed units in one attribute
- labels against measurements: a categorical label that describes a measured attribute (a weather label next to precipitation, a status next to a count) is cross-tabulated with it, so contradictions show (days labelled "rain" with 0 mm)
- drift over time: counts per category and value ranges per year or period; a sudden jump usually means the recording method changed, not the world, and a label that drifts can't be compared across periods
- hierarchies, 1:1 code/label pairs, constant attributes
- links, positions, grids, when the dataset type has them

Read every metadata file (README, codebook, schema) in full. If the project has none but the data comes from a known public source (a named package, portal or agency), read that source's documentation and the script that produced the file, if public; record its URL under Metadata. It often settles units and the meaning of labels that no profile can. Tag each fact you record with its source: `D` if the script showed it, `M` if the metadata states it.

Fill what the output and metadata settle. Done when each template field is answered or listed as a doubt.

## 3. Grill

Interview the user on the doubts as described in [interview.md](../viz-domain/references/interview.md): rounds, numbered questions, a recommended answer for each. Look up facts yourself; ask only about meaning and intent. The stakeholders' questions decide which readings matter (temperature can be quantitative, ordinal or categorical, depending on the task). Cover:

- **Dataset type**: every dataset type the data can be read as (a table of trips is also a network of stations), which one to visualize, and the transformation to get there.
- **Item and key**: what one item (row, node, cell) is in each file, how files link, whether the key is unambiguous (unique by meaning).
- **Attributes**: meaning, unit or order the script and metadata could not settle.
- **Keep, derive, drop**: which attributes the questions need, which derived attributes they need (formula and raw inputs), and one reason for each dropped attribute. Every derived count or sum gets its **base** (raw, per base or share), and every aggregate a question reads gets its **aggregate check** against the item-level rows, run with the profile script ([data-types.md §8](references/data-types.md#8-from-raw-to-visualized-data)). A base the question leaves ambiguous ("busiest station": most trips, or most trips per dock?) is asked, with a recommendation.
- **Data issues**: for each finding, the handling: filter, impute, flag, or keep and show.

Done when every attribute and issue is **clear**, **confirmed** by the user (attended), or recorded **assumed** with a best guess (unattended, or deferred by the user). No doubts: skip this step.

## 4. Write

Fill [data-abstraction-template.md](references/data-abstraction-template.md) into `docs/visualization/data-abstraction.md`:

- **Size** covers raw and kept items × attributes and the size as loaded in the browser, after the transformation and in the shipped format. If it is above ~10 MB, say what aggregation or format change brings it down.
- The **Attributes** table lists kept attributes only, raw and derived. Attribute type is exactly one of categorical, ordinal or quantitative; nuance goes in Meaning. Ordering direction is `—` for categorical.
- Every derived attribute in **Derived attributes** has its Base and its Aggregate check filled (`—` where it is not a count, sum or aggregate).
- Every dropped attribute appears in **Dropped attributes** with its attribute type and one reason. Kept plus dropped equals all raw attributes, and every raw attribute has a type: dropping is a decision about the questions, and a later question may need it back.
- **Data issues** has a row for each check, even when nothing was found, plus a row for any other finding.
- Answers the user gave or confirmed, and settled facts from a confirmed doc, go into **Decisions** (D1, D2, …); a guess goes into **Assumptions** (O1, O2, …, with the best guess used) only for an unattended run or a question the user deferred; attended, ask it, as defined in [interview.md](../viz-domain/references/interview.md). Cite them in the attribute's confidence (`confirmed (D1)`, `assumed (O1)`).

Finish with the visualized dataset type, the attribute count per type, the issues and their handling, and the assumptions.

**Before you leave this block, run the [upstream-fit check](../viz-domain/references/visualization-blocks.md#the-upstream-fit-check)** on what you wrote: does it still serve the outer block that exists — the domain question, the real need and the persona (`docs/visualization/domain-situation.md`)? Record the answer in the doc's **Upstream-fit** section. If it fails, the fault is in that outer block: re-open it with `viz-iterate`, don't patch it here.

**If the user called this skill directly, run the [cold-read check](../viz-domain/references/visualization-blocks.md#the-cold-read-check)** with `viz-task-abstract` as the next block.

**You are here → what to do next.** The data abstraction is written to `docs/visualization/data-abstraction.md`. Next: run **`viz-task-abstract`**, the other half of this block, in a fresh session if you like (`/clear`: the docs carry everything), or say "keep going" to continue here. (Print this note only when the user called this skill directly; when a conductor or another skill runs it as a step, skip it.)
