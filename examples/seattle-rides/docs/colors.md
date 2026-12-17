# Colours: Seattle Weekend Riders

Defined once for the whole project. The same value gets the same colour in every sketch, prototype and in the app. Builds copy the D3 snippet below; they never pick a colour on the page. Source is **doc**, **assumed** or **user**, as elsewhere.

| | |
|---|---|
| **Date** | 2026-12-17 |
| **Status** | confirmed by user |

## `outcome` (categorical, identity)

The spine of the project: four day types, one hue each. Green reads as "go", the two failure modes split cool (cold) from warm (hot), and wet gets the strongest, most saturated blue because it is the one the organizer cares about most.

| Value | Hex | Reason | Source |
|---|---|---|---|
| Good | `#3f9a5b` | green = rideable / "go"; the one positive outcome | doc (D3) |
| Wet | `#3b6ea5` | rain = blue; the most saturated hue, the outcome that drives the project | doc |
| Too cold | `#8aa7bd` | a desaturated cool grey-blue, related to Wet but clearly weaker | assumed |
| Too hot | `#e08a2e` | warm orange, the opposite pole from the cool failures; distinct from green for red–green colourblindness | assumed |

```js
const outcomeColor = d3.scaleOrdinal()
  .domain(["Good", "Wet", "Too cold", "Too hot"])
  .range(["#3f9a5b", "#3b6ea5", "#8aa7bd", "#e08a2e"]);
```

## Spell `length` (quantitative, sequential)

One blue ramp, darker = longer, used wherever a spell or a wet count is shaded (Q2 timeline and intensity designs, the wet-days heatmap). Built from the Wet hue so the project reads as one.

- Scale: `d3.scaleSequential(d3.interpolateBlues)` on domain `[0, maxLength]` (compute `maxLength` from the data with `d3.max`, currently 19).
- Grouped legend where groups are clearer than a continuous ramp: `1`, `2–3`, `4–6`, `7+` days.

```js
const lengthColor = d3.scaleSequential(d3.interpolateBlues).domain([0, d3.max(spells, d => d.length)]);
// grouped:
const lengthGroup = d3.scaleOrdinal()
  .domain(["1", "2–3", "4–6", "7+"])
  .range(["#c6d9ec", "#8fb4d6", "#4f86bd", "#1f4e79"]);
```

## `temp_max` (quantitative, diverging — available, not yet used as a continuous scale)

Read as diverging around the 15–30 °C riding band: cold below, hot above. The temperature design colours dots by `outcome` instead, so this continuous scale is recorded for a future view, not used now.

- Scale: `d3.scaleDiverging(d3.interpolateRdBu)` reversed-feel with midpoint 22.5 °C (centre of the band); blue cold, red hot.

## Fixed roles

| Role | Hex | Use |
|---|---|---|
| Context / de-emphasis | `#c9cccf` | greyed-out marks, non-focus items in a pop-out view |
| Reference line | `#9aa0a6` | threshold rules, mean ticks (dashed) |
| Riding-band fill | `#eaf3ec` | the 15–30 °C shaded band behind the temperature design |
| Dry-season band fill | `#f3efe6` | the Apr–Aug shaded band behind the Q2 timeline |
| Background | `#ffffff` / `#faf9f7` | page / chart surface |
| Text | `#1c1c1a` | all labels and titles |

## View overrides

Deliberate departures from the default, so the next agent doesn't "fix" them.

| View | Colour goal | What differs | Why |
|---|---|---|---|
| Q1 design 1 (Months bars) | none | single neutral green (`Good` hue), not four hues | one series (good-day count); position already carries it, but the bars are "good days", so they take the Good hue |
| Q1 design 4 (Years lines) | identity by year | lightness ramp of one neutral, not `outcome` hues | the attribute split is year, not outcome; keep `outcome` hues free of meaning here |
| Q2 heatmap / intensity | magnitude | sequential blue ramp, not the categorical swatch | the cells and dots show an amount (wet days, mm/day), so a sequential scale, built from the Wet hue |

## Check

- Good `#3f9a5b` vs Too hot `#e08a2e`: green/orange, safe for red–green colourblindness (differ in lightness and are not a red–green pair).
- Wet `#3b6ea5` vs Too cold `#8aa7bd`: same hue family, separated by saturation and lightness; distinct in greyscale.
- All four legible on the white/`#faf9f7` background. No red–green pair appears in any single view.

## Changes

| Date | What changed | Why (evidence) |
|---|---|---|
| 2026-12-17 | Regenerated with the full-pipeline rerun: palette kept unchanged from the prior run (recolouring needs the user and every view depends on it), re-verified against the colourblind checks above. | user asked to rerun the whole workflow with the new skills |
