# Visualization Blocks

The suite follows Munzner's nested blocks: domain situation ⊃ data/task abstraction ⊃ visual encoding/interaction idiom ⊃ algorithm. Work outside-in; a wrong choice propagates to every block inside it. [nested-model.md](nested-model.md) says what each block decides and how it is validated: open it when the table below doesn't settle which block a topic belongs to.

## Where am I?

Do only your skill's block, then hand off. A skill prints its closing "You are here → next" note only when the user called it directly.

| Block | Skill | Decides | Output | Next |
|---|---|---|---|---|
| 1. Domain situation | `viz-domain` | Who? What do they need? Their questions and data | `docs/visualization/domain-situation.md` | `viz-data-abstract` |
| 2. Data abstraction | `viz-data-abstract` | What? Dataset and attribute types, derived attributes | `docs/visualization/data-abstraction.md` | `viz-task-abstract` |
| 2. Task abstraction | `viz-task-abstract` | Why? Abstract tasks, primary ones | `docs/visualization/task-abstraction.md` | `viz-encoding` |
| 3. Encoding/interaction idiom | `viz-encoding` | How? Diagram, mark, channels, composition and idioms, as one combination | `docs/visualization/encoding/q<n>.md`, `docs/visualization/colors.md` (+ `shared-encoding.md` for several questions) | `viz-prototype` |
| 4. Algorithm | `viz-prototype` | How is it computed, and is it correct? An idiom too slow to compute or draw goes back to block 3 | `src/model/` in the prototype; promotes to `app/<name>/src/metrics/` | |
| 1. Domain, downstream validation | `viz-integrate` | Where does it live, and does it fit the persona's workflow? | `app/<name>/` (React + D3, built to `dist/index.html`) + `docs/visualization/application.md` | |

`viz-benchmark` scores a built prototype or app view, names the earliest block that needs work, writes `prototypes/<question>/benchmark/` and changes nothing else.

A topic that belongs to an outer block but was never settled sends you back to that block's skill. A topic that belongs to an inner block is deferred: record it, don't decide it.

## How much the suite pauses: one dial, scoped by the user

The dial is how often the suite stops to ask the user. What each mode records is in [interview.md](interview.md).

- **Attended (the default):** each block skill asks, waits and confirms before writing its doc. The user drives block by block; no skill starts the next one for them. `viz-prototype` runs a missing block's skill, attended.
- **Scoped autonomy:** the user's own words hand over named parts ("run the domain and data blocks autonomously", "just prototype it, I'll react"). Those run unattended and every other skill stays attended. A skill never switches by itself, a calling skill never grants it, and a grant never carries into a skill the user did not include.
- **Never pause:** the user runs `viz-auto` or hands over the whole workflow. The chain runs from data to application; the one question it may still ask is which dataset.

Skills work both ways: whatever a block doc already holds stands, and a conductor resumes from the first block with no doc.

## Files on disk

Every skill writes into this one layout.

**The project root** holds `docs/visualization/`, `prototypes/` and `app/`. It is the cwd when the cwd already has `docs/visualization/` or `prototypes/`; otherwise the dataset's own folder (`examples/rides/data.csv` → `examples/rides/`). `cd` there and say which folder it is. `<name>` in `app/<name>/` is a short kebab-case product name, the same everywhere. A prototype folder is `q<n>-<slug>` (question number and a one- or two-word slug, `q1-months`), one per domain question that owns a primary task.

The suite writes only in `docs/visualization/` within `docs/`.

**An older project** keeps the suite's files directly in `docs/`. Before reading or writing any of them, move them into `docs/visualization/` (`git mv` when tracked) and say so: exactly the names in the tree below, and only files whose content is the suite's (a `domain-situation.md` with its Q rows, not another tool's same-named file).

```
project/
  docs/visualization/        # one spec per block, plus the shared contracts
    domain-situation.md        # block 1        (viz-domain)
    data-abstraction.md        # block 2, data  (viz-data-abstract)
    task-abstraction.md        # block 2, task  (viz-task-abstract)
    encoding/                  # block 3        (viz-encoding), each question designed on its own
      q<n>.md
    colors.md                  # project-wide colour source (viz-encoding)
    shared-encoding.md         # how shared attributes read across questions, multi-question only
    application.md             # the app's plan, research, agreed answers, decisions (viz-integrate)
  prototypes/                # one combined prototype per question (viz-prototype)
    data/                      # the data file(s), shared by every prototype
    <question>/
      src/
        data.ts                # the data seam: loadRows(), the one place the data file is read
        model/                 # block 4: pure compute functions, tested; promotes to app/<name>/src/metrics/
        charts/ legends/       # the view: one render module per chart or legend, over the model's output
      index.html               # the interactive prototype, built from src/
      decisions.md             # the record for this question
      decisions.html           # generated from decisions.md
      benchmark/               # optional (viz-benchmark)
    compare.html               # generated cross-question overview
    index.html                 # generated hub
    link.html                  # optional: the prototypes linked across questions
  app/
    <name>/                    # the application (viz-integrate), React + D3
      src/                     # data seam, metrics, colours, selection, charts, views
      dist/index.html          # single-file build, opens from disk
  .previous/<YYYY-MM-DD-HHMM>/ # what a rebuild replaced; never opened
```

`decisions.html`, `compare.html` and `prototypes/index.html` are generated by `build.py` from the `decisions.md` files: never hand-edit them.

### Rebuilding

A request to build again what is already built ("rebuild", "redo", "start over", or a build of q1 when a `q1-*` folder exists) is a **rebuild**, and the old version must not shape the new one. Only a request to continue an unfinished run, or to change the current page (`viz-iterate`), reads it.

- **Keep and read** the data, `domain-situation.md`, `data-abstraction.md` and `task-abstraction.md`.
- **What gets replaced**, found by name only: for each question being rebuilt, `prototypes/q<n>-*/` and `docs/visualization/encoding/q<n>.md`. When every question is rebuilt, also `colors.md`, `shared-encoding.md`, `application.md`, everything else in `prototypes/` except `data/`, and `app/<name>/`; otherwise those shared files stay and are read. Only what the suite wrote: an app placed in the user's own codebase stays.
- **Nothing is deleted without asking.** Name the paths you will replace and ask; on yes, move them, unopened, to `.previous/<YYYY-MM-DD-HHMM>/` at the project root, where they are never deleted or opened. Unattended: move without asking and report the folder.
- **Never fetch an old version** (`.previous/`, git history, another branch, a copy elsewhere) for its style, code or wording. If this session has already read one, build in a fresh subagent that gets only the kept docs.

## A fresh conversation per stage

Every request re-reads the whole conversation, and the files on disk already are the hand-off. So when you name the next skill to the user, have them run `/clear` first. Before you say so, write into the docs whatever they told you that the next stage needs and no doc holds yet.

## Checks on a block

### The upstream-fit check

**Before you write a block's doc, before `viz-prototype` shows a design and before `viz-integrate` ships a view**, hold the output against the outer blocks that exist, one line each:

- **Domain:** does it still answer the domain question *and the real need behind it* (`domain-situation.md`), not a neighbouring question it drifted toward?
- **Persona:** can *this* user read and use it in their moment of use, at the chart literacy the domain doc records?
- **Task:** does it serve the primary task, the right action on the right target (`task-abstraction.md`)?
- **Data:** does the data support it (`data-abstraction.md`): attribute types, real counts, the aggregate's integrity?

**Figures are computed.** Every figure and every "always", "every" or "only" claim about the data, in a doc or a message, comes from a script run in this session.

Record the four answers in the doc's **Upstream-fit** section (the prototype's is `decisions.md` section 4, the app's its Open section). A **no** means the fault is in that outer block: re-open it with `viz-iterate`, which re-runs from the earliest wrong block; don't patch inward.

### The cold-read check

The docs are the only hand-off between blocks. After writing a doc, reread it yourself for terms never defined, decisions referred to but not recorded and numbers without an origin, and fix them. No second agent.

**Only when the user asks for a cold read:** launch one fresh subagent with the project root, every doc in `docs/visualization/` and the next block's `SKILL.md`, and nothing from the chat. It edits nothing: it walks the next block's steps as far as the docs take it and lists each point where it would have to guess (undefined term, unrecorded decision, question without real need or source, number without origin, two docs disagreeing), with doc and line. Resolve every item in the doc: what the conversation settled as a D row, definition or missing field; what nobody settled goes to the user or becomes an O row. Without a subagent tool, say the check was skipped.
