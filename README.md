<p align="center">
  <img src=".github/assets/banner.svg" alt="viz-engineering-skills: agent skills that design charts the way a visualization researcher would" width="100%">
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-1c1c1a"></a>
  <a href=".claude-plugin/plugin.json"><img alt="Version 0.3.0" src="https://img.shields.io/badge/version-0.3.0-4a7fb5"></a>
  <a href="https://d3js.org"><img alt="Built with D3.js v7" src="https://img.shields.io/badge/built%20with-D3.js%20v7-f9a03c?logo=d3dotjs&logoColor=white"></a>
  <a href="https://agentskills.io"><img alt="Agent Skills" src="https://img.shields.io/badge/Agent%20Skills-SKILL.md-3f9a5b"></a>
  <a href="https://www.cs.ubc.ca/~tmm/vadbook/"><img alt="Method: Munzner's nested model" src="https://img.shields.io/badge/method-Munzner%20nested%20model-e0a526"></a>
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#use">Use</a> ·
  <a href="#the-skills">Skills</a> ·
  <a href="#example">Example</a>
</p>

---

Most AI-made charts start with "which chart type?". **viz-engineering-skills** starts where a visualization researcher starts: **who is the chart for, what do they need to find out, and what kind of data is this?** Only then does it choose marks, channels and colours — and then it builds **a handful of genuinely different, near-finished D3.js designs** (up to five, each a real contender a reader like yours can take in at a glance — never filler to hit a number) for you to react to, instead of one guess. Once you pick one, it keeps going down Munzner's "How?" block: it makes the chosen design interactive (drill-down, filter, details-on-demand) and links several questions into one coordinated view — real behaviour to react to, not just a static picture, before any of it is shipped.

The skills are plain [`SKILL.md`](https://agentskills.io) folders, so they work in Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot, OpenCode and any agent that reads Agent Skills. The method is Tamara Munzner's nested model from *Visualization Analysis and Design*.

<p align="center">
  <img src=".github/assets/hero.png" alt="A viz-prototype page: design 2 of 5, a stacked bar chart headed 'July loses more days to heat than to rain', with a feedback pill recording a rating" width="100%">
  <br><sub>One of several D3.js designs for one question. You rate each design in the page — it's a plain HTML file, no server.</sub>
</p>

## Install

**Any agent** — with the [skills](https://github.com/vercel-labs/skills) CLI (Claude Code, Codex, Cursor, Gemini CLI, Copilot, OpenCode and more):

```bash
npx skills add JoaZaech/viz-engineering-skills
```

**Claude Code plugin:**

```
/plugin marketplace add JoaZaech/viz-engineering-skills
/plugin install viz-engineering-skills@viz-engineering-skills
```

Install **all the skills** — they link to each other's reference files, so one on its own has broken links. For claude.ai or the desktop app, zip each `skills/` folder and upload under Settings → Capabilities → Skills.

## Use

Ask in plain language; the agent picks the skill from its description. Or call one by name, e.g. `/viz-prototype`.

| You say | Skill |
|---|---|
| "Here's `data.csv`, build me the dashboard, don't ask me anything" | `viz-auto` |
| "Who is this chart for and what should it answer?" | `viz-domain` |
| "What kind of data is `data.csv`?" | `viz-data-abstract` |
| "What do the planners actually need to do with this data?" | `viz-task-abstract` |
| "Which marks and channels fit the task?" | `viz-encoding` |
| "Does this chart need filtering, linked views or drill-down?" | `viz-encoding` (idiom phase) |
| "Show me some options for visualizing Q2" | `viz-prototype` |
| "Combine Q1 and Q2 into a dashboard and ship it" | `viz-integrate` |
| "Design 3 is close but too busy, improve it" | `viz-iterate` |
| "How well does the Q1 prototype fit our dispatcher? Give me numbers" | `viz-benchmark` |

**Full auto:** `viz-auto` takes a dataset to a running application in one go and hands you the assumptions to check (each stage runs as a fresh subagent that reads only the docs on disk, so the docs are the whole hand-off).

**Or steer it yourself.** Every skill is also a standalone, human-in-the-loop step: run `viz-domain`, `viz-data-abstract`, … one at a time, answer their short rounds of numbered questions, and edit the docs. Before a block ends, a fresh subagent reads its doc cold and lists what the next block would have to guess, so you can `/clear` between blocks without losing anything. The two mix: whatever doc, prototype or rating already exists stands, and `viz-auto` (or `viz-prototype`) runs only what is missing.

**The usual path:** jump straight to `viz-prototype` to see three options for your first question (after a short confirm of who it is for), react in chat (the page's pill adds stars · Closest · Delete · issue tags · Pin, and lists the assumptions it rests on), then run `viz-iterate` until it's right. You call every skill yourself; each one reads the project's state first and ends by naming what to run next. Once a design lands, the same skill makes it interactive (round 2) and links several questions into one coordinated prototype (round 3); `viz-integrate` then ships it. Or walk the blocks in order — `viz-domain` → `viz-data-abstract` → `viz-task-abstract` → `viz-encoding` (encoding then idiom) → `viz-prototype` → `viz-integrate` — when you want every decision written down first.

## The skills

Each skill runs one block of Munzner's model, interviews you in short rounds (numbered questions with a recommended answer, so you only correct what's wrong), and writes its doc into `docs/` for the next skill to read.

| Skill | What it does |
|---|---|
| [`viz-auto`](skills/viz-auto) | The full-auto entry point: runs every skill below in order without asking, from the data to a running app, and marks each judgement call **assumed** for you to review afterwards. |
| [`viz-domain`](skills/viz-domain) | Finds the target user and at least 5 questions in their words, with the real need behind each. |
| [`viz-data-abstract`](skills/viz-data-abstract) | Types every attribute (categorical / ordinal / quantitative), plus keys and derived data. |
| [`viz-task-abstract`](skills/viz-task-abstract) | Rewrites each question as action + target + data and picks the 2–3 primary tasks. |
| [`viz-encoding`](skills/viz-encoding) | Runs all of Munzner's block 3 per question, each designed on its own: the chart, mark, channels, composition and interaction idioms (manipulate, facet, reduce) decided as one combination and written to `docs/encoding/q<n>.md`; a narrow `docs/shared-encoding.md` keeps shared attributes reading the same across questions, and `docs/colors.md` fixes one colour per value. |
| [`viz-prototype`](skills/viz-prototype) | Runs the blocks on its own in rounds: **a few static D3.js designs per question** (up to five, each a real contender) to pick from, then an interactive prototype of the chosen design (drill-down, filter), then a linked prototype across questions — plus a `decisions.md`. |
| [`viz-integrate`](skills/viz-integrate) | Pulls the chosen designs into one React + D3 app (or your own framework) — linked views on real screens — and writes the spec to ship it. |
| [`viz-iterate`](skills/viz-iterate) | Reworks a chart: finds the earliest block a problem touches and re-runs from there. |
| [`viz-benchmark`](skills/viz-benchmark) | Scores a prototype from 0 to 100 at each level of Munzner's model. The test is written from the persona, question and tasks; simulated readers answer it by operating the page, and a probe measures labels, interactions and motion on the live page. Shows what lost the points and compares versions. Finds problems early; doesn't replace testing with real users. |

Why it iterates by block: a mistake at an outer level (wrong task, mistyped attribute) can't be fixed at an inner one, so a chart that "looks wrong" is often not a colour problem. `viz-iterate` doesn't restyle — it fixes the earliest wrong block and re-runs every block after it.

## Test report

Ten versions of the skills (no skills, two older commits, HEAD, the working tree and lean variants) built the same questions on Seattle weather; see [`benchmark/TEST_REPORT.md`](benchmark/TEST_REPORT.md). In short:

- Pages built from HEAD had the fewest words and no stale text when the data changed. Nothing in the two older versions tested was worth bringing back.
- Simulated readers answered almost every page correctly, wordy or not. Too much text and chart overlays were caught by a person looking at screenshots, so those are now rules and probe checks: names and values only, no overlays, fits a 1024 px window.

![A page built from the updated skills](benchmark/results/updated-skills-q3.png)

## Requirements

- **No server.** Every page is a self-contained HTML file you open from disk; your data stays inlined in it. `build.py` inlines a vendored copy of D3.js into every page, so they open offline; only the web font is loaded from the network and falls back to the system font without it.
- The agent uses **Python 3** with the [`markdown`](https://pypi.org/project/Markdown/) package to build `viz-prototype`'s overview pages (`pip install markdown`), and a headless Chrome, Chromium, Brave or Edge to look at what it builds. `viz-integrate` and `viz-auto` also need **Node 20+ and npm** (with network) to build the app. `python skills/viz-auto/scripts/preflight.py` reports what a machine has; a missing tool degrades one step and is recorded in the run, it doesn't stop it.

## Credits

Method and vocabulary follow Tamara Munzner, *Visualization Analysis and Design* (A K Peters/CRC Press, 2014). Figures in `skills/*/assets/` are taken or adapted from that book and other visualization literature and remain their authors' property — included for reference, not under this repo's license; see the [book's page](https://www.cs.ubc.ca/~tmm/vadbook/). The example uses Seattle weather from NOAA via [vega-datasets](https://github.com/vega/vega-datasets); the cycling club is made up.

## License

MIT for the skill text and code, see [LICENSE](LICENSE). Figures: see Credits.
