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

Each block has a skill. Find the skill you are running, do only that block's work, then hand off to the next. A skill prints its closing "You are here → next" note only when the user called it directly; when `viz-auto`, `viz-prototype` or another skill runs it as a step, it skips the note (the caller decides what comes next).

| Block | Skill | Answers | Output | Next |
|---|---|---|---|---|
| [1. Domain situation](#1-domain-situation) | `viz-domain` | Who? What do they need? | `docs/visualization/domain-situation.md` | `viz-data-abstract` |
| [2. Data/task abstraction](#2-datatask-abstraction) | `viz-data-abstract` (data part) | What? | `docs/visualization/data-abstraction.md` | `viz-task-abstract` |
| [2. Data/task abstraction](#2-datatask-abstraction) | `viz-task-abstract` (task part) | Why? | `docs/visualization/task-abstraction.md` | `viz-encoding` |
| [3. Visual encoding/interaction idiom](#3-visual-encodinginteraction-idiom) | `viz-encoding` (both halves as one combination: visual encoding and interaction idiom together) | How is each view drawn, and how do you interact with it? | `docs/visualization/encoding/q<n>.md` per question, `docs/visualization/colors.md` (+ `docs/visualization/shared-encoding.md` for several questions) | `viz-prototype` |
| [4. Algorithm](#4-algorithm) | `viz-algorithm` | How is it computed, and is it correct? | the model (pure, tested compute functions the view imports); promotes to `app/<name>/src/metrics.ts` | `viz-prototype` builds the view on it |
| [1. Domain situation](#1-domain-situation) (downstream validation) | `viz-integrate` | Where does it live in the product? Does it fit the workflow? | `app/<name>/` (React + D3, built to `dist/index.html`) + `decisions.md` | |

**Across all blocks:** `viz-benchmark` scores a built prototype or app view against the blocks around it and names the earliest one that needs work. It writes `prototypes/<question>/benchmark/` and changes nothing else.

The last row runs **inside-out**: once the idioms exist (block 3), `viz-integrate` carries them back to the block-1 domain situation — the persona's moment of use, the decision that follows, the application they already work in — and places them on real screens in a flow. This is the domain situation's **downstream validation** (does the design fit the workflow and get adopted?), which can only be checked once the inner blocks are built.

A topic that belongs to an outer block, but was never settled, sends you back to that block's skill. A topic that belongs to an inner block is deferred: record it, don't decide it.

## How much the suite pauses: one dial, scoped by the user

The suite is **one pipeline** with **one dial**: how often it stops to ask the user. **The default is to stop** (attended); the dial moves toward "never pause" only when the user says so, and only for what they name.

- **Attended (the default)** — each block skill grills the user, waits, and confirms its summary before writing its doc; for block 3, it presents the chosen combination (the diagram, marks, channels, composition and idioms, in text, for the user to judge) and raises what it cannot settle as open questions — no sketches. Everything a script or the files can answer is automated (profiling, reading docs, builds, screenshots); only judgement, definitions and priorities are asked. The user drives block by block, and each skill ends by naming what to run next. No skill starts another for the user. `viz-prototype` with a missing block runs that block's skill attended, after reading the state.
- **Scoped autonomy** — the user hands over named parts ("run the domain and data blocks autonomously", "just prototype it, I'll react", "do everything after encoding yourself"). The named skills run unattended: each judgement call becomes an **assumed** row in its own doc and the doubtful ones are put to the user afterwards. Every skill outside the scope stays attended.
- **Never pause (full auto)** — the user explicitly runs `viz-auto` or hands over the whole workflow: the chain runs from data to a running application without asking anything; each judgement call is marked **assumed** in its own doc and the most doubtful ones are put to the user in the final message. The one question it may still ask is which dataset.

**Every skill works both ways.** Each skill is written to be run by a person, step by step, and to be run by a conductor with no one to answer: the steps, the "Done when" lines and the doc are the same, only who supplies the answers changes. So a user can run `viz-domain`, `viz-data-abstract`, … one at a time and steer each, or hand the whole chain to `viz-auto`, and can mix the two: whatever a block doc already holds stands, and a conductor resumes from the first block that has no doc.

**Who does the work in an autonomous run.** The conductor stays thin: it runs each stage as a **fresh subagent** that reads only the docs on disk (the docs are the whole hand-off between stages, which also proves they are self-sufficient), checks the stage's "Done when" itself, and never writes a stage's output itself. Where the environment has no subagent tool, it runs the stage inline with the same steps. A person running a skill directly works inline in their own session, the interview and its doc in one agent, since the doc's job is to capture that interview; the [cold-read check](#the-cold-read-check) then gives the doc the same test a fresh subagent would, and the next block can start in a fresh session (`/clear`).

The mechanics are one shared contract in [interview.md](interview.md): rounds, recommended answers, **D rows** vs **O rows**, and the draft fallback that any autonomous stretch uses. Whichever position is in force, carry it through every block; where the suite runs autonomously the user answers the doubtful rows in chat afterwards, and `viz-iterate` records the answers.

## Files on disk

One project, one tree. Every skill writes into this layout; none invents its own paths.

**The project root** is the folder that holds `docs/visualization/`, `prototypes/` and `app/`. It is the cwd when the cwd already has `docs/visualization/` or `prototypes/`; otherwise it is the dataset's own folder (a dataset in `examples/rides/data.csv` gives the root `examples/rides/`). Work from it (`cd` there) and say which folder it is. `<name>` for `app/<name>/` is a short kebab-case product name, the same everywhere it is written. A prototype folder is `q<n>-<slug>` (the domain question's number and a one- or two-word slug, `q1-months`), one per domain question that owns a primary task.

The rest of `docs/` belongs to the project and other tools; the suite writes only in `docs/visualization/`.

**An older project** keeps the suite's files directly in `docs/`. Before reading or writing any of them, move them into `docs/visualization/` (`git mv` when tracked) and say so: exactly the names in the tree below, plus `.previous/`, and only those whose content is the suite's (a `domain-situation.md` with its Q rows, not a same-named file from another tool).

```
project/
  docs/visualization/        # the suite's own folder: one spec per block, plus the shared contracts
    domain-situation.md        # block 1             (viz-domain)
    data-abstraction.md        # block 2, data       (viz-data-abstract)
    task-abstraction.md        # block 2, task       (viz-task-abstract)
    encoding/                  # block 3 (viz-encoding): one file per question, each designed on its own
      q<n>.md                  # that question's encoding and idioms, decided as one combination
    colors.md                  # project-wide colour source (viz-encoding step 7)
    shared-encoding.md         # how shared attributes read across questions, multi-question only
    application.md             # the app's plan, research, agreed answers and decisions (viz-integrate)
  prototypes/                # one combined prototype per question to react to (viz-prototype)
    data/                      # the data file(s), read once and shared across every question's prototype
    <question>/
      src/                     # the prototype's source, split so it scales across iterations
        data.ts                # the data seam: loadRows(), the one place the data file is read
        model/                 # block 4: pure, tested compute functions over rows (viz-algorithm); promotes to app/<name>/src/metrics.ts
        charts/ legends/       # the view: one render module per chart or legend, each over the model's output
      index.html               # the combined, interactive prototype, built from src/
      decisions.md             # the record for this question
      decisions.html           # generated from decisions.md
      benchmark/               # optional: the test, its runs, the live-page probes and the generated report.md (viz-benchmark)
    compare.html               # generated cross-question overview
    index.html                 # generated hub (build.py writes it; never by hand)
    link.html                  # optional: the prototypes linked across questions
  app/                       # the shipped application (viz-integrate), React + D3
    <name>/
      src/                     # data seam, metrics, colours, selection, charts, views
      dist/index.html          # single-file build, opens from disk
```

**Authored vs generated.** `decisions.html`, `compare.html` and `prototypes/index.html` (the hub) are rebuilt by `build.py` from the `decisions.md` files — never hand-edit them. Everything else is authored. A question's whole record (its `src/` prototype and `decisions.md`) sits in its own folder, so it can be reused without the conversation.

### Rebuilding

A request to build again what is already built ("rebuild", "redo", "start over", or a build of q1 when a `q1-*` folder exists) is a **rebuild**, and the old version must not shape the new one. Only a request to continue an unfinished run, or to change the current page (`viz-iterate`), reads it.

- **Keep and read** what is given: the data, `docs/visualization/domain-situation.md` (the persona and q1, q2, …), `docs/visualization/data-abstraction.md` and `docs/visualization/task-abstraction.md`.
- **Delete without opening**, for each question being rebuilt: `prototypes/q<n>-*/` and `docs/visualization/encoding/q<n>.md`. When every question is rebuilt, also `docs/visualization/colors.md`, `docs/visualization/shared-encoding.md`, `docs/visualization/application.md`, everything else in `prototypes/` except `data/`, and `app/<name>/`; otherwise those shared files stay and are read. Find them by name only. Delete only what the suite wrote: an app placed in the user's own codebase stays.
- **Never fetch an old version** (git history, another branch, a backup or a copy elsewhere) for its style, code or wording. If this session has already read one, build in a fresh subagent that gets only the kept docs.
- **Say what is deleted** before building: the paths, and that the feedback recorded in them goes too, recoverable only if it was committed.

## Validating a block

Each block can be validated two ways:

- **Immediate validation**: check the decision as soon as it's made.
- **Downstream validation**: needs the inner levels built first — `viz-benchmark` runs the test tasks on the built page with simulated readers, and `viz-integrate` validates the domain fit (the last table row).

### The upstream-fit check

A block nests inside the ones around it, so its output is only right while it still serves them — and a wrong outer choice propagates inward unseen unless each block re-checks the outer ones it depends on. So **before you write any block's doc — and before `viz-prototype` shows a design or `viz-integrate` ships a view — hold the output against the outer blocks** and answer, in one line each (only the blocks that exist upstream of yours):

- **Domain** — does this still answer the domain question *and the real need behind it* (`docs/visualization/domain-situation.md`), not a neighbouring question it drifted toward?
- **Persona** — can *this* user read and use it in their moment of use, at the chart literacy the domain doc records? A design the persona can't read is wrong here, however elegant.
- **Task** — does it serve the primary task, the right action on the right target (`docs/visualization/task-abstraction.md`)?
- **Data** — does the data actually support it (`docs/visualization/data-abstraction.md`): the attribute types, the real counts, the aggregate's integrity?

Record the four answers in the block's own **Upstream-fit** section (every block doc template has one; the prototype's is in `decisions.md` section 4, the app's in its Open section), so the self-check is visible, not assumed. If any answer is **no**, the design is wrong at *that outer block*, not at yours: re-open it with `viz-iterate` (it re-runs from the earliest wrong block) rather than patching inward. This is the nested model's core discipline — each block earns its place by re-passing the ones around it.

### The cold-read check

The docs are the only hand-off between blocks, so a doc is done only when a reader who never saw your conversation can run the next block from it. When a person drives a block, the interview lives in the chat, and whatever the doc leaves out is lost once the session ends or the next block starts in a fresh one. So **after the block writes its doc and its upstream-fit check, have the doc read cold** while the conversation that can fill its gaps is still here:

1. Launch one fresh subagent (the Agent tool). Brief it with the project root, every doc in `docs/visualization/` so far, and the next block's `SKILL.md` (the skill names it), and nothing from the chat. Its job: read only those files, walk the next block's steps as far as the docs take it, and list every point where it would have to guess: a term used but never defined, a decision referred to but not recorded, a question without its real need or source, a number without its origin, two docs that disagree. Each item cites its doc and line. It edits nothing.
2. Resolve each item in the doc: what the conversation settled goes in as a D row, a definition or the missing field; what nobody settled goes to the user, or in as an O row.

Done when every item on the reader's list is in the doc. Run it when a person called the block directly; when `viz-auto` or `viz-prototype` runs the block as a step, the next stage's fresh subagent is already the cold reader. Without a subagent tool, say the check was skipped.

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

**One skill, one combined decision.** Munzner pairs visual encoding and interaction idiom as one level, so one skill runs the whole block: `viz-encoding` decides, per task, the visual encoding — the diagram, mark, channels and composition (Reference: [marks-channels.md](../../viz-encoding/references/marks-channels.md)) — **and** the interaction idioms that go with it (manipulate, facet, reduce; Reference: [handling-complexity.md](../../viz-encoding/references/handling-complexity.md)) **together**, because the chart you read at a glance and the way you manipulate it are one design, not a still image with interaction added later. It writes one `docs/visualization/encoding/q<n>.md` per question, each designed from that question's own task, so a later question is never a copy of an earlier one. `viz-prototype` then builds one combined, interactive prototype per question from its file, and `viz-integrate` combines the views (overview first, then drill-down and details on demand) and ships them into the application. Deciding the encoding without its idioms is **half** of block 3, not a finished block.

**Inside:** [Data/task abstraction](#2-datatask-abstraction) · **Feeds into:** [Algorithm](#4-algorithm)

## 4. Algorithm

**Decides:** how the visualization is **computed** — the calculations a view needs (aggregations, bins, scale domains, layouts, derived metrics), their correctness, and, at large N, the aggregation/rendering strategy. Each block represents one implementation decision.

- Keep idiom design separate from implementation: block 3 decides *what* is drawn and *how* you interact; this block decides *how it is computed*, in code the view merely imports.
- Some idioms may not be feasible at the algorithm level (an interaction too slow, a mark count too high at this N); if so, revisit [Visual encoding/interaction idiom](#3-visual-encodinginteraction-idiom) rather than weakening the idiom in the implementation.

**Skill:** `viz-algorithm` · Reference: [algorithm-layer.md](../../viz-algorithm/references/algorithm-layer.md). Its output is the **model**: one module of pure, render-agnostic functions that turn the raw rows into exactly what the view draws, with every non-trivial calculation pinned by a test against a known number. This is the one block whose hand-off is **code, not a `docs/visualization/` spec** — the view (`viz-prototype`) imports the model directly, and it promotes into `viz-integrate`'s `src/metrics.ts` unchanged. It keeps the computation out of the view, so the view can scale across iterations and the math can be verified on its own. At the modest data sizes the other blocks assume, step 4's large-N strategy is skipped and D3/SVG draws directly; the block's work is then purely the clean, verified model.

**Inside:** [Visual encoding/interaction idiom](#3-visual-encodinginteraction-idiom)
