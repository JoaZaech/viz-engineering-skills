# Visualization Blocks

A **block** is a concrete design decision at one level of the hierarchy below. A wrong choice at any level propagates to every level nested inside it (threat: the design can be wrong at any level).

Tamara Munzner process in general cuts three questions: 
1. What? (Data abstraction)
2. Why? (Task abstraction)
3. How? (Idiom and Visual encoding)

## Hierarchy

Four nested blocks. Each inner block is a subset of the block immediately surrounding it. Work outside-in.

1. [Domain situation](#1-domain-situation)
   1. [Data/task abstraction](#2-datatask-abstraction)
      1. [Visual encoding/interaction idiom](#3-visual-encodinginteraction-idiom)
         1. [Algorithm](#4-algorithm)

> **Read this PNG with your Read tool as you use this file.** The hierarchy and table here transcribe its content, but open the figure too: the nesting it shows is easier to grasp from the picture.

![Nested levels of visualization design: domain situation, data/task abstraction, visual encoding/interaction idiom, algorithm](../assets/levels-of-viz-design.png)

## Where am I?

Each block has a skill. Find the skill you are running, do only that block's work, then hand off to the next.

| Block | Skill | Answers | Output | Next |
|---|---|---|---|---|
| [1. Domain situation](#1-domain-situation) | `viz-domain` | Who? What do they need? | `docs/domain-situation.md` | `viz-data-abstract` |
| [2. Data/task abstraction](#2-datatask-abstraction) | `viz-data-abstract` (data part) | What? | `docs/data-abstraction.md` | `viz-task-abstract` |
| [2. Data/task abstraction](#2-datatask-abstraction) | `viz-task-abstract` (task part) | Why? | `docs/task-abstraction.md` | `viz-encoding` |
| [3. Visual encoding/interaction idiom](#3-visual-encodinginteraction-idiom) | `viz-encoding` (visual encoding) | How is each view drawn? | `docs/encoding.md`, `docs/encoding-sketches.html`, `docs/colors.md` | `viz-idiom` |
| [3. Visual encoding/interaction idiom](#3-visual-encodinginteraction-idiom) | `viz-idiom` (interaction idiom, multiple views) | How do you interact, and how do views connect? | `docs/idioms.md` | `viz-prototype` |
| [4. Algorithm](#4-algorithm) | none yet | How to render? | | |
| [1. Domain situation](#1-domain-situation) (downstream validation) | `viz-integrate` | Where does it live in the product? Does it fit the workflow? | `app/<name>/index.html` + `decisions.md` | |

The last row runs **inside-out**: once the idioms exist (block 3), `viz-integrate` carries them back to the block-1 domain situation — the persona's moment of use, the decision that follows, the application they already work in — and places them on real screens in a flow. This is the domain situation's **downstream validation** (does the design fit the workflow and get adopted?), which can only be checked once the inner blocks are built.

A topic that belongs to an outer block, but was never settled, sends you back to that block's skill. A topic that belongs to an inner block is deferred: record it, don't decide it.

## Attended or autonomous

The suite runs either way, and the user chooses once for the whole workflow:
- **Guided (attended)** — the user wants to be walked through it: each skill grills them, waits for answers, and confirms the summary before writing its doc.
- **Autonomous** — the user says "go autonomously": each skill answers its own questions from the data and its judgement, marks every such call **assumed**, and writes its doc without stopping, so the whole chain runs block to block end to end. `viz-auto` is the autonomous entry for the whole chain, from the data to the running application; `viz-prototype` alone runs blocks 1–3 in one go and stops at designs to choose from.

The mechanics of both — rounds, recommended answers, **D rows** vs **O rows**, the draft fallback — are one shared contract in [interview.md](interview.md). Carry the chosen mode through every block; in autonomous mode the user reviews the O rows afterwards instead of answering up front.

## Files on disk

One project, one tree. Every skill writes into this layout; none invents its own paths.

```
project/
  docs/                      # the specs: one per block, plus the shared contracts
    domain-situation.md        # block 1             (viz-domain)
    data-abstraction.md        # block 2, data       (viz-data-abstract)
    task-abstraction.md        # block 2, task       (viz-task-abstract)
    encoding.md                # block 3, encoding   (viz-encoding)
    encoding-sketches.html     #   its rendered alternatives
    idioms.md                  # block 3, idiom      (viz-idiom)
    colors.md                  # project-wide colour source (viz-encoding step 6)
    shared-encoding.md         # cross-question contract, multi-question only
    progress.md                # generated tracker — do not edit by hand
  prototypes/                # disposable pictures to react to (viz-prototype)
    <question>/
      index.html               # the 5 static designs
      interactive.html         # round 2: the chosen design's idioms
      decisions.md             # the record for this question
      decisions.html           # generated from decisions.md
      feedback.md              # the user's ratings, written by the feedback pill
    compare.html               # generated cross-question overview
    index.html                 # generated hub
    link.html                  # round 3: linked across questions
  app/                       # the shipped application (viz-integrate)
    <name>/
      index.html
      decisions.md
```

**Authored vs generated.** `progress.md`, `decisions.html`, `compare.html`, `prototypes/index.html` and each `feedback.md` are rebuilt by the skills or the feedback pill — never hand-edit them. Everything else is authored. A question's feedback lives beside its prototype in `prototypes/<question>/feedback.md`, not in `docs/`, so one question's whole record (designs, decisions, ratings) sits in one folder.

## The progress tracker (`docs/progress.md`)

`docs/progress.md` is the live, per-project answer to "where am I?": which blocks are done, which are stale, and what runs next. It serves both the agent (self-location, so it never re-runs a settled block or skips a prerequisite) and the user (one overview of every block and its headline decision). **Every skill that writes a block doc regenerates it as its final step** — `viz-domain`, `viz-data-abstract`, `viz-task-abstract`, `viz-encoding`, `viz-idiom`, and `viz-prototype`, `viz-integrate`, `viz-iterate` when they touch block docs.

**Regenerate, never patch.** Rebuild the whole file from the filesystem each time, so a skipped block, a hand edit or a `viz-iterate` re-run self-corrects on the next write. The file is derived state — mark it do-not-edit-by-hand.

**How to build it:**

1. **Scan** `docs/` for each block's doc, in block order:

   | # | Block | Skill | Doc (ground truth) |
   |---|---|---|---|
   | 1 | Domain situation | `viz-domain` | `docs/domain-situation.md` |
   | 2 | Data abstraction | `viz-data-abstract` | `docs/data-abstraction.md` |
   | 3 | Task abstraction | `viz-task-abstract` | `docs/task-abstraction.md` |
   | 4 | Encoding | `viz-encoding` | `docs/encoding.md` |
   | 5 | Idiom | `viz-idiom` | `docs/idioms.md` |
   | 6 | Prototype | `viz-prototype` | any `prototypes/<name>/index.html` |
   | 7 | Integrate | `viz-integrate` | any `app/<name>/index.html` |

2. **Status per block:**
   - **not started** (⬜) — doc missing or empty.
   - **done** (✅) — doc exists and no upstream doc is newer than it.
   - **stale** (⚠️) — doc exists but some **upstream** block's doc has a newer mtime (an earlier block was redone after this one). `ls -l --time-style=+%s docs/*.md` or `stat` gives the mtimes; compare each block's mtime against the newest mtime among all blocks before it.
   - **next** (▶️) — the first **not started** block whose prerequisites are all done.

3. **Headline per done/stale block:** one line — the block's key decision, the same summary the skill reports when it finishes (e.g. "Encoding: grouped bars over scatter"); when regenerating from an existing doc you didn't just write, take the doc's lead/summary line.

4. **Write `docs/progress.md`** in this shape:

   ````markdown
   # Progress

   <!-- Regenerated from docs/ by the viz block skills. Do not edit by hand. -->

   <!-- stale callout here, only when a block is stale (see below) -->

   ```mermaid
   flowchart TD
     B1[1 Domain ✅] --> B2[2 Data ✅] --> B3[2 Task ⚠️] --> B4[3 Encoding ⬜] --> B5[3 Idiom ⬜] --> B6[Prototype ⬜] --> B7[Integrate ⬜]
   ```

   | Block | Skill | Status | Headline | Doc |
   |---|---|---|---|---|
   | 1 Domain | `viz-domain` | ✅ done | <headline> | [domain-situation.md](domain-situation.md) |
   | … | | | | |
   ````

5. **Stale callout** — when any block is stale, put this at the top, worded as a directive the agent carries out on its own (and that reads as a prompt to the user):

   > ⚠️ **Stale: `encoding`.** `task-abstraction.md` changed after it. Re-run `viz-encoding` and every block after it. An agent running autonomously should do this now via `viz-iterate`, not ask.

## Validating a block

Each block can be analyzed separately, in two ways:

- **Immediate validation**: validate as soon as the decision is made.
- **Downstream validation**: requires the remaining inner levels to be built first.

---

## 1. Domain situation

**Decides:** who the visualization is for and what they need.

- Who are the stakeholders?
- What are their questions and tasks?
- What is their data? What conventions do they use, and how can the data be transformed or used?

**Outcome:**
- A detailed set of the users' questions and tasks.
- A collection of data that is understood in detail.

This block later links tasks → data → design, so the result is useful, trustworthy and deployable.

**Skill:** `viz-domain` · Reference: [domain-situation-template.md](domain-situation-template.md)

**Feeds into:** [Data/task abstraction](#2-datatask-abstraction)

## 2. Data/task abstraction

**Decides:** how domain-specific questions and data translate into abstract, domain-independent terms.

- **Task blocks are identified.** Domain tasks sometimes map directly to abstract visualization tasks (e.g. *compare*, *summarize*).
- **Data blocks are designed.** Sometimes it must be checked whether an abstract task is suitable for the domain situation.

**Skill:** `viz-data-abstract` for the data ("What?") · Reference: [data-types.md](../../viz-data-abstract/references/data-types.md). `viz-task-abstract` for the task ("Why?") · Reference: [task-types.md](../../viz-task-abstract/references/task-types.md). Data and tasks inform each other: a task can need a derived attribute, and the data limits which tasks are possible.

**Inside:** [Domain situation](#1-domain-situation) · **Feeds into:** [Visual encoding/interaction idiom](#3-visual-encodinginteraction-idiom)

## 3. Visual encoding/interaction idiom

**Decides:** the visualization idiom. Each block represents one idiom.

- **Visual encoding**: what users see.
- **Interaction**: how users can manipulate what they see.

**Outcome:** design decisions on visual encoding and interaction.

**Skill:** `viz-encoding` for the visual encoding of each view (Reference: [marks-channels.md](../../viz-encoding/references/marks-channels.md)); `viz-idiom` for the interaction idiom — manipulate, facet, reduce (Reference: [handling-complexity.md](../../viz-idiom/references/handling-complexity.md)), written to `docs/idioms.md`; `viz-integrate` then builds those idioms, combines the views (overview first, then drill-down and details on demand) and ships them into the application.

**Inside:** [Data/task abstraction](#2-datatask-abstraction) · **Feeds into:** [Algorithm](#4-algorithm)

## 4. Algorithm

**Decides:** how to render the visualization. Each block represents one rendering design decision.

- Keep idiom design separate from implementation.
- Some idioms may not be feasible at the algorithm level; if so, revisit [Visual encoding/interaction idiom](#3-visual-encodinginteraction-idiom).

**Inside:** [Visual encoding/interaction idiom](#3-visual-encodinginteraction-idiom)
