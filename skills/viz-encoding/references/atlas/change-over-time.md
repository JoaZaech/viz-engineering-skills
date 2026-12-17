# Change over time

A table whose key is time (a time series: one value per time step, often with a second categorical key for the series) or whose items carry time as a value (events with a date, tasks with a start and an end) brings a designer here; the targets are trends, features such as peaks and turning points, outliers, and recurring patterns. Two distinctions split the family. Time is drawn either as a **linear** axis, which shows change, or as a **cyclic** arrangement (calendar grid, season panels, circle), which shows recurrence. And the item is either a **value sampled at an instant** (lines, areas, columns) or an **event or interval** that has a time but no continuous measure (timeline, Gantt).

All charts in this family are built from the core bundle, `https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js`; none needs a separate module. `d3.scaleUtc` is the time scale to use unless local time is the point: the D3 documentation prefers it because days are always 24 hours and the result does not depend on the browser's time zone.

## Line chart (line graph, time-series plot, fever chart)

- **Data:** one ordered key (time) + one quantitative value, optionally a categorical key with one line per level. Munzner: hundreds of key levels, hundreds of value levels. From an event table: bin time with `d3.utcDay`/`utcMonth` `.floor`, then `d3.rollup` to count or sum.
- **Task:** discover or present + trends and features (rise, fall, peak, turning point) of one series; compare + trends or similarity between a few series over the same span.
- **Mark and channels:** point marks joined by connection (line) marks; horizontal position = time, vertical position on a common scale = value, colour hue = series. The reader judges the tilt of segments, not their height above a baseline.
- **Shows well:** rate and direction of change, and where two series cross or diverge. Javed et al. found overlaid lines faster than separate panels for comparing values that lie close together (local maxima).
- **Breaks when:** more than about 5 series overlap (data-to-viz's figure): lines occlude and hue no longer separates them. A categorical key implies a trend that does not exist (Zacks and Tversky, cited by Munzner). Extreme aspect ratios flatten or exaggerate slopes; Cleveland's banking sets the average segment near 45°.
- **Y-axis:** sources disagree. Data-to-viz and Tufte accept a non-zero baseline for lines; Munzner's slides say cropping makes slope mislead, except where zero is arbitrary or small changes matter.
- **D3:** core. `d3.line().x().y()` on `d3.scaleUtc` + `d3.scaleLinear`, one path per series from `d3.group`. Gotcha: `.defined(d => !isNaN(d.value))` breaks the line at missing values; without it the line interpolates straight across the gap, and a segment of one point is invisible unless the line cap is round or square.
- **Instead:** small-multiple lines for many series (loses comparison in one coordinate space); indexed line chart when series differ in magnitude; horizon chart when vertical space per series is a few pixels.

## Small-multiple line charts (panel chart, trellis, lattice)

- **Data:** time key + quantitative value + categorical key whose levels become panels; each panel repeats the same axes. Suits series counts beyond what one shared plot separates; the limit is panel size, not hue.
- **Task:** summarize + trends per series; compare + similarity of shapes across series; locate + outliers (the panel whose shape differs).
- **Mark and channels:** as the line chart, with the series attribute moved from colour hue to spatial region (the panel), the strongest identity channel.
- **Shows well:** each series' own shape without occlusion. Javed et al. found separate-panel techniques faster than overlaid lines for comparing values far apart on the display; for slope judgements small multiples and overlaid lines were the two fastest.
- **Breaks when:** the task is the exact gap between two series at one time: the values sit on unaligned scales in different panels. Free y-scales per panel show shape but make magnitudes across panels incomparable; a shared y-scale flattens small series. Javed et al. tested up to 8 series only.
- **D3:** core. One `<g>` per level of `d3.group`, positioned by `d3.scaleBand` (rows) or a row/column index; one shared `x` scale; decide shared versus per-panel `y` domain explicitly. Drawing every series in grey behind each panel's highlighted line restores the cross-series reference (data-to-viz).
- **Instead:** one line chart with a single highlighted series and the rest grey (keeps the common scale, loses identity of the grey lines); horizon chart when panels must shrink below about 24 px.

## Indexed line chart (rebased, index chart, relative change)

- **Data:** as the line chart, plus a derived attribute: value ÷ value at a base time (× 100, or as percentage change). The index replaces the raw value on the y-axis.
- **Task:** derive relative change, then compare + trends of series whose absolute magnitudes differ by orders ("which grew fastest since the base date").
- **Mark and channels:** identical to the line chart; vertical position = index, all lines pass through the same point at the base time.
- **Shows well:** relative growth on a common scale; ranking of series by growth at any time after the base.
- **Breaks when:** absolute size matters to the task (it is removed). The picture depends on the base date: a base at a series' trough or peak inflates or deflates everything after it. A base value near zero produces an unbounded index.
- **D3:** core. Look up the base value per series with `d3.bisector(d => d.date).center`, divide, and plot with `d3.line`. Over long growth spans `d3.scaleLog` makes equal ratios equal distances. An interactive base date (rebase on pointer move) removes the dependence on one choice.
- **Instead:** small-multiple lines with free y-scales (keeps raw units, loses the common scale); slope chart when only base and end matter.

## Step chart (stepped line, staircase)

- **Data:** time key + a quantitative or ordinal value that holds constant between discrete change moments (a price list, an interest rate, stock on hand, a state). Irregular change times are normal.
- **Task:** identify the value in force at a time (lookup); locate the moments of change; compare the size and duration of each level.
- **Mark and channels:** a line of horizontal and vertical segments; horizontal segment length = duration of a level, vertical jump = size of the change.
- **Shows well:** that nothing happened between changes, and exactly when each change took effect; a sloped line would assert gradual change that the data does not contain.
- **Breaks when:** the measure really varies continuously between samples (the flat segments invent stability), or changes are so frequent that steps merge into a jagged line.
- **D3:** core. `d3.line().curve(d3.curveStepAfter)`: the value holds until the next point. `curveStepBefore` and `curveStep` (change at the midpoint) place the jump elsewhere and state a different fact. Append a final point at the domain end or the last level has no width.
- **Instead:** line chart for a continuously varying measure; Gantt-style interval bars when the levels are categorical states, not magnitudes.

## Area chart (filled line)

- **Data:** time key + one quantitative value measured from a meaningful zero (a count, a total, a volume).
- **Task:** present + trends in a single total where magnitude, not only direction, is the message.
- **Mark and channels:** one area mark bounded by the value line and the zero baseline; vertical position of the top edge = value; the filled height adds a length reading of magnitude.
- **Shows well:** how a total changes (FT Visual Vocabulary) and its size relative to zero; a strong figure when the chart is small.
- **Breaks when:** the baseline is not zero: the filled length then encodes nothing. Several areas overlaid on one baseline occlude each other. FT: change in components is very hard to see once areas are stacked.
- **D3:** core. `d3.area().x().y0(y(0)).y1(d => y(d.value))`. Gotcha: the default `y0` is the constant 0, which in SVG coordinates is the top of the chart and gives a hanging area; always set `y0` to the scale's zero.
- **Instead:** line chart when zero is not meaningful or series must overlap; stacked area or streamgraph for composition over time (see the composition family; only the bottom layer and the total keep an aligned baseline).

## Column chart over time (vertical bars on a time axis)

- **Data:** an ordinal time key of discrete periods (months, quarters, years) + one quantitative total per period. Rule of thumb: a few dozen periods before columns become hairlines.
- **Task:** compare + magnitudes of individual periods; identify + extremes (the highest period); lookup of one period's value.
- **Mark and channels:** one line/area mark (bar) per period; horizontal position = period, length on an aligned zero baseline = value.
- **Shows well:** each period as a separate total (sales in a month, rainfall in a year); bar tops are positions on a common scale and bar lengths are aligned, the two most accurate magnitude readings.
- **Breaks when:** the y-axis does not start at zero (bar length then misstates ratios; data-to-viz reports consensus on this). FT: usually best with one series at a time; grouped columns for several series fragment the trend.
- **D3:** core. `d3.scaleBand` over the period list, or `d3.scaleUtc` with `width = x(interval.offset(d, 1)) - x(d)`. Gotcha: a band scale built from the data's own periods silently closes the gap of a missing period; build the domain with `d3.utcMonth.range(start, end)`.
- **Instead:** line chart when the trend matters more than single periods or the measure is a rate or a stock; FT's line + column pairs an amount (columns) with a rate (line).

## Horizon chart (horizon graph)

- **Data:** many time series on comparable scales: time key + quantitative value + a categorical key with tens of levels, each given a row only a few pixels tall. Diverging values (around a baseline) or sequential.
- **Task:** summarize + trends and locate + outliers or features across many series at once; browse for the series and time where something unusual happens.
- **Mark and channels:** an area chart cut into equal value bands that are layered into one band's height; vertical position within the band + colour luminance/saturation = band level; negative values mirrored up or offset, in a second hue.
- **Shows well:** more value resolution per pixel of height. Heer et al.: mirroring negatives cost neither time nor accuracy, and 2-band charts were read more accurately than plain line charts below 24 px height.
- **Breaks when:** readers must be taught the folding. Heer et al. discourage 4 or more bands (time and error rose) and found unbanded charts faster and more accurate than 2-band charts at 24 to 48 px height. Javed et al. found overlaid lines faster for local comparisons such as finding the maximum.
- **D3:** core. One `d3.area` path per series, reused with `<use>` once per band, each copy translated down by one row height inside a `clipPath` and filled from a sequential scheme (`d3.schemeBlues[n]`); the y-range spans `bands ×` the row height. Mirroring is by hand: a second area on the negated values with a second colour ramp.
- **Instead:** small-multiple lines when each row can have about 24 px or more (no decoding, less dense); a time × series heatmap when only colour is affordable (loses the position reading entirely).

## Slope chart (slopegraph)

- **Data:** one categorical key + a quantitative value at two time points (FT: two or three). Munzner: dozens of items, hundreds of value levels. From a time series: filter to the two dates, or aggregate two periods.
- **Task:** derive change, then compare + the direction and size of change across items; identify + outliers (the line with unusual slope); read the rank at either end.
- **Mark and channels:** a connection mark per item between two vertical axes; vertical position at each end = value, tilt = change; labels at the line ends replace a legend.
- **Shows well:** who rose and who fell, rank order at both dates, and lines that run against the general direction (Tufte: lines of unusual slope stand out).
- **Breaks when:** the path between the two dates matters (it is hidden, so the choice of endpoints decides the story); many items end at similar values, so labels collide; values span orders of magnitude, where Tufte suggests a log scale so slope shows the rate of change.
- **D3:** core. `d3.scalePoint` for the two columns, `d3.scaleLinear` for y, `d3.line`. Label de-overlap is by hand: sort each column's labels by y and push neighbours apart until each pair is at least a line height apart (the Observable slope chart's iterative "dodge").
- **Instead:** dumbbell (the same two values on one aligned axis, sortable by change; loses rank crossings); a sorted bar chart of the derived change (loses start and end levels); line chart when intermediate times matter.

## Bump chart (rank chart, bumps chart)

- **Data:** time key (a handful to a few dozen ordinal steps) + categorical key + a derived ordinal rank per step. From a table of values: rank within each time step (`d3.rank`, or sort and take the index).
- **Task:** compare + rank trajectories; locate when one item overtook another; identify who led at each step.
- **Mark and channels:** point marks joined by connection marks; horizontal position = time step, vertical position = rank (1 at the top), colour hue = item; crossings are the events.
- **Shows well:** order and changes of order, with evenly spaced lines that stay legible where the underlying values bunch together.
- **Breaks when:** the size of the gap matters: a lead of 1 and a lead of 1000 look the same. Ties need an explicit rule. Crossings multiply with items and steps; rule of thumb: about 10 to 15 coloured lines before paths can no longer be followed. Items entering or leaving the ranking leave broken lines.
- **D3:** core. `d3.scalePoint` for steps and for ranks, `d3.line().curve(d3.curveBumpX)` (horizontal tangents at each point keep crossings between steps); `.defined` for steps where an item is unranked. Label both ends; Tufte asks for the reordered names at the right.
- **Instead:** line chart of the raw values (keeps magnitude, lines overlap where values bunch); slope chart for two steps only; highlight a few lines and grey the rest when there are many items.

## Calendar heatmap (calendar view, GitHub-style contribution grid)

- **Data:** one quantitative (or ordinal) value per day, over months to several years. From an event table: floor timestamps with `d3.utcDay`, then `d3.rollup` to count or sum; days with no events must be filled with zero or shown as missing.
- **Task:** discover + recurring patterns by weekday, week and season; locate + outliers (the anomalous day); browse a known date region.
- **Mark and channels:** one area mark (cell) per day; horizontal position = week of year, vertical position = day of week, one block per year; colour luminance = value.
- **Shows well:** weekly and seasonal rhythm at once, because the same weekday is aligned in a row; holidays and one-off days stand out. FT: temporal patterns at the expense of precision in quantity.
- **Breaks when:** values must be compared precisely (colour luminance ranks seventh among magnitude channels); the data has no daily or weekly rhythm (the grid adds nothing over a line); a skewed distribution puts most days in one colour step.
- **D3:** core. `x = d3.utcMonday.count(d3.utcYear(d), d) * cell`, `y = ((d.getUTCDay() + 6) % 7) * cell`, colour from `d3.scaleSequential` or `d3.scaleQuantize`. Month outlines are a hand-built path; use `utcSunday` for Sunday-first weeks. Gotcha: local-time intervals have 23- and 25-hour days at daylight-saving changes, which shifts cells; stay in UTC.
- **Instead:** line chart of a 7-day rolling mean for the trend (loses the weekday pattern); cycle plot for the seasonal pattern with a position reading; an hour × weekday heatmap for sub-daily data.

## Cycle plot (seasonal subseries plot, month plot)

- **Data:** a time series with a known period: a cyclic key (month of year, weekday, hour) × a sequential key (year, week) + one quantitative value. From a dated table: derive both keys from the date.
- **Task:** discover + the seasonal pattern and + the trend within each season, separately ("is every December rising, or only the average?"); locate + outliers after accounting for seasonality.
- **Mark and channels:** one small line per season (all Januaries in year order, then all Februaries, …) side by side on a shared y-scale; vertical position = value; a horizontal reference line per panel = that season's mean.
- **Shows well:** between-season differences (the mean lines) and within-season change over the years (each small line), which a plain line chart mixes into one zig-zag.
- **Breaks when:** the period is unknown or unstable (NIST: the period must be specified first; an autocorrelation plot finds it); a strong overall trend dominates each panel until the series is detrended; the overall chronological shape is needed (it is cut apart).
- **D3:** core. `d3.group` by season, an outer `d3.scaleBand` over seasons and an inner `d3.scaleLinear` or `scalePoint` over years within each band, one `d3.line` and one mean rule (`d3.mean`) per band, one shared y-scale.
- **Instead:** seasonal overlay (one line per year over a Jan–Dec axis; compares whole years, spaghetti beyond a few years); box plots per season when there are many cycles (NIST's suggestion; loses the order of years).

## Radial line chart (polar line, polar area, radial time series)

- **Data:** time key with a cyclic reading (time of day, day of year) + one quantitative value; one or several laps.
- **Task:** discover or present + a periodic pattern; compare + the same phase across laps.
- **Mark and channels:** connection or area marks in polar coordinates; angle = position in the cycle, radius = value.
- **Shows well:** the wrap-around: the end of the cycle is adjacent to its start, so a pattern that spans midnight or the new year is not cut in two. Munzner's slides: radial layouts suit cyclic patterns and evaluating periodicity, and should be avoided otherwise.
- **Breaks when:** values must be compared: positions along differently oriented radii are unaligned, and are read less accurately than rectilinear aligned positions (Munzner). The same change covers more arc at a larger radius, so outer laps look bigger. Non-cyclic data implies a cycle that is not there.
- **D3:** core. `d3.lineRadial().angle().radius()` (or `d3.areaRadial`) with `d3.scaleUtc` ranged to `[0, 2π]`; angle is in radians with 0 at 12 o'clock; `d3.pointRadial` places ticks and labels; `d3.curveLinearClosed` closes a single lap. The D3 docs advise against `curveMonotoneX/Y` here. Start the radius scale at an inner radius above zero or low values collapse into the centre.
- **Instead:** cycle plot or seasonal overlay (aligned positions, but the cycle's seam is cut at the axis ends); calendar heatmap for daily data.

## Timeline (event timeline, chronology)

- **Data:** items with time as a value, not a key: an event with one date (or a start and end), a label and optionally a category. Rule of thumb: tens of labelled events; beyond that it becomes an unlabelled event plot.
- **Task:** present or look up + the order of events and the intervals between them; discover + features such as clusters and gaps in time.
- **Mark and channels:** a point mark (or short line for a duration) per event; horizontal position on a time scale = date; colour hue or vertical lane = category; the text label carries the identity.
- **Shows well:** sequence, and on a scaled axis the spacing and density of events (the Data Visualisation Catalogue separates scaled timelines from unscaled ones, which show order only).
- **Breaks when:** events bunch: labels collide and need vertical dodging, which adds a meaningless vertical position. An unscaled timeline makes unequal intervals look equal. It carries no quantitative measure; magnitude needs a second channel or chart.
- **D3:** core. `d3.scaleUtc` + `d3.axisBottom`, circles or `d3.symbol` at `x(date)`. Label placement is by hand: sort by date and assign each label to the first lane whose last label ends before this one starts; leader lines join label and point.
- **Instead:** a line or column chart with annotated events when a measure exists; Gantt when durations and overlaps are the point; a table when exact dates are read and compared.

## Gantt chart (interval chart, span chart; swimlane timeline)

- **Data:** items with two related time values, start and end (duration derived), keyed by a categorical attribute (task, resource, person); optionally links (dependencies), completion and group. Munzner: dozens of key levels, hundreds of value levels.
- **Task:** compare + temporal overlap and ordering between intervals; identify what is active at a given time; follow start/end dependencies (paths).
- **Mark and channels:** a line mark (bar) per interval; horizontal position = start, length = duration (so the end is a position too); vertical region (row) = task or lane; colour hue = category; connection marks = dependencies.
- **Shows well:** which intervals run in parallel, where the gaps are, and the overall span; a vertical rule marks "now".
- **Breaks when:** rows outnumber the screen height (scrolling destroys the overlap comparison); durations span orders of magnitude, so short tasks vanish beside long ones; dependency arrows between distant rows cross and tangle. Zero-duration milestones have no bar length.
- **D3:** core. `d3.scaleBand` for rows, `d3.scaleUtc` for x, `rect` with `x = x(start)`, `width = x(end) - x(start)`, a minimum width or `d3.symbol` for milestones. Dependency links are hand-built elbow paths. A swimlane timeline uses the same code with the lane as the band key and several bars per row.
- **Instead:** PERT or another node-link diagram when dependency topology matters more than dates (loses the time axis); a step chart when one entity moves through quantitative levels; a timeline when durations are negligible.

## Candlestick chart (Japanese candlestick; OHLC bar chart)

- **Data:** per trading period, four quantitative values: open, high, low, close (+ volume). From a table of trades: group by period, take first, max, min and last price (`d3.rollup`).
- **Task:** identify + the range and direction of each period; discover + features (recognised reversal and continuation patterns) and volatility over recent periods.
- **Mark and channels:** a glyph per period: a thin line from low to high (wick) and a thick bar from open to close (body); vertical position = price; colour = direction (the catalogue's convention: white or green for close above open, black or red for close below). The OHLC bar replaces the body with a left tick (open) and right tick (close).
- **Shows well:** within-period range against the net move, gaps between one close and the next open, and runs of same-direction periods.
- **Breaks when:** the reader takes it for a box plot (it shows four prices, not a distribution, and nothing of the path or volatility inside the period); periods are many, so bodies shrink below a pixel (rule of thumb: a few hundred periods per chart width); direction is carried by a red/green pair alone, which fails for red-green colour-vision deficiency.
- **D3:** core. Two `line` elements per period, the body with `stroke-width = x.bandwidth()`. Gotcha: markets skip weekends and holidays, so a continuous time scale leaves gaps; the Observable example uses `d3.scaleBand` over the list of trading days (`d3.utcDays` filtered on `getUTCDay`) and labels ticks with `d3.utcMonday`.
- **Instead:** a line chart of the close for long spans and for trend alone (loses range and open); OHLC bars when body fill would dominate at small widths.

## Also in this family

| Chart | Data | Relation to the charts above |
|---|---|---|
| Spline / smoothed line | time + 1 quant | Line chart with a curve. `d3.curveMonotoneX` passes through the points without creating extrema between them; `curveBasis` does not pass through the points and `curveCatmullRom` can overshoot (D3 recommends alpha 0.5), so both can show values that are not in the data |
| Sparkline | one time series, word-sized | Line chart without axes or labels, set in text or a table cell (Tufte); marks for the last, high and low values and a normal-range band supply the context an axis would |
| Seasonal overlay (year-over-year lines) | cyclic key × year + 1 quant | One line per year over a Jan–Dec axis; the cycle plot with its two keys swapped |
| Spiral plot (time-series spiral) | long periodic series | Radial line unrolled onto an Archimedean spiral, one lap per period; cycles line up along a radius only when the lap length equals the data's period. By hand: `angle = 2π·t/period`, `radius` grows linearly with `t`, placed with `d3.pointRadial` |
| Time × category heatmap | time bins × cat (or hour × weekday) + 1 quant | Calendar heatmap with a free second key; the fallback of the horizon chart when only colour is affordable |
| Connected scatterplot | 2 quants sampled at the same times | Time is the order of the connection marks, not an axis; an alternative to a dual-axis line chart. Haroz et al.: simple ones are understood and engaging, direction needs arrows or date labels (see the relationship family) |
| Dual-axis line chart | time + 2 quants in different units | Two line charts sharing an x-axis; the apparent crossing and relative slope depend on the two axis ranges. Munzner: acceptable if the scales are commensurate, easy to mislead otherwise |
| Line + column | time + an amount and a rate | FT's pairing of columns (amount) with a line (rate); a dual-axis chart with distinct marks |
| Stacked area, 100% stacked area, streamgraph | time + cat + 1 quant | Area chart with one layer per category (`d3.stack`, `d3.stackOffsetWiggle`); see the composition family |
| Fan chart, confidence band | time + a central value and intervals | Line chart with widening `d3.area` bands for projection uncertainty; see the uncertainty family |
| Surplus/deficit line | time + 1 diverging quant, or 2 series | Line with the area to a reference line or between two series filled by sign; see the deviation family |
| Dumbbell | 2 time points × cat | Slope chart laid on one aligned axis, one row per item |
| Event / spike plot (raster, barcode, rug) | event times (+ cat lanes) | Timeline without labels: a tick per event; density of ticks shows rate |
| Circle timeline | events with a size, in cat lanes | Timeline with area = magnitude (FT: discrete values of varying size across categories); FT's seismogram draws the same values as spikes |
| Priestley timeline | intervals with a date and a duration | Gantt chart used for history: lifespans or reigns as bars on a shared time axis |
| Swimlane timeline | intervals × lane (resource, team) | Gantt chart with several bars per row |
| PERT chart | tasks + dependency links | The Gantt chart's dependencies as a node-link diagram, without a time axis; see flow and process |
| OHLC bar chart | open, high, low, close per period | Candlestick with ticks in place of the body |

## Sources

- https://www.cs.ubc.ca/~tmm/talks/vad/vadallslides-2021.pdf — Munzner's VAD slides: idiom boxes for dot/line chart, indexed line, Gantt, slopegraph, dual-axis, connected scatterplot; aspect-ratio banking; y-axis cropping; radial layouts for cyclic data
- https://hci.stanford.edu/courses/cs448b/w09/Heer-Horizon.pdf — Heer, Kong and Agrawala 2009: horizon chart band counts, mirroring, chart-height thresholds
- https://cs.au.dk/~elm/pdf/multilinevis.pdf — Javed, McDonnel and Elmqvist 2010: overlaid versus separate-panel time series, up to 8 series
- https://tableau.com/sites/default/files/2023-01/Haroz-TVCG-2016.pdf — Haroz, Kosara and Franconeri 2016: connected scatterplot comprehension and the need for direction cues
- https://www.data-to-viz.com/graph/line.html — line chart definition and caveats
- https://www.data-to-viz.com/caveat/spaghetti.html — the roughly-5-series limit, highlighting and small multiples
- https://www.data-to-viz.com/graph/area.html — area chart definition and caveats
- https://www.data-to-viz.com/graph/connectedscatter.html — connected scatterplot variants and the time-direction caveat
- https://www.data-to-viz.com/caveat/cut_y_axis.html — zero baseline: consensus for bars, none for lines (Tufte quote)
- https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md — FT Visual Vocabulary "Change over time" entries
- https://datavizcatalogue.com/methods/candlestick_chart.html — candlestick anatomy, colour convention, limits
- https://datavizcatalogue.com/methods/OHLC_chart.html — OHLC bar anatomy
- https://datavizcatalogue.com/methods/gantt_chart.html — Gantt encodings: completion, dependencies, milestones, today line
- https://datavizcatalogue.com/methods/timeline.html — scaled versus unscaled timelines
- https://datavizcatalogue.com/methods/calendar.html — calendar forms
- https://datavizcatalogue.com/methods/spiral_plot.html — spiral plot construction
- https://datavizcatalogue.com/methods/stream_graph.html — streamgraph limits
- https://itl.nist.gov/div898/handbook/pmc/section4/pmc4431.htm — NIST handbook: seasonal subseries plot, known-period requirement, box plot alternative
- https://www.edwardtufte.com/notebook/slopegraphs-for-comparing-gradients-slopegraph-theory-and-practice/ — Tufte on slopegraphs and bumps charts, label collisions, log scale
- https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/ — Tufte on sparklines: word-sized, end-point marks, normal-range band
- https://datavizproject.com/data-type/bump-chart/ — resolved to the slope chart page: two points versus the line chart's three or more
- https://d3js.org/d3-shape/line — `line.defined`, default curve, single-point segments
- https://d3js.org/d3-shape/area — `area.y0` default and the hanging-area warning
- https://d3js.org/d3-shape/curve — step, monotone, bump, basis and Catmull–Rom curve properties
- https://d3js.org/d3-shape/radial-line — `lineRadial` angle convention, monotone-curve warning
- https://d3js.org/d3-time — `interval.count`, `floor`, `range`, `offset`; UTC versus local intervals and daylight saving
- https://d3js.org/d3-scale/time — `scaleUtc` preferred over `scaleTime`
- https://observablehq.com/@d3/horizon-chart — horizon construction with `d3.area`, `<use>` and `clipPath`
- https://observablehq.com/@d3/calendar — calendar cell positions and month outline path
- https://observablehq.com/@d3/candlestick-chart — band scale over trading days, two lines per period
- https://observablehq.com/@d3/slope-chart — `scalePoint`, label dodge
- https://observablehq.com/@d3/radial-area-chart — `lineRadial`/`areaRadial`, `pointRadial`, time scale ranged to 2π
