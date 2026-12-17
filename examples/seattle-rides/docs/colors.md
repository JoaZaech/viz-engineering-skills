# Colours: Seattle Weekend Riders

The single colour source for every view, prototype and the application. Copy the D3 snippet; never pick a colour on a page. Source is **doc**, **assumed** or **user**.

| | |
|---|---|
| **Date** | 2026-12-17 |
| **Status** | draft: every entry assumed, see docs/questions-for-user.md |

## Day class (`good`, `wet`; categorical)

The three kinds of day a ride planner sees. Sun and rain have a convention (warm yellow-orange for sun, blue for rain); the pair is Okabe–Ito orange and blue, the safest pair for red–green colourblindness.

| Value | Hex | Reason | Source |
|---|---|---|---|
| Good riding day (dry, ≥ 10 °C) | `#E69F00` | sun convention; Okabe–Ito orange | assumed |
| Dry but cold (dry, < 10 °C) | `#C9CED6` | neither good nor wet: a cool light grey-blue that recedes | assumed |
| Wet day (> 0 mm) | `#0072B2` | rain convention; Okabe–Ito blue | assumed |

## Spell length class (`spell_length` binned; ordinal, sequential)

Longer spells are worse; one blue hue from light to dark, so the classes read as an order and as "rain".

| Value | Hex | Reason | Source |
|---|---|---|---|
| 1 day | `#C6DBEF` | lightest: over by the next day | assumed |
| 2–3 days | `#6BAED6` | | assumed |
| 4–6 days | `#2171B5` | | assumed |
| 7+ days | `#08306B` | darkest: postpone a week | assumed |

## Quantitative scales

| Attribute | Scale | Domain | Source |
|---|---|---|---|
| `good_days` (heatmap cells) | sequential, built from the good-day orange: `d3.interpolateRgb("#FFF4DD", "#B36F00")` | 0 – max of the data (31) | assumed |
| spell count (heatmap cells) | sequential blues: `d3.interpolateBlues` | 0 – max of the data | assumed |

## Fixed roles

| Role | Hex | Source |
|---|---|---|
| Background | `#FAFAF9` | assumed |
| Text | `#1C1C1A` | assumed |
| Muted text, axis labels | `#6B6B66` | assumed |
| Gridlines | `#E6E5E1` | assumed |
| Neutral mark (one series, no category) | `#5B6770` | assumed |
| Grey context (de-emphasised items) | `#D3D3CE` | assumed |
| Selection highlight (outline / focus) | `#1C1C1A` | assumed: the selection darkens and outlines; no new hue, so orange and blue keep their meaning |
| Reference line (mean, threshold) | `#6B6B66` | assumed |
| Missing data | `#EFEFEC` with no fill pattern (the series has no missing values) | assumed |

## D3 snippet

```js
const COLORS = {
  bg: "#FAFAF9", text: "#1C1C1A", muted: "#6B6B66", grid: "#E6E5E1",
  neutral: "#5B6770", context: "#D3D3CE", select: "#1C1C1A", ref: "#6B6B66", missing: "#EFEFEC",
  good: "#E69F00", cold: "#C9CED6", wet: "#0072B2"
};
const dayClass = d3.scaleOrdinal()
  .domain(["Good riding day", "Dry but cold", "Wet day"])
  .range([COLORS.good, COLORS.cold, COLORS.wet]);
const spellClass = d3.scaleOrdinal()
  .domain(["1 day", "2–3 days", "4–6 days", "7+ days"])
  .range(["#C6DBEF", "#6BAED6", "#2171B5", "#08306B"]);
const goodDaysScale = max => d3.scaleSequential(d3.interpolateRgb("#FFF4DD", "#B36F00")).domain([0, max]);
const spellCountScale = max => d3.scaleSequential(d3.interpolateBlues).domain([0, max]);
```

## Colourblind check

- Orange `#E69F00` vs blue `#0072B2`: distinct under deuteranopia, protanopia and tritanopia (Okabe–Ito pair). Pass.
- Orange vs grey-blue `#C9CED6`: distinct in lightness and hue. Pass.
- Blue `#0072B2` vs grey-blue `#C9CED6`: distinct in lightness. Pass.
- The four spell blues differ in lightness by at least ~20 L* each; readable without hue. Pass.
- Light cells (`#C6DBEF`, `#FFF4DD`) on the `#FAFAF9` background are faint: draw cells with a 1px background-coloured gap and put the value as text where it fits. Fixed in the build rules.

## View overrides

| View | Colour goal | What differs | Why |
|---|---|---|---|
| Q1 good-day views with one series | none → value hue | good-day counts use the good-day orange instead of the neutral mark | the one series *is* the "good riding day" value |
| Q2 spell-length views with one series | none → value hue | spell marks use the wet blue | the one series *is* wet days |

## Changes

| Date | What changed | Why |
|---|---|---|
| 2026-12-17 | First version, autonomous run (viz-auto) | — |
