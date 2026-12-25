# Colour definition (viz-encoding step 7)

The full procedure behind step 7 of [SKILL.md](../SKILL.md#7-colour-definition). The result is `docs/visualization/colors.md`, the project's single colour source.

The same value of an attribute gets the same colour in every view, prototype and dashboard. If `docs/visualization/colors.md` exists, read it and only add what is missing. Recolouring an entry is a project-wide change: keep a **user**-confirmed entry unless you have a real reason; change it in the file (mark it **assumed**), name the old and new hue and the reason in your message so the user can confirm or revert, and rebuild every view from the file.

First decide what colour is **for** in each view, because the goal sets the palette ([viz-effectiveness.md](viz-effectiveness.md) on pop-out and discriminability):
- **Identity:** tell categories apart (a line per fuel, a stacked bar). Uses the categorical colours below.
- **Pop-out:** make one item or group stand out (the record year, the selected region). The focus keeps its own defined hue, everything else turns to the grey context colour; don't invent a new highlight hue for a category that already has one.
- **Magnitude:** show an amount (heatmap cells, a choropleth). Uses the attribute's sequential or diverging scale, not category hues.
- **None:** colour adds nothing (one series, position already says it all); use the single neutral mark colour. If the one series is a value that has its own colour (empty hours, which are the `Empty` status), you may use that hue instead; either way, record the choice in View overrides.

Entries cover only attributes a primary task's view actually colours; a view added later adds its own.

Consistency is the default, and the exceptions are deliberate and written down: a view may use colour differently when its goal needs it (a pop-out view greys out the other categories; a heatmap of coal output uses a sequential scale built from coal's hue rather than the categorical swatch). Record every such case as a row in the file's **View overrides** table (`| View | Colour goal | What differs | Why |`), so the next agent sees it was intended and doesn't "fix" it, and keep even then the mapping intact: a value that is coloured always gets its own hue, never another category's.

- **Categorical attributes** a view colours: one row per value with its hex code and the reason. Start from the domain's own convention and the meaning of the thing: coal near-black or dark brown, gas grey-blue, solar yellow, wind light blue, a political party its party colour, a brand its brand colour. Values without a convention get distinct hues from a colourblind-safe categorical palette (Okabe–Ito or Tableau 10). At most 6 category hues; group the rest into an "Other" in neutral grey (the fixed roles below also use the hue budget of [viz-effectiveness.md §1](viz-effectiveness.md#1-discriminability)). Related values get related hues (hard coal and lignite two browns; onshore and offshore wind two blues), still far enough apart to pass the check below on the smallest mark they appear on.
- **Mark size:** small marks (points, thin lines) need a saturated hue, and large areas (stacked areas, treemap cells, map regions) need a lighter, less saturated version of the same hue. When a value colours both kinds of mark, give it an **area hex** next to its main hex, so the value keeps its hue in every view and each build picks the hex by mark size.
- **Quantitative and ordinal attributes** a view colours: one ordered scale, with its name (`d3.interpolateBlues`) and its domain:
  - **Sequential**: luminance changes monotonically from low to high. Use one hue when the task reads large-scale structure. Use multiple hues ordered by luminance (`d3.interpolateViridis`, `d3.interpolateCividis`) when fine structure matters. A rainbow or turbo scale is the trap here: its hues have no perceived order, and its steps look uneven.
  - **Diverging**: for an attribute with a meaningful midpoint (zero, a target, an average). A light neutral at the midpoint, saturated colours at both ends, and two hues; blue–orange stays distinct for colour-blind readers.
  - **Cyclic**: an attribute that wraps (hour, month, direction) gets a scale whose ends meet (`d3.interpolateSinebow`, or a two-hue cyclic ramp), so 23:00 and 00:00 look alike.
  - **Segmented or continuous**: segmented classes (`d3.scaleQuantize`, `scaleThreshold`) when readers match a colour to a legend value, within the luminance bins of [viz-effectiveness.md §1](viz-effectiveness.md#1-discriminability). Continuous when the overall shape matters more than reading single values.
  - **Interpolation**: a scale between your own endpoints interpolates in a perceptual space, `d3.interpolateLab` or `d3.interpolateHcl` (for example `d3.scaleSequential(d3.interpolateLab(lo, hi))`). D3 interpolates colour ranges in RGB unless told otherwise, which gives muddy midtones and uneven steps, so always name the interpolator. Judge lightness by CIELAB L* (`d3.lab(c).l`); HSL lightness is not perceived luminance.
- **Fixed roles:** missing data, "Other", grey context for de-emphasised items, the highlight for a selection, reference lines, the background and text colours.
- **Check:**
  - Each pair of colours that can appear in the same view stays distinct for red–green colour blindness (simulate it). That includes the pairs of a category against a role colour: a category close to the context grey reads as de-emphasised.
  - Every mark differs from the background in **luminance**, not only in hue: WCAG contrast of at least 3:1 for marks and 4.5:1 for text. Yellow on a light background fails, so darken it to a gold.
  - Where two categories must be told apart on small marks, they also differ in luminance or carry a second cue (shape, a direct label), so hue is never the only cue.
  - Note in the doc which pairs failed and how you fixed them.

Format: a table per attribute `| Value | Hex | Area hex | Reason | Source |` (Area hex `—` when the value never fills a large area), with the source **doc**, **assumed** or **user** as elsewhere. Then a short "D3 snippet" with the scales as code (`d3.scaleOrdinal().domain([...]).range([...])`, ordered scales with their named interpolator) that builds can copy unchanged, and the View overrides table.
