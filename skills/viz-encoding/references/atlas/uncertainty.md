# Uncertainty

A designer comes here when a value is an estimate, a forecast or a model output: each item carries a quantitative estimate plus an interval, a full probability distribution, or a set of sampled outcomes, and the task is to identify how likely an outcome is or to compare estimates without over-reading their difference. The family splits by what is drawn: an **interval** (two bounds: error bars, bands, fan chart, forest plot), a **continuous distribution** (gradient, density slab) or **discrete outcomes** (countable or animated draws: quantile dot plot, hypothetical outcome plots, ensembles). Before choosing, fix which uncertainty the data holds: uncertainty about a parameter such as a mean (standard error, confidence interval) is much narrower than the spread of individual outcomes (standard deviation, prediction interval), and readers shown only the former overestimate effects (Hofman et al.).

## Error bars (interval bars, whiskers)

- **Data:** Per item 1 quantitative estimate + a lower and an upper bound; any number of items across a categorical or ordinal key. From raw samples: per group, mean ± SD, SE or t × SE, or two quantiles.
- **Task:** Identify the plausible range of one estimate; compare estimates across items while judging whether their difference exceeds the uncertainty.
- **Mark and channels:** One line mark per item spanning the interval, on top of a point or bar for the estimate; both ends are positions on the common value scale.
- **Shows well:** The two bounds, read as aligned positions; compact enough to add to any dot plot, bar chart or scatterplot.
- **Breaks when:** The bar's meaning is unlabelled: SD, SE and CI bars over the same data give very different pictures (data-to-viz). The hard ends read as all-or-nothing limits, and on a bar chart values inside the bar are judged likelier than values equally far above it ("within-the-bar bias", Correll & Gleicher). The interval hides shape, modality and sample size.
- **D3:** Core, by hand: a `<line>` from `y(lo)` to `y(hi)` per item, optional caps; `d3.deviation` and `d3.quantile` for the bounds. Draw the estimate as a dot, not a bar, to keep the encoding symmetric about it.
- **Instead:** Gradient plot or density slab when readers must judge likelihood within the interval. Raw points (strip, beeswarm) when the items exist and are few.

## Confidence band (ribbon, error band)

- **Data:** 1 quantitative estimate + lower and upper bound per value of an ordered key (time, or the x of a fitted curve). From simulations or residuals: two quantiles per x.
- **Task:** Summarize a trend together with how well it is known; identify where along x the uncertainty is wide.
- **Mark and channels:** One area mark whose upper and lower edges are the bounds (vertical position), behind a line mark for the estimate; horizontal position = the key.
- **Shows well:** How the interval widens or narrows along x; the estimate stays readable through the translucent area.
- **Breaks when:** Bounds are computed separately at each x: the band then describes no single plausible curve and hides features of individual trajectories such as the height of their peaks (Juul et al.). The hard edge reads as a limit of the possible; several overlapping bands blend into unreadable mixtures.
- **D3:** Core: `d3.area().x().y0(d => y(d.lo)).y1(d => y(d.hi))`, drawn before the `d3.line()`; `.defined()` breaks the band where bounds are missing.
- **Instead:** Fan chart for more than one probability level. Spaghetti plot or HOPs when the shape of individual trajectories matters.

## Fan chart

- **Data:** A forecast: per future time step a central value and several nested quantile pairs (for example 10%…90%). From an ensemble: `d3.quantile` across members at each step.
- **Task:** Summarize a projection with its growing uncertainty; identify roughly how likely a range of outcomes is at a given horizon.
- **Mark and channels:** Nested area marks, one per quantile pair, around a central line; vertical position = value, horizontal position = time; colour luminance or saturation, darkest at the centre, = probability density.
- **Shows well:** That uncertainty grows with the horizon, and its skew (bands wider on one side when risks are unbalanced). In the Bank of England design each pair of bands adds 10% of the distribution, 90% is covered, and the darkest band holds the mode.
- **Breaks when:** Readers must compare probabilities exactly: they ride on luminance steps of nested bands, a weak magnitude channel. The outermost edge is read as the limit, though (in the Bank's chart) 10% of the probability lies outside it. Same pointwise limitation as the confidence band.
- **D3:** Core: one `d3.area()` per quantile pair, widest drawn first, fills from `d3.scaleSequential` or stacked low opacity; join the fan to the last observed point of the history line.
- **Instead:** A single band when one level is all the reader needs. Spaghetti plot or HOPs when readers should see concrete possible paths.

## Gradient plot (gradient interval)

- **Data:** Per item an estimate and its probability distribution (a parametric form such as mean + standard error, or posterior draws).
- **Task:** Compare a few estimates while reading uncertainty as graded, not as inside-or-outside an interval.
- **Mark and channels:** One area mark (strip) per item along the value axis; opacity or colour luminance at each position = probability density (or its cumulative form, as in Correll & Gleicher), fading out from the estimate.
- **Shows well:** Symmetric, non-binary uncertainty: in Correll & Gleicher's experiments it removed the within-the-bar bias and tempered the inflated effect sizes and confidence that bar charts with error bars produced.
- **Breaks when:** A specific probability or interval end must be read: opacity is a low-ranked magnitude channel and has no visible landmarks. Needs a clean background and some strip width; fades disappear on poor displays and in print.
- **D3:** Core, by hand: one SVG `<linearGradient>` per item with stops whose `stop-opacity` follows the density, or many thin `<rect>`s with an opacity scale. D3 has no density functions; code the normal pdf or estimate it from draws.
- **Instead:** Density slab when the shape should be readable as width. Quantile dot plot when a probability must be read off.

## Density slab with interval (eye plot, half-eye, violin of an estimate)

- **Data:** Per item a full distribution of the estimate: posterior or bootstrap draws, or a parametric distribution. Derived: a density curve, a point summary and one or two interval widths.
- **Task:** Compare a handful of estimates' full uncertainty: shape, skew, multimodality and overlap.
- **Mark and channels:** One area mark ("slab") per item, width or height = probability density along the value axis; below or inside it a point mark for the summary and line marks for intervals (thick = narrower, thin = wider). Mirrored slab = eye; one-sided = half-eye.
- **Shows well:** Skewed and multimodal uncertainty that any interval hides; like the gradient plot, the violin encoding avoided the within-the-bar bias (Correll & Gleicher).
- **Breaks when:** Readers need a probability: it is an area under a curve, which is judged poorly. With a single uncertain value the violin was no better than error bars for probability questions, and both failed on "how likely is B > A" (Hullman et al.). Slabs take space, so it suits few items.
- **D3:** Core, by hand: the Violin build from distribution.md on the draws, or evaluate the pdf on `x.ticks(100)` and draw with `d3.area()`; intervals from `d3.quantile`. State the interval levels in the chart.
- **Instead:** Quantile dot plot for readable probabilities. Error bars or a multi-level interval when there are dozens of items.

## Quantile dot plot

- **Data:** One probability distribution per item (predictive or posterior). Derived: n equally spaced quantiles (20, 50 or 100 in the source studies), each standing for a 1/n chance.
- **Task:** Identify the probability of an outcome beyond a threshold and act on it: count the dots past the threshold and divide by n.
- **Mark and channels:** One point mark (circle) per quantile, binned along the value axis and stacked as a Wilkinson dot plot; horizontal position = value, stack height = density; each dot is one equally likely outcome.
- **Shows well:** Probabilities as countable frequencies. Probability estimates varied about 1.15 times less than with a density plot (Kay et al.), and incentivised decisions with 50 dots reached 97% of the optimal payoff (Fernandes et al.).
- **Breaks when:** There are too many dots to count in the tails (100) or too few to resolve the shape (20): the dot count trades counting against shape (Kay et al.). Reads as raw observations unless the chart says each dot is a 1/n chance. Many items each need their own plot.
- **D3:** Core, by hand: `d3.quantile(draws, (i + 0.5) / n)` for i = 0…n−1, then bin to dot-diameter-wide bins and stack circles. A parametric distribution needs an inverse CDF, which D3 lacks: `jStat.normal.inv` from `https://cdn.jsdelivr.net/npm/jstat@1.9.6/dist/jstat.min.js` (HTTP 200). Choose the dot diameter so the tallest stack fits the height.
- **Instead:** Cumulative distribution plot when thresholds vary continuously (performed nearly as well in Fernandes et al.; less familiar). Density slab when shape, not probability, is the question.

## Hypothetical outcome plots (HOPs)

- **Data:** A set of sampled outcomes: draws from each item's distribution, or joint draws across items (simulation runs, bootstrap resamples). Each animation frame is one draw.
- **Task:** Compare uncertain quantities: how often is B above A, how reliable is a trend; summarize variability by watching it.
- **Mark and channels:** Any base chart (bars, lines, a map) redrawn once per draw; the time channel (animation frames) carries the distribution, and the frequency of an event across frames = its probability. Axes stay fixed.
- **Shows well:** Joint uncertainty that static intervals cannot hold. For "probability that B > A" HOPs were far more accurate than error bars or violins, which erred by at least 36 percentage points (Hullman et al.); they also helped untrained readers judge ambiguous trends (Kale et al.).
- **Breaks when:** The reader needs a precise single-value property: mean estimates were worse at high variance (Hullman et al.). Needs motion and viewing time (a median of 89 frames per task in that study), so it fails in print and at a glance; nothing can be read off a single frame.
- **D3:** Core: precompute the draws (`d3.randomNormal` or model output), step through them with `d3.interval(draw, 400)` and update via `selection.join`. 400 ms per frame is the rate Hullman et al. used. Keep scale domains fixed across frames and offer pause and step controls.
- **Instead:** Quantile dot plot or ensemble plot for a static medium (the ensemble shows all draws at once but clutters). Density slabs when each item is read alone.

## Forest plot (blobbogram)

- **Data:** A list of studies or subgroups, each with 1 quantitative effect estimate, a confidence interval and a weight, plus a pooled estimate with its interval. Often tens of rows.
- **Task:** Compare effect estimates and their precision across studies; identify whether each interval, and the pooled one, excludes the no-effect value; summarize the consistency of the effects.
- **Mark and channels:** Per row a point mark (square) at the estimate, horizontal position on a common scale; square area = the study's weight in the meta-analysis; a horizontal line mark = its confidence interval (usually 95%); a diamond at the bottom = the pooled result (Cochrane Handbook). A vertical reference line marks no effect.
- **Shows well:** Direction and precision of every study against one reference line, aligned on a common scale; heterogeneity as scatter of the intervals; a labelled table can sit in the same rows.
- **Breaks when:** Wide intervals of small studies draw the eye by length, which is why weight is encoded as square area, itself an imprecise channel. Shares the error bar's binary reading (crosses the line or not). Ratio measures on a linear axis make harmful and protective effects asymmetric.
- **D3:** Core: `scaleBand` for rows, `d3.symbol(d3.symbolSquare).size(areaScale(weight))`, a `<line>` per interval, `d3.symbolDiamond` or a polygon for the pooled row. Use `scaleLog` for ratios so 0.5 and 2 sit equally far from 1; clip intervals that leave the axis and mark them with arrows.
- **Instead:** A dot plot with error bars when there is no pooling or weighting. Density slabs per row when the estimates are posterior distributions.

## Spaghetti plot (ensemble plot)

- **Data:** An ensemble: tens to hundreds of simulated or resampled series or paths over an ordered key (time, or space for tracks). Each member is one line; members are usually interchangeable.
- **Task:** Summarize the range and shape of possible trajectories; identify clusters of scenarios and outlying members.
- **Mark and channels:** One line mark per member; position = key and value; low opacity so overlap accumulates into darkness ≈ density; hue only for a highlighted member or the mean.
- **Shows well:** Real trajectory shapes (peaks, crossings, bimodal futures) that pointwise bands average away; it led to fewer misreadings of size than a summary cone in hurricane-track studies (Padilla et al.).
- **Breaks when:** Lines overplot into a mass and no member can be followed (more than about five distinguishable lines is already hard, data-to-viz). Readers judge a location lying under a drawn line as more at risk than one between lines, although the lines are an arbitrary sample (Padilla et al.).
- **D3:** Core: one `d3.line()` path per member with `stroke-opacity` around 0.1–0.3 (rule of thumb) and `fill: none`; render to `<canvas>` via `line.context(ctx)` for thousands of members.
- **Instead:** Fan chart for a clean read of quantiles (loses trajectory shape). HOPs to show one member at a time without clutter.

## Also in this family

| Chart | Data | Relation to the charts above |
|---|---|---|
| Multi-level interval (nested interval bars) | estimate + 2–3 nested intervals | Error bars with several widths drawn as line marks of decreasing thickness (for example 50/80/95%); a fan chart for a single item. |
| CDF / CCDF plot | one distribution per item | The cumulative probability as a line or bar; a threshold's probability is read as position. Nearly as good as quantile dot plots for decisions (Fernandes et al.). |
| Stripe plot (probability stripes) | quantiles of one distribution | Quantiles as thin line marks on an axis; stripe density = probability density. The discrete analogue of the gradient plot (Kay et al.). |
| Cone of uncertainty | forecast track + error radius over time | A band in two spatial dimensions around a path. Readers take its width for the size of the storm, not the uncertainty of its position (Padilla et al.). |
| Box plot of an estimate | estimate's distribution | A box for the 50% interval and whiskers for 95%: a two-level interval; one of the four encodings Correll & Gleicher tested. |
| Icon array | one probability | n icons, k of them marked, for a k-in-n chance; the frequency framing of the quantile dot plot applied to a single binary outcome. |
| Value-suppressing uncertainty palette (VSUP) | estimate + uncertainty per area or cell | A bivariate colour scale for maps and heatmaps that merges value classes as uncertainty rises (Correll, Moritz & Heer). |
| Bar chart with error bars | estimate + interval | Error bars on bars from zero; the asymmetric bar produces the within-the-bar bias (Correll & Gleicher). |

## Sources

- https://graphics.cs.wisc.edu/Papers/2014/CG14/Preprint.pdf — Correll & Gleicher, "Error Bars Considered Harmful": within-the-bar bias, gradient and violin encodings, experiment results
- https://www.mjskay.com/papers/chi_2016_uncertain_bus.pdf — Kay et al.: quantile dot plots, stripe plots, 20/50/100 dots, variance result
- https://www.mjskay.com/papers/chi2018-uncertain-bus-decisions.pdf — Fernandes et al.: decision quality with quantile dot plots and CDFs
- https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0142444 — Hullman, Resnick & Adar: hypothetical outcome plots, 400 ms frames, comparison with error bars and violins
- https://idl.uw.edu/papers/hops-trends — Kale et al.: HOPs for judging trends (read as search summary only)
- https://www.bankofengland.co.uk/-/media/boe/files/quarterly-bulletin/1998/the-inflation-report-projections-understanding-the-fan-chart.pdf — Bank of England: fan chart construction, 10% bands, 90% coverage
- https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-10 — Cochrane Handbook: forest plot blocks, weights, intervals, diamond
- https://link.springer.com/article/10.1186/s41235-017-0076-1 — Padilla, Ruginski & Creem-Regehr: ensemble versus cone displays (read as search summary only)
- https://www.microsoft.com/en-us/research/?p=627861 — Hofman, Goldstein & Hullman: confidence versus prediction intervals (read as search summary only)
- https://arxiv.org/abs/2007.05035 — Juul et al.: pointwise intervals over ensembles suppress trajectory peaks
- https://mjskay.github.io/ggdist/articles/slabinterval.html — slab + point + interval family: eye, half-eye, gradient, CDF bar, dots
- https://www.data-to-viz.com/caveat/error_bar.html — SD, SE and CI error bars; what they hide
- https://www.data-to-viz.com/caveat/spaghetti.html — when many-line charts fail
- https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md — FT Visual Vocabulary: fan chart for projections
- https://d3js.org/d3-shape/area — `d3.area` with `y0`/`y1` for bands and fans
- https://d3js.org/d3-array/summarize — `d3.quantile`, `d3.deviation` for interval bounds
