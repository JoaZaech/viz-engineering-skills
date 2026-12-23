# Test report: which version of the viz skills builds the best page?

Run on 2026-12-23. Task: one interactive page per question for a cycling-club ride coordinator, from Seattle daily weather 2012–2015. Every build and every reader was a Claude Sonnet 5.6 subagent.

## Answer

- **The best committed version on the page you want is your current HEAD (`54a69c8`)**: fewest words, almost no sentences, no stale text when the data changes, best average rank from the blind rankers.
- **No cherry-picks.** Nothing in the two older versions tested is worth restoring.
- **Best combination:** HEAD, plus your uncommitted work (page kit, cut budget, `viz-benchmark`), plus four additions now in the working tree (below).
- **The benchmark missed what mattered most.** Simulated readers answered correctly on almost every page, including pages full of text, brackets and verdicts. The text and overlay faults were found by you, on screenshots.

## What was added after your feedback

| Addition | Where |
|---|---|
| Names and values only: no sentence or question anywhere, hover included; no describing line under a figure; every scale shows its unit | [interaction-craft.md](../skills/viz-encoding/references/interaction-craft.md), [build-craft.md](../skills/viz-prototype/references/build-craft.md), [encoding budget](../skills/viz-encoding/SKILL.md) |
| No layer of interpretation over the marks: no bracket, band, tier or verdict, even computed ones | same, and [dashboard-atlas.md](../skills/viz-encoding/references/dashboard-atlas.md) |
| Probe checks: no string over 6 words or ending a sentence; page fits a 1024 px window | [probe.py](../skills/viz-benchmark/scripts/probe.py) |
| Before showing a page: load altered data, then run the probe | [build-craft.md](../skills/viz-prototype/references/build-craft.md) |

The kit's `detail` line under a KPI is gone, its axis hints are one word, and its tooltip can show a small table.

One Q3 page built from the updated skills: 29 words, no sentences, fits 1024 px, one main chart and one support on the same scale, live probe 37 of 38.

![Q3 built from the updated skills](results/updated-skills-q3.png)

## What a person found that the benchmark did not

| Feedback on a screenshot | Change |
|---|---|
| Brackets and tier labels are tied to this one data set | No overlays |
| Too much text, sentences and questions | Names and values only |
| Five stacked rows cannot be read in five seconds | One chart first, splits behind a control |
| A pop-up as a strip of values is unreadable | A small table at the mark |
| A click that sticks is confusing | The pop-up leaves with the pointer |
| Percentages and day counts do not connect | Every share shows its count; rows add up to the total |
| Content huddles in the top left | Centred in the window |

Pages edited by hand after these rounds (the Q1 card layout was liked; the latest Q3 has had no reaction yet): [Q1](results/pages/minimal-q1-v2.html), [Q3](results/pages/minimal-q3-v2.html). Both were edited by hand from the feedback, not built by a skill, and neither was scored.

## Versions tested

| Arm | What it is |
|---|---|
| U | No skills and no block docs: a one-sentence brief and the data |
| V | Block docs, no skills |
| K | `cf7c61b`, 9 Dec |
| M | `4741288`, 18 Dec |
| R | `54a69c8`, HEAD |
| T | Your uncommitted working tree as it was before this run |
| D | T + probe gate + "compute, don't type" rule |
| C | A new one-file lean skill with the probe gate |
| C2 | C + no overlays |
| C3 | C2 + names and values only |

Questions: Q1 which months give the most good riding days; Q2 (held out, round two only) is that the same every year; Q3 how long a rain-out lasts; Q5 if Saturday is rained out, how often is Sunday good.

## Results

Averages per page at 1280×800, as it opens.

| Arm | Pages | Words | Sentences or over-long strings | Pages with stale text after a data swap | Pages clipped at 1024 px | Live checks passed | Needs met | Blind rank (1 best of 8) |
|---|---|---|---|---|---|---|---|---|
| U | 3 | 214 | 8.3 | 2 of 3 | 0 | 85% | 20/23 | 6.3 |
| V | 4 + 1 repeat | 252 (repeat 175) | 8.2 | 2 of 4 | 2 | 83% | 37/38 | 5.5 |
| K | 3 | 95 | 4.7 | 1 of 3, and 1 page frozen | 0 | 90% | 22/23 | 3.3 |
| M | 3 | 124 | 4.7 | 2 of 3, 1 of them frozen | 0 | 86% | 21/23 | 4.0 |
| R (HEAD) | 3 | 77 | 0.3 | 0 of 3 | 0 | 87% | 20/23 | 2.5 |
| T | 4 + 1 repeat | 75 | 1.8 | 1 of 4 | 0 | 89% | 37/38 | 4.8 |
| D | 4 | 98 | 3.2 | 0 of 4 | 0 | 94%* | 29/30 | 4.5 |
| C | 4 | 190 | 7.0 | 0 of 4 | 3 | 98%* | 29/30 | 5.3 |
| C2 | 2 | 161 | 5.5 | 0 of 2 | 1 | not scored | not scored | not ranked |
| C3 | 2 | 41 | 0 | 0 of 2 | 0 | own probe run only | all readings right | not ranked |

\* D and C had to pass the same probe that scores this column, so it flatters them.

"Frozen" means the page carries typed totals instead of rows, so new data cannot change it.

Build cost per page, subagent tokens: U 62–75k, V 94–109k, C 96–139k, C3 113–125k, K 140–165k, M 166–190k, R 157–191k, T 179–221k, D 185–268k.

## Findings

1. **Short words came from two of your commits.** `2df14a4` (labels are short phrases) and `e8af170` (no headline or caption) show in HEAD: 0.3 sentences per page against 4.7 for both older versions.
2. **The uncommitted work helps on quality and slipped on text.** Compared with HEAD it meets more needs and has fewer live faults (5.6 against 7.3 per page), but brought sentences back through long hover lines and KPI description lines.
3. **No skills at all gives the wordiest pages** and the most stale text, at about half the tokens.
4. **A written rule was not enough.** My lean skill (C) dropped your text rules and produced question headings, instructions and footnotes. Its "computed overlays are fine" rule produced the brackets you rejected. A check the builder must pass is what holds.
5. **The blind rankers disagree with you on tiers.** On Q1 they put pages with month tiers first. Your rule wins; do not use a model ranker to judge this.
6. **Reading accuracy does not separate versions.** It was at or near 100% everywhere, so this data set is too easy for that measure.

## Method

1. Block docs and data were fixed (taken from `4741288`), so only design and build differ.
2. Each version built each question once in a fresh subagent that saw only its own skill folder.
3. Two readers per page answered a question-specific test by operating the page; one judge checked the needs and the craft statements; `probe.py` measured labels, interactions and motion.
4. Data swap: the weather values were shifted half a year against the dates, loaded into each page, and every string and mark read again.
5. Blind rank: two rankers per question, shuffled screenshots, Q1 and Q5 only.
6. Words and clipping: counted from the live DOM.

## Limits

- **One build per version per question.** The one repeat shows how large the noise is: V wrote 248 words, then 175. Treat small gaps between rows as noise.
- **The full workflow was only partly run.** Blocks 1–3 and the prototype were run from a bare question on three other datasets ([below](#other-data)); the link and app stages were not.
- **3 of 70 commits were built.** Claims about single commits come from reading diffs.
- Two readers and one judge per page, fewer than `viz-benchmark` asks for.
- Builders could not start subagents, so the cold-glance and cut tests in the skills never ran.
- The same model built, read and judged.
- One data set, one persona, one screen size for ranking.
- The data doc says August is 0.87; the rows give 0.86.
- The updated skills were built from twice on a single question (Q3 and the film page), both before the latest rules.

## Other data

Three agents each got one dataset, one plain question and the skill files, with none of the feedback above in their brief. One build per dataset, not scored against the other versions.

| Data | Page | Live probe | Seen at 1710 × 990 |
|---|---|---|---|
| Stock prices | [page](results/pages/general-stocks.html) | 76/80 | Clicking a line opens its price; clicking its name label does nothing. The two charts side by side cover different years. |
| Cars | [page](results/pages/general-cars.html) | 67/72 | Clicking a car opens its weight and acceleration under the scatter. |
| Unemployment by industry | [page](results/pages/general-jobs.html) | 56/60 | 2009 appears in both charts. The table shades have no colour legend. |

The agents read the remaining probe failures as false alarms; this was not verified. All three pages fill the window without scrolling and raised no page errors.

**Fixed afterwards:** the page kit still allowed only two panels; the build setup was undocumented; one-line tooltip rules contradicted the breakdown table; rules added for one shared time span and clickable labels. No page has been rebuilt since.

**Then, from your feedback** on the unemployment page (a hover that repeated the printed value; trends that could not be compared): hover now only adds what is not printed, a drill has to keep the comparison, and the kit can pick several items. [The page rebuilt by hand on those rules](results/pages/general-jobs-compare.html) lays picked industries' trend lines over each other; it was not probed or scored.

**And on the stocks page** (two charts that could not be read together, no crosshair, no visible way out of a zoom): rules added for parts that line up, a crosshair on series and a visible reset, and the kit now shows **Reset zoom** on a rescaled chart. [Rebuilt by hand](results/pages/general-stocks-rows.html) as one row per company; not probed or scored.

**Further rounds of your feedback** turned fixed habits into rules that depend on the task:

| Feedback | Rule now |
|---|---|
| Comparing picked items was copied to the cars page, whose task is to read one car | What a click does follows the task: identify shows one item, compare overlays up to five, otherwise nothing |
| Dotted strings and words such as "heavier" read as filler | No separator-joined strings, no judging words beside a number |
| Labels moved with the selection; detail ran into the chart above | The detail is one bordered block with figures in fixed places |
| Zooming the scatter cut the ranking's bars off | Zoom only where the task needs a closer look; each link between views is justified by the task |
| A grid of small charts repeated one scale five times | Picked items share one chart and one scale |
| A cut-off could not be moved and its two sides ran together | A threshold is draggable; its two sides are separate boxes |

**A first fresh build from these rules.** One agent built a film page ("which genres are the safest bet to earn back their budget?") from the skills alone: [as built](results/pages/general-films-fresh.html), 40 of 41 live checks by its own probe. It kept to names and values and chose comparison because the task compares. Its right half was mostly empty, with the same 0–60% axis five times; [the version revised from your feedback](results/pages/general-films-v2.html) was edited by hand. The threshold and zoom rules were added after that build.

**Latest pages** ([cars](results/pages/general-cars-v2.html), [films](results/pages/general-films-v2.html), [unemployment](results/pages/general-jobs-compare.html), [stocks](results/pages/general-stocks-line.html)): each passes the probe's 6 layout checks on its opening state at 1440 × 900. No gestures were probed and no readers or judge were run, so this is not comparable with the scores above.

**Still open:**

- `viz-domain` asks for five questions when the user gave one.
- A result that hinges on a grouping the question never names: `viz-encoding` says cut the control, `data-types.md` says show it.
- The fresh-reader tests have no fallback for a run that cannot start subagents.
- The probe counts clickable rows as controls, so intended re-sorting fails it.
- The page kit's axis labels collide in very narrow columns.

## Also noticed

`README.md` and `benchmark/README.md` pointed at `examples/seattle-rides`, removed in `47d9a17`. `benchmark/check.py` still defaults to it.
