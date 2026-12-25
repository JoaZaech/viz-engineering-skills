<p align="center">
  <img src=".github/assets/banner.svg" alt="viz-engineering-skills: agent skills for charts that answer a real question" width="100%">
</p>

Agent skills that take a data file and a question and build an interactive D3.js page that answers it, following the steps of Tamara Munzner's nested model in *Visualization Analysis and Design*: who it is for, what they need to do, what the data is, then how to draw it.

They are plain [`SKILL.md`](https://agentskills.io) folders, for Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot, OpenCode and other agents that read Agent Skills.

## Before and after review

The question: which cars give good fuel economy without being weak?

First build, made by one agent from the skills:

<p align="center">
  <img src="benchmark/results/general-cars.png" alt="First build: a ranking of economical cars, a scatterplot of all cars and a horsepower slider in the header" width="100%">
</p>

The same page after a few rounds of review, edited by hand:

<p align="center">
  <img src=".github/assets/hero.png" alt="After review: the same ranking and scatterplot with a draggable horsepower line, and a bordered block placing the picked car's weight and acceleration among all cars" width="100%">
</p>

What the review changed:

- The slider for the horsepower floor became the line in the chart, which you drag.
- A dot could not say whether a car is quick or heavy, so a picked car now shows where it sits among all cars.
- Figures that were scattered and joined with dots became one bordered block, each in a fixed place.
- Zooming one chart cut off the bars in the other, so this page no longer zooms.

## How it works

<p align="center">
  <img src=".github/assets/workflow.svg" alt="Two ways to run the skills. Human in the loop: you take part in every step, from asking to understanding, designing, reviewing until it is right, and shipping. Autonomous: viz-auto runs every step alone and you review the finished app and its guesses. In either mode, viz-benchmark can score the page, viz-iterate fixes what lost points, and it is scored again." width="100%">
</p>

There are two ways to run it.

**Human in the loop.** Run the skills one at a time, or start with `viz-prototype`, which runs the missing steps with you. The agent asks short numbered questions, each with a recommended answer, so you only correct what is wrong. When you review, say what is wrong in plain words: it finds the earliest step that caused it and rebuilds from there.

**Autonomous (AFK).** Type `/viz-auto` and leave it. It runs every step without asking and comes back with an app and the list of what it assumed. You review at the end, and `viz-iterate` changes what you disagree with.

Either way, what it learned is in `docs/visualization/` and each design choice is in `decisions.md`. `viz-auto` scores its own prototypes with `viz-benchmark`; working step by step, you ask for it.

## With and without the skills

One request, about wildlife strikes on aircraft, built twice by the same model: once with no skills, once with `/viz-auto`. With the skills, the patrol-planning view met all 8 of the user's needs instead of 5 and readers needed fewer actions. It cost about $15 and 50 minutes instead of $0.70 and 3 minutes, and the app without skills has more features. One run each, judged by simulated users.

[Screenshots, scores, costs and both apps](examples/bird-strikes/README.md)

## How these rules were made

The method comes from Munzner's book. Many of the rules came from one person looking at screenshots and saying what was wrong. A complaint became a rule only as far as its reason reaches. For example:

- Brackets and tier labels drawn around today's data are wrong once the data changes, so nothing is laid over the marks to interpret them.
- A sentence on a chart has to be read before the chart can be, so pages carry names and values.
- Comparing picked items suited one page and not the next, so what a click does now depends on the task.

The skills were also [benchmarked](benchmark/TEST_REPORT.md): ten setups, including no skills at all, on one weather dataset with simulated readers. The readers answered almost everything correctly, even on pages full of text and verdicts, so the scores missed what the reviewer saw.

Where it still falls short:

- Expect to review. A first build looks more like the first picture than the second.
- One end-to-end dashboard run (three coffee shops) was done before 1.0 and its findings fixed; the fixed version has not had a second run.
- `viz-auto`, `viz-iterate` and the `viz-benchmark` scoring have had one run since the skills were trimmed for 1.0, [on the bird-strikes data](examples/bird-strikes/README.md).
- The rules added in 1.1 to take fewer screenshots and to `/clear` between stages have not had a full run, and their savings are not measured.
- `viz-lite` pages load D3 from a CDN, so they need a network connection.
- The hook matches English and a few German chart words; a request in other words loads `viz` only once the agent opens chart code, or if it picks the skill itself.
- The rules reflect one reviewer and a few public datasets.
- Its checks by fresh readers need an agent that can start subagents, and axis labels can collide in very narrow columns.

## Install

With any agent, using the [skills](https://github.com/vercel-labs/skills) CLI:

```bash
npx skills add JoaZaech/viz-engineering-skills
```

As a Claude Code plugin:

```
/plugin marketplace add JoaZaech/viz-engineering-skills
/plugin install viz-engineering-skills@viz-engineering-skills
```

A skill's description alone is often not enough: in our tests an agent mostly drew or restyled a chart without loading any of them. The Claude Code plugin therefore includes a small [hook](hooks/viz_hint.py) that says to load `viz` when your prompt names a chart or the agent opens chart code. With any other install, put this line in your `AGENTS.md` or `CLAUDE.md` (not tested):

```
Before writing, changing or advising on any chart or dashboard, load the viz skill.
```

Then add shadcn's official skill, which `viz-prototype` and `viz-integrate` use for the controls around the charts (it is a separate project, so the commands above do not bring it):

```bash
npx skills add shadcn/ui -g
```

Install all of the skills: they link to each other's reference files. For claude.ai or the desktop app, zip each `skills/` folder and upload under Settings → Capabilities → Skills. Delete the `disable-model-invocation` line from `viz-lite`, `viz-auto` and `viz-benchmark` first: claude.ai's skill validator may reject it.

## The skills

Ask in plain words and the agent picks the skill, or call one by name, such as `/viz-prototype`. `viz` is the front door: it sends a chart request to the right one. `viz-lite`, `viz-auto` and `viz-benchmark` run only when you call them by name.

| Skill | You might say | What it does |
|---|---|---|
| [`viz`](skills/viz) | "Make this chart readable" | Routes any chart request and holds the rules for a quick fix |
| [`viz-lite`](skills/viz-lite) | `/viz-lite data.csv` | The same steps in a few lines each, ending in three D3 sketches to react to and pivot on |
| [`viz-auto`](skills/viz-auto) | `/viz-auto data.csv` | Runs everything unattended and lists what it assumed |
| [`viz-domain`](skills/viz-domain) | "Who is this chart for?" | The user, their questions and the need behind each |
| [`viz-data-abstract`](skills/viz-data-abstract) | "What kind of data is this?" | Attribute types, keys and derived data |
| [`viz-task-abstract`](skills/viz-task-abstract) | "What do they need to do with it?" | Each question as action, target and data |
| [`viz-encoding`](skills/viz-encoding) | "Which chart fits this?" | Marks, channels, layout and interaction, decided together |
| [`viz-prototype`](skills/viz-prototype) | "Build me a page for Q2" | One interactive page per question, running any missing step first |
| [`viz-iterate`](skills/viz-iterate) | "The right chart is confusing" | Fixes the earliest step behind your feedback |
| [`viz-integrate`](skills/viz-integrate) | "Combine Q1 and Q2 and ship it" | One app where a shared selection drives every view, in React and D3 or your framework, with a spec |
| [`viz-benchmark`](skills/viz-benchmark) | `/viz-benchmark q1` | Scores it 0 to 100 at each level of the model and compares versions |

## Requirements

- **Node 20+ and npm** (with network) for `viz-prototype`, `viz-integrate` and `viz-auto`, which build with TypeScript, Vite and D3.
- **Python 3** with the [`markdown`](https://pypi.org/project/Markdown/) package for the overview pages (`pip install markdown`), and a headless Chrome, Chromium, Brave or Edge so the agent can look at what it builds. `python skills/viz-auto/scripts/preflight.py` reports what your machine has.
- **[shadcn/ui](https://ui.shadcn.com/)** around every chart `viz-prototype` and `viz-integrate` build (the charts themselves stay plain D3): the CLI installs the components into the project, and its [skill](https://ui.shadcn.com/docs/skills) teaches the agent to use them. The preflight says when the skill is missing.
- **No server.** Each prototype is a single HTML file with your data inlined, opened from disk.

## Credits

Method and vocabulary follow Tamara Munzner, *Visualization Analysis and Design* (A K Peters/CRC Press, 2014). Figures in `skills/*/assets/` are taken or adapted from that book and other visualization literature and remain their authors' property — included for reference, not under this repo's license; see the [book's page](https://www.cs.ubc.ca/~tmm/vadbook/). The screenshots and the test report use public data from [vega-datasets](https://github.com/vega/vega-datasets); the personas and the cycling club are made up.

## License

MIT for the skill text and code, see [LICENSE](LICENSE). Figures: see Credits.
