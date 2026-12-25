# Why the benchmark works this way

## What each level measures

| Level | The threat | What is measured here | Kind |
|---|---|---|---|
| Domain situation | wrong problem | needs quoted from the persona's row that the page meets | judged |
| Data/task abstraction | showing them the wrong thing | test items whose answer the page shows at all | measured |
| Encoding/idiom | the way it is shown doesn't work | **read correctly**: of the shown items, how many readers get right | measured |
| | | **labels and layout**, **interaction**, **motion**: checks on the live page, in every state | measured, partly judged |
| Algorithm | the computation is wrong or too slow | **correct**: every model function against a second implementation, and printed values against the raw data | measured |
| | | **speed, memory, scaling**: draw time, memory held, memory piling up, and the same again on 10x and 100x the data | measured |

## Munzner: each level has its own threat and its own test

From the nested model (Munzner 2009; *Visualization Analysis and Design*, ch. 4). **Immediate** validation is possible as soon as the decision is made; **downstream** validation needs the inner levels built.

| Level | Threat | Immediate | Downstream | What this skill does |
|---|---|---|---|---|
| Domain situation | wrong problem: the users don't have it | observe and interview target users | adoption rates | checks the page against the needs the domain doc recorded. Whether those needs are real stays open |
| Data/task abstraction | wrong abstraction: showing them the wrong thing | (none) | target users try it on their own work; field study | checks that each task's answer is on the page at all |
| Encoding/idiom | the way it is shown doesn't work | justify against perceptual principles (done in `viz-encoding`) | lab study with time and errors; discussing or measuring result images | readers do the tasks by operating the page; errors are counted |
| Algorithm | too slow, or incorrect | complexity analysis | time and memory; result images | compares the model with a second implementation; measures time, memory and their growth |

Two consequences she draws:

- **Test at the level of the claim.** A task the designers dictate can't show that it was the right task. So accuracy never counts as evidence for the domain score, nor the other way round.
- **Outer mistakes cascade.** A failed downstream test can come from any level above it. Hence the split between "not shown" and "shown but misread", and the weakest level as the headline.

Immediate validation gives only partial evidence. A simulated reader is also only partial evidence: it stands in for neither the lab study nor the target user.

## The value of a visualization: insight, time, essence, confidence

ICE-T (Wall et al. 2019, after Stasko 2014) breaks a visualization's value into these four and has about five visualization-literate raters score 21 heuristics from 1 to 7. The needs use its four components for coverage. They don't use its scale, because models rate too high (next section). To run the original with people, the survey is at visvalue.org.

## What simulated users can and can't do

| Finding | Source | Rule here |
|---|---|---|
| Personas told to have low chart literacy read as well as high-literacy ones; adding a persona moved answers *away* from human data | Panda 2026, on VLAT items | personas don't set reading ability; plain readers measure accuracy |
| Models rated charts 0.6–1.4 points above people on a 7-point scale | Panda 2026, on BeauVis | no ratings; met/not met with evidence, two judges must agree |
| A no-persona baseline picked the same chart in 8 of 9 cases | Salim & Mueller 2026 | the neutral judge shows whether the persona changed anything |
| Personas restricted to quoted interview evidence, allowed to abstain, were better calibrated and more varied; without it, all seven gave the same ranking | Nguyen et al. 2026 (Sycamore) | every need quotes the doc; "can't tell" is an answer |
| Models do worse than people on average on chart reading, with different errors | Verma et al. 2025 (CHART-6) | a missed item is a lead to check, not a verdict; claim no human accuracy |
| Weak at clusters and anomalies in particular (0.33–0.50 against 0.74 for people, on clusters) | Panda 2026 | when only a cluster or outlier item fails, look yourself before blaming the chart |
| Good for comparing variants early; not for final evaluation, safety-critical use or accessibility | Panda 2026; NN/g | use the scores to compare versions of one design |

The blind reader is this skill's own control, not taken from a study: many public datasets are familiar to a model, so an answer can come from memory instead of the chart. In the first trial it got 8 of 9 answers about the German power market without seeing the page.

Several of these are 2026 preprints with few models tested. Treat the rules as careful defaults.

## Labels, interaction and motion

Munzner puts visual encoding and interaction on one level: both can fail at "the way it is shown". `probe.py` measures the live page, because a still picture can't show a delay, a jump or a dead control.

| Check | Limit | Basis |
|---|---|---|
| Text contrast; line contrast (lead only) | 4.5:1, large text 3:1; 3:1 | WCAG 2.2, 1.4.3 and 1.4.11 |
| Click target | 24 px | WCAG 2.2, 2.5.8 |
| Keyboard | reachable | WCAG 2.2, 2.1.1; `interaction-craft.md` |
| Text size, overlap, cut-off labels | 11 px, none, none | `viz-prototype` (11–18 px type), `build-craft.md` |
| Feedback | 100 ms for hover, drag and scroll; 1 s for a click | `viz-encoding` step 5. An extra 500 ms made analysts explore and find less (Liu & Heer 2014) |
| Controls stay put, state can be undone | yes | `interaction-craft.md`; view changes and lost state are costs of interaction (Lam 2008) |
| Readers notice the gesture beforehand | most of them | people often miss that a chart is interactive (Boy et al. 2016) |
| Same items travel, don't jump | at least half in visible steps | animated transitions beat jumps for following objects and judging changes (Heer & Robertson 2007) |
| Duration | 2 s | the longest transition they tested; about 1 s did well in earlier work they cite, and slower costs time |
| Judged on the film: honest in-between frames, nothing covered, movement means a change in the data | two judges | their principles: valid graphics during the transition, minimal occlusion, consistent mapping; after Tversky et al. 2002 (congruence, apprehension) |
| Reduced motion | respected | WCAG 2.2, 2.3.3 (AAA) |

Animation helps between two states. For comparing many, side by side beats it ("eyes beat memory", Munzner ch. 6), so no motion is no fault, and a view without moving marks simply has no motion score.

## Speed, memory, scaling

| Check | Limit | Basis |
|---|---|---|
| Recompute one model function; feedback to hover or drag | 100 ms | the feedback limit above |
| Page drawn | 2 s | a budget of this suite |
| Memory held after drawing; added by ten repeats of a gesture | 100 MB; 5 MB and no new elements | budgets of this suite |
| Marks on the page | 10,000 | `viz-prototype`'s SVG budget |
| Growth of compute time from 10x to 100x the rows | order 1.3 or less (linear is 1, quadratic 2); not judged under 5 ms | n log n stays under it |

These are defaults: the user sets their own in `test.json` (`budgets`), and each check's name carries the limit it was judged by. Raise `RULES` in `probe.py` when you change a default.

## Sources

- Munzner, T. (2009). A Nested Model for Visualization Design and Validation. *IEEE TVCG* 15(6). [Project page](https://www.cs.ubc.ca/labs/imager/tr/2009/NestedModel/)
- Munzner, T. (2014). *Visualization Analysis and Design*, ch. 4. A K Peters/CRC Press.
- Wall, E. et al. (2019). A Heuristic Approach to Value-Driven Evaluation of Visualizations. *IEEE TVCG* 25(1). [PDF](https://faculty.cc.gatech.edu/~john.stasko/papers/infovis18-icet.pdf)
- Stasko, J. (2014). Value-Driven Evaluation of Visualizations. *BELIV*. [PDF](https://faculty.cc.gatech.edu/~stasko/papers/beliv14-value.pdf)
- Panda, S. (2026). LLM-Based Visualization Evaluation: How Well Do Literacy-Stratified Personas Approximate Human Judgments? [arXiv:2606.10095](https://arxiv.org/abs/2606.10095)
- Salim, S. & Mueller, K. (2026). When Do LLM Personas Support Visualization Design? [arXiv:2607.02455](https://arxiv.org/abs/2607.02455)
- Nguyen, H. N., van den Brandt, A. & Gehlenborg, N. (2026). Sycamore: Grounded Synthetic Evaluation for Visualization Systems. [arXiv:2605.08630](https://arxiv.org/abs/2605.08630)
- Verma, A. et al. (2025). Human-centered evaluation of data visualization understanding in vision-language models. [arXiv:2505.17202](https://arxiv.org/abs/2505.17202)
- Heer, J. & Robertson, G. (2007). Animated Transitions in Statistical Data Graphics. *IEEE TVCG* 13(6). [PDF](https://homes.cs.washington.edu/~jheer/files/2007-AnimatedTrans-InfoVis.pdf)
- Tversky, B., Morrison, J. B. & Betrancourt, M. (2002). Animation: can it facilitate? *IJHCS* 57(4). [DOI](https://doi.org/10.1006/ijhc.1017)
- Liu, Z. & Heer, J. (2014). The Effects of Interactive Latency on Exploratory Visual Analysis. *IEEE TVCG* 20(12). [Project page](https://idl.uw.edu/papers/latency)
- Lam, H. (2008). A Framework of Interaction Costs in Information Visualization. *IEEE TVCG* 14(6). [DOI](https://doi.org/10.1109/TVCG.2008.109)
- Boy, J. et al. (2016). Suggested Interactivity: Seeking Perceived Affordances for Information Visualization. *IEEE TVCG* 22(1). [HAL](https://hal.science/hal-01188973)
- W3C. [Web Content Accessibility Guidelines 2.2](https://www.w3.org/TR/WCAG22/)
- Nielsen Norman Group. [Synthetic Users](https://www.nngroup.com/articles/synthetic-users/)
