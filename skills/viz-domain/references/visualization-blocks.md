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
| [3. Visual encoding/interaction idiom](#3-visual-encodinginteraction-idiom) | `viz-encoding` (both halves, in two phases: visual encoding first, then interaction idiom) | How is each view drawn, and how do you interact with it? | `docs/encoding.md`, `docs/encoding-sketches.html`, `docs/colors.md`, `docs/idioms.md` | `viz-prototype` |
| [4. Algorithm](#4-algorithm) | **deferred** — not yet handled | How to render? | | |
| [1. Domain situation](#1-domain-situation) (downstream validation) | `viz-integrate` | Where does it live in the product? Does it fit the workflow? | `app/<name>/` (React + D3, built to `dist/index.html`) + `decisions.md` | |

The last row runs **inside-out**: once the idioms exist (block 3), `viz-integrate` carries them back to the block-1 domain situation — the persona's moment of use, the decision that follows, the application they already work in — and places them on real screens in a flow. This is the domain situation's **downstream validation** (does the design fit the workflow and get adopted?), which can only be checked once the inner blocks are built.

A topic that belongs to an outer block, but was never settled, sends you back to that block's skill. A topic that belongs to an inner block is deferred: record it, don't decide it.

## How much the suite pauses: one dial, three positions

The suite is **one pipeline** with **one dial** — how often it stops to ask the user. It is not three separate workflows; the entry points below are just preset positions of the same dial. The positions, from most to least human-in-the-loop:

- **Pause every block (guided / "walk me through it")** — each block skill grills the user, waits, and confirms its summary before writing its doc. Reached by calling a block skill directly, or by asking to be walked through it. This is the full engineering mode: you drive block by block and the skill tells you what to run next at every stop.
- **Pause once at the abstraction boundary (the default)** — for a request that names no mode (e.g. "here's `data.csv`, show me options"), the suite confirms the two outer, cheapest-to-correct levels **once** — the target user and the primary tasks — then runs autonomously through encoding, idiom and the designs. This is the default for `viz-prototype`: one short gate, not a full interview, so the human still owns *what matters* before any tokens go on 5×N designs.
- **Never pause (full auto)** — `viz-auto` runs the whole chain from data to a running application without asking anything; each judgement call is marked **assumed** for review afterwards, collected in `docs/questions-for-user.md`. The one question it may still ask is which dataset.

The mechanics are one shared contract in [interview.md](interview.md): rounds, recommended answers, **D rows** vs **O rows**, and the draft fallback that any autonomous stretch uses. Whichever position is in force, carry it through every block; where the suite runs autonomously the user reviews the O rows afterwards instead of answering up front.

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
    idioms.md                  # block 3, idiom      (viz-encoding, idiom phase)
    colors.md                  # project-wide colour source (viz-encoding step 6)
    shared-encoding.md         # cross-question contract, multi-question only
  prototypes/                # disposable pictures to react to (viz-prototype)
    <question>/
      index.html               # the 5 static designs
      interactive.html         # round 2: the chosen design's idioms
      decisions.md             # the record for this question
      decisions.html           # generated from decisions.md
      feedback.md              # the user's ratings, written by the feedback pill
    compare.html               # generated cross-question overview
    index.html                 # generated hub
    link/                      # round 3's React source (several charts → app stack)
    link.html                  # round 3: linked across questions, link/'s single-file build
  app/                       # the shipped application (viz-integrate), React + D3
    <name>/
      src/                     # data seam, metrics, colours, selection, charts, views
      dist/index.html          # single-file build, opens from disk
      decisions.md
```

**Authored vs generated.** `decisions.html`, `compare.html`, `prototypes/index.html` and each `feedback.md` are rebuilt by the skills or the feedback pill — never hand-edit them. Everything else is authored. A question's feedback lives beside its prototype in `prototypes/<question>/feedback.md`, not in `docs/`, so one question's whole record (designs, decisions, ratings) sits in one folder.

## Validating a block

Each block can be validated two ways:

- **Immediate validation**: check the decision as soon as it's made.
- **Downstream validation**: needs the inner levels built first — `viz-integrate` validating the domain fit (the last table row) is the suite's one downstream check.

### The upstream-fit check

A block nests inside the ones around it, so its output is only right while it still serves them — and a wrong outer choice propagates inward unseen unless each block re-checks the outer ones it depends on. So **before you write any block's doc — and before `viz-prototype` shows a design or `viz-integrate` ships a view — hold the output against the outer blocks** and answer, in one line each (only the blocks that exist upstream of yours):

- **Domain** — does this still answer the domain question *and the real need behind it* (`docs/domain-situation.md`), not a neighbouring question it drifted toward?
- **Persona** — can *this* user read and use it in their moment of use, at the chart literacy the domain doc records? A design the persona can't read is wrong here, however elegant.
- **Task** — does it serve the primary task, the right action on the right target (`docs/task-abstraction.md`)?
- **Data** — does the data actually support it (`docs/data-abstraction.md`): the attribute types, the real counts, the aggregate's integrity?

Record the four answers where the block records its decisions, so the self-check is visible, not assumed. If any answer is **no**, the design is wrong at *that outer block*, not at yours: re-open it with `viz-iterate` (it re-runs from the earliest wrong block) rather than patching inward. This is the nested model's core discipline — each block earns its place by re-passing the ones around it.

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

**One skill, two phases.** Munzner pairs visual encoding and interaction idiom as one level, so one skill runs the whole block: `viz-encoding` first designs the static visual encoding of each view (Reference: [marks-channels.md](../../viz-encoding/references/marks-channels.md)), then — once that design is confirmed — decides the interaction idiom for each task (manipulate, facet, reduce; Reference: [handling-complexity.md](../../viz-encoding/references/handling-complexity.md)) and writes it to `docs/idioms.md`. `viz-integrate` later builds those idioms, combines the views (overview first, then drill-down and details on demand) and ships them into the application. Running only the encoding phase is **half** of block 3, not a finished block.

**Inside:** [Data/task abstraction](#2-datatask-abstraction) · **Feeds into:** [Algorithm](#4-algorithm)

## 4. Algorithm

**Decides:** how to render the visualization — rendering, aggregation and scalability at large N. Each block represents one rendering design decision.

- Keep idiom design separate from implementation.
- Some idioms may not be feasible at the algorithm level; if so, revisit [Visual encoding/interaction idiom](#3-visual-encodinginteraction-idiom).

**Deferred, not yet handled.** This is a real Munzner level and it genuinely applies here — a view with hundreds of thousands of marks needs an aggregation or rendering strategy (server-side aggregation, canvas/WebGL instead of SVG), not just a good encoding. The suite does **not** cover it yet: at the data sizes the other blocks assume, D3/SVG renders without a bespoke algorithm block, so rendering is handled inline in `viz-prototype` and `viz-integrate`. When a project outgrows that, this is the known gap to fill.

**Inside:** [Visual encoding/interaction idiom](#3-visual-encodinginteraction-idiom)
