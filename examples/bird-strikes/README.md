# Bird strikes: one request, with and without the skills

The same request and data were given to Claude Sonnet 5.6 twice: once as it is, once with these skills running unattended (`/viz-auto`). Both apps were then tested the same way.

**In short**

- Every printed number that was checked is correct in both apps, and simulated readers answered every test question correctly on both.
- With the skills, the patrol-planning view met all 8 of the user's needs instead of 5, readers needed fewer actions, and the design reasoning is written down.
- It cost about 21 times as much and took about 17 times as long.
- The app built without the skills has more features.

| | Without the skills | With the skills |
|---|---|---|
| Time to build | 3 min | 50 min |
| Cost at API prices | $0.70 | $14.91 |
| Tokens (most are cached re-reads) | 0.63 million | 51 million |
| What you get | One HTML page and its source | The app, a prototype per question, design documents, 31 tests, a shipping spec |

## The request

> I coordinate wildlife hazard management for the airports in this file. I want to know two things. Which animals actually cause damage, so we know what to target? And when in the year, and in which phase of flight, do strikes happen at a given airport, so we can plan patrols? Build me an interactive app that opens from disk in a browser on my laptop.

Data: 10,000 reported strikes on aircraft at 50 airports, 1990–2002, from [vega-datasets](https://github.com/vega/vega-datasets) ([brief](brief.md)).

## The two apps

Clone the repo and open them in a browser:

- Without: [`without-skills/index.html`](without-skills/index.html)
- With: [`with-skills/app/wildlife-strikes/dist/index.html`](with-skills/app/wildlife-strikes/dist/index.html), after one round of fixes

### Which animals cause damage?

| Without the skills | With the skills, first build |
|---|---|
| ![A sortable species table with summary sentences, damage share with confidence ranges, reported cost and a verdict per species](images/targets-without.png) | ![Bars of damaging strikes per animal, named animals apart from unidentified birds](images/targets-with.png) |

### When should we patrol?

Sacramento in both:

| Without the skills | With the skills, first build |
|---|---|
| ![Month bars split by damage, a month by flight phase grid cut off at the bottom, and a month by time of day grid](images/patrols-without.png) | ![Month bars, a month by year grid and flight phase shares on one screen](images/patrols-with.png) |

After the fix round, the same two views: [targets](images/targets-with-fixed.png), [patrols](images/patrols-with-fixed.png).

## Scores

Scored 0 to 100 by [`viz-benchmark`](../../skills/viz-benchmark). **Compare "without" with "with"**: both are first builds. "Fixed" is the skills app after one [`viz-iterate`](../../skills/viz-iterate) round, which the other app never got.

| | Targets: without | with | fixed | Patrols: without | with | fixed |
|---|---|---|---|---|---|---|
| The user's needs met | 100 | 86 | 100 | 62 | 100 | 100 |
| Labels and layout | 70 | 80 | 90 | 56 | 70 | 100 |
| Interaction | 92 | 90 | 88 | 78 | 85 | 80 |
| Animation | none | 76 | 79 | none | 92 | 92 |
| Scaling to more rows | 100 | 92 | 100 | 100 | 100 | 95 |

Both apps scored 100 in all three columns on: answers shown, read correctly by readers, numbers right, speed and memory.

One rule in "labels and layout" is this project's own taste: a page shows names and values, no sentences. Without that rule the row reads 78, 78, 89 (targets) and 62, 67, 100 (patrols).

Full reports, with every failed check: [targets](with-skills/prototypes/q1-targets/benchmark/report.md), [patrols](with-skills/prototypes/q2-patrols/benchmark/report.md).

### Actions needed to answer all the questions

Average of three simulated readers:

| | Without | With | Fixed |
|---|---|---|---|
| Targets | 5 | 3 | 1 |
| Patrols | 17 | 12 | 12 |

A simulated user working toward their own goal used 17, 10 and 9 actions on targets, and 24, 18 and 19 on patrols.

## What each app can do

| | Without | With (fixed) |
|---|---|---|
| Rank animals by damaging strikes, with damage share | Yes | Yes |
| Keep unidentified birds visible (most of the damage) | A warning and a second table | On the same chart, under the named animals |
| Pick one airport | Yes | Yes, with search |
| Months and flight phases on one laptop screen | No, the phase grid is cut off | Yes |
| Month by year, to see whether a peak repeats | As a sentence | As a grid |
| Look into one month or phase | Click a grid cell to see what was struck | Click a month or a phase to filter |
| Time of day | Yes | **No** |
| Damaging strikes apart, over the year | Yes | **No** |
| Patrol timing for one species | Yes | **No** |
| Reported cost | Yes | **No** |
| Year range, compare airports | Yes | **No** |
| Print or export a patrol sheet | Yes | **No** |
| Page on what the data cannot tell you | Yes (for example: no flight counts, so no risk per flight) | **No** |
| Sortable columns, confidence ranges, verdicts | Yes | **No** |

The skills build what the request and the user's needs ask for and leave the rest out. Whether that is focus or loss depends on you: for patrol planning, time of day is a real gap.

## What the fix round changed

One `viz-iterate` run (9 minutes, $1.64) on the first build's test findings:

- The page now says what counts as damaging.
- Picking an airport no longer leaves the header and chart disagreeing.
- Clicking a flight phase now filters; before, it did nothing.
- Month names sit under the bars, the peak stands out, and tooltips no longer cover the patrol charts.
- Animations that showed bars out of step with their axis were replaced by a short fade.

Still wrong after it:

- A tooltip on the targets chart hides part of the bar above.
- Fading rows briefly print over each other.
- A month, phase or airport picked in Patrols does not all carry to Targets, and the page does not always say so.
- Readers did not spot the Patrols controls from the opening screen (true of both apps).
- One speed check on the patrol calculation passes on some runs and fails on others.

## How it was built

**Without the skills:** one agent in an empty folder, started so that no skills, hooks or project instructions could load:

```bash
claude -p --safe-mode --disable-slash-commands --model claude-sonnet-5-6 --effort high --permission-mode auto "<the request, the file name, and: do not ask questions>"
```

**With the skills:** `/viz-auto`, which ran a fresh agent for each step: the user and their needs, the data, the tasks, the chart design, a prototype per question, then one app. Read what it decided, and what it had to assume, in [`with-skills/docs/visualization/`](with-skills/docs/visualization/), and see the [prototypes](with-skills/prototypes/index.html). The prototypes still show the design from before the fix round.

The skills were version 1.0.0 plus uncommitted work on the day of the run. Some have been edited since, so a rerun may differ.

## Cost in detail

| | Tokens | Cost |
|---|---|---|
| Build without the skills | 0.63 million | $0.70 |
| Build with the skills: step agents | 31 million | $11.21 |
| Build with the skills: coordinating them | 20 million | $3.70 |
| Fix round, coordination not included | 3.7 million | $1.64 |
| Testing one app | 7.6 to 8.8 million | $3.10 to $3.41 |
| Writing the shared test and its reference answers | 1.6 million | $1.35 |

Prices per million tokens: $2 input, $4 cache write (1 hour), $2.50 cache write (5 minutes), $0.10 cache read, $10 output. Testing is not part of either build. Not counted anywhere: coordinating the tests and writing this page, and one earlier "without" build that was thrown away because it had seen skill material ($0.77).

## How far to trust this

This is one dataset, one request and one build of each. It shows what happened once.

- **The test favours the skills.** Its needs and questions were written from the skills run's own analysis, before any design existed. The other build never saw them.
- **The people are simulated.** The same model built the apps, read them and judged them. Nobody who coordinates wildlife hazards has tried either.
- Treat small gaps as noise; the reading score alone has a margin of 15 to 19 points.
- Only a 1440×900 laptop screen was tested.
- The finished apps were tested, not the prototypes `viz-benchmark` normally scores.
- Readers got 15 actions for targets and 25 for patrols. Larger data means the same rows repeated 10 times.
- Three faults in the testing scripts were fixed in a private copy, used for both apps: a screenshot left the page selected, and two layout checks raised false alarms. The repo's scripts may score slightly differently.
- The skills run was not given the same effort setting as the other build.
- No person approved anything: the skills run signed off its own designs.

## Run the tests again

Each question has its frozen test, the three tested pages and the raw results in `with-skills/prototypes/q*/benchmark/`: run 1 is without, run 2 with, run 3 fixed. Rescore a folder with:

```bash
python3 skills/viz-benchmark/scripts/score.py examples/bird-strikes/with-skills/prototypes/q1-targets/benchmark
```
