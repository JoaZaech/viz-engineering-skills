# Colours: Weekend rides in Seattle

The project's single colour source. The same value of an attribute gets the same colour in every view, prototype and dashboard. Procedure: the `viz-encoding` skill's colour-definition.md. Colour **never carries position, order or n**: those sit on position and length (see `docs/shared-encoding.md`).

| | |
|---|---|
| **Status** | draft: written in an unattended run, every row is **assumed**; the colour questions are in `docs/questions-for-user.md` (encoding O8–O9) |
| **Background / surface** | white `#FFFFFF`; every contrast below is against it |

## What colour is for, per view

| View | Goal | Colour used for |
|---|---|---|
| T1 months (good share by month) | none (position says it all); one series, so the single value-colour: **Good** | the bars/dots are good days, so they take the `Good` hue; nothing else is coloured |
| T3 days of rain left, then two shares | identity of status | the count of cancelled days = `Rained out`; the "next week good" share = `Good`; a "not good" split (alternative B) = `Neutral` |
| T5 Sunday after a rained-out Saturday | none; one series: **Good** (good Sundays) | bars = `Good`; the thin-evidence flag is a dashed outline and hatch, not a hue |

## Outcome of a day (categorical: `is_good_day`, `is_rained_out`)

| Value | Hex | Area hex | Reason | Source |
|---|---|---|---|---|
| Good riding day (also "next week good", "Sunday good") | `#2E9E6B` | `#7CC9A4` | Green = fine to ride; fine on a colour-blind-safe green (Okabe–Ito bluish green family), 3.4:1 on white | assumed |
| Rained out (also "cancelled day") | `#1D4F91` | `#7FA6D6` | Blue = rain, the domain's natural convention; dark enough for 8.1:1 on white | assumed |
| Not good / other (a dry but cold or windy day, "next week not good") | `#6B7480` | `#DDE1E6` | A day that is neither of the above is plain grey, not a third hue; 4.7:1 | assumed |

Use **Area hex** (lighter, less saturated) for big fills (bars, heat cells, unit squares) **with a 1.5 px outline in the main hex**; use the **main hex** for dots, thin lines and text. The area hex alone fails 3:1 on white by design: the outline carries the contrast.

## Season (categorical, ordinal and cyclic: `season`; only if a view colours by season)

No chosen view colours by season: it is the x position (T1 band labels, T5 columns). Defined so that a later view does not invent them.

| Value | Hex | Area hex | Reason | Source |
|---|---|---|---|---|
| Dec–Feb | `#4338A8` | `#A9A3DB` | Cold indigo; far from the status blues in hue | assumed |
| Mar–May | `#D0709F` | `#EBB7CF` | Blossom pink | assumed |
| Jun–Aug | `#A87900` | `#E0C46E` | Dark gold (plain yellow fails 3:1 on white, so it is darkened) | assumed |
| Sep–Nov | `#8A3B0F` | `#CF9A78` | Autumn brown | assumed |

A view that colours by season does not also colour by status in the same marks (6 hues plus greys is the budget).

## Weekday (categorical, cyclic: `weekday`; Saturday and Sunday only)

| Value | Hex | Area hex | Reason | Source |
|---|---|---|---|---|
| Saturday | `#3E4C59` | `#9AA5B1` | Neutrals only, so the weekday never competes with the status hues; the two differ by 36 in L* | assumed |
| Sunday | `#9AA5B1` | `#CDD4DB` | The lighter of the pair | assumed |

Position or a text label is the first choice for the weekday; these only serve a build that must tint by weekday.

## Not coloured

`year` is a position within the month band (left to right 2012 → 2015) in T1; if a build must colour it, use the ordered scale below, never category hues. `month` is position and a label. `weekend_lost` and any count (n) are length, not hue.

## Ordered scales

| Attribute | Type | Domain | D3 | Reason | Source |
|---|---|---|---|---|---|
| `good_share`, `sun_good_share`, any share of good days (heat cells) | sequential, one hue | 0 → 1, fixed in every view | `d3.scaleSequential(d3.interpolateLab('#EEF7F2', '#14633F')).domain([0, 1])` | Built from the Good hue, light to dark; a fixed domain so 50 % is the same colour everywhere; Lab keeps steps even | assumed |
| `wet_days_left`, counts of cancelled days (heat cells) | sequential, one hue | 0 → max of the view | `d3.scaleSequential(d3.interpolateLab('#EDF2FA', '#1D4F91')).domain([0, max])` | Built from the Rained-out hue | assumed |
| `year` (when it must be coloured) | ordinal, sequential | 2012 → 2015, 4 steps | `d3.scaleOrdinal([2012, 2013, 2014, 2015], [0.15, 0.4, 0.65, 0.9].map(t => d3.interpolateLab('#C3CAD2', '#1F2933')(t)))` | Neutral greys, light to dark; 4 steps is the most small marks carry, so the year is also labelled | assumed |
| Diverging | none | | | No attribute has a midpoint the tasks read (a share against the overall 26 % is the nearest, and no view needs it) | assumed |
| Cyclic | none | | | `month` and `season` are drawn as position in calendar order; no continuous cyclic colour is needed | assumed |

Heat-cell text turns white where `d3.lab(fill).l < 58`.

## Fixed roles

| Role | Hex | Contrast on white | Use | Source |
|---|---|---|---|---|
| Missing / no value | hatch: `#FFFFFF` with `#6B7480` 45° lines | 4.7:1 (lines) | the one cancelled day with no "a week later" (T3), the thin-evidence bar (T5) | assumed |
| Other / grey context | `#6B7480` (area `#DDE1E6`) | 4.7:1 | de-emphasised items; same as the Neutral outcome | assumed |
| Highlight (pop-out) | ink `#1F2933` 2 px outline plus a bold label; the item keeps its own hue | 14.8:1 | the selected month or season; no new highlight hue | assumed |
| Reference line | `#6B7480`, dashed `4 3` | 4.7:1 | break lines, the overall-share line | assumed |
| Gridline | `#E5E8EC` | decorative | grid only | assumed |
| Axis, text | `#1F2933` | 14.8:1 | labels, axes | assumed |
| Secondary text | `#5B6670` | 5.9:1 | n counts, captions | assumed |
| Background | `#FFFFFF` | | | assumed |

## Checks

- **Red–green and blue–yellow colour blindness** (simulated with the Machado et al. matrices, ΔE76 between pairs that can share a view):
  - Good / Rained out: 82 normal, 68 protan, 64 deutan, 30 tritan. Passes.
  - Good / Neutral: 51 normal, 33 protan, 24 deutan, 33 tritan. The weakest pair that shares a view (T3 alternative B, the stacked bars): 24 is borderline, so the two also differ in luminance (L* 58 against 48) and in the area hex (L* 75 against 89), the fills carry an outline, and the legend names both. **Fixed from:** a light grey `#B9C0C8` that failed 3:1 on white (1.8:1), then `#8A939E` that passed 3:1 but sat 3 L* from the green (ΔE 22 under deuteranopia); the final `#6B7480` is 10 L* darker than the green.
  - Rained out / Neutral: 38, 34, 40, 21 (tritan). Differs by 15 in L*; passes with the legend.
  - Season hues: every pair except Jun–Aug / Sep–Nov is ≥ 47 under normal, protan and deutan vision; that pair is 35 normal, 29 protan, 24 deutan (L* 54 against 35, so it also differs in luminance). **Failed:** Mar–May / Jun–Aug under tritanopia (ΔE 18, L* 59 against 54); mitigated by always labelling seasons by text and position, never by hue alone. Summer and autumn first came out far too close (a vermillion, ΔE 4 under deuteranopia) and autumn was changed to the brown above.
  - Saturday / Sunday: 36 in every simulation.
- **Luminance contrast against white:** every main hex ≥ 3:1 for marks (Good 3.4, Rained out 8.1, Neutral 4.7, seasons 3.2–8.9) and ≥ 4.5:1 for text (ink 14.8, secondary 5.9). The area hexes are below 3:1 by design and always carry a main-hex outline. **Failed and fixed:** plain yellow for Jun–Aug (below 2:1) became the dark gold; the first grey for Other (1.8:1) became `#6B7480`.
- **Small marks:** the dots in T1 are ink with a white fill (position carries the year), so hue is never the only cue for any pair.

## D3 snippet

```js
const colors = {
  good:     { main: '#2E9E6B', area: '#7CC9A4' },
  rainedOut:{ main: '#1D4F91', area: '#7FA6D6' },
  neutral:  { main: '#6B7480', area: '#DDE1E6' },   // "not good", other, grey context
  season: d3.scaleOrdinal()
    .domain(['Dec–Feb', 'Mar–May', 'Jun–Aug', 'Sep–Nov'])
    .range(['#4338A8', '#D0709F', '#A87900', '#8A3B0F']),
  seasonArea: d3.scaleOrdinal()
    .domain(['Dec–Feb', 'Mar–May', 'Jun–Aug', 'Sep–Nov'])
    .range(['#A9A3DB', '#EBB7CF', '#E0C46E', '#CF9A78']),
  weekday: d3.scaleOrdinal().domain(['Saturday', 'Sunday']).range(['#3E4C59', '#9AA5B1']),
  goodShare: d3.scaleSequential(d3.interpolateLab('#EEF7F2', '#14633F')).domain([0, 1]),
  rainCount: max => d3.scaleSequential(d3.interpolateLab('#EDF2FA', '#1D4F91')).domain([0, max]),
  year: d3.scaleOrdinal([2012, 2013, 2014, 2015],
    [0.15, 0.4, 0.65, 0.9].map(t => d3.interpolateLab('#C3CAD2', '#1F2933')(t))),
  roles: { ink: '#1F2933', muted: '#5B6670', grid: '#E5E8EC', ref: '#6B7480', bg: '#FFFFFF', highlight: '#1F2933' }
};
// Large fill + outline:  .attr('fill', colors.good.area).attr('stroke', colors.good.main).attr('stroke-width', 1.5)
// Missing: a white pattern with 45° lines in colors.roles.ref
```

## View overrides

| View | Colour goal | What differs | Why |
|---|---|---|---|
| T1 months, T5 seasons | none (one series) | the one series takes the `Good` hue instead of a neutral mark colour | the bars are good days (T1) and good Sundays (T5), which have their own hue; recorded so a build does not "neutralise" it |
| T5 thin evidence | flag, not identity | the bar with fewer than 10 cases is hatched with a dashed outline in the same `Good` hue | n is not a colour attribute; the flag is a pattern so the hue keeps meaning "good" |
| T3 alternative C (table) | magnitude by length, not hue | no sequential ramp; bars use the status area hexes | the table reads numbers; a ramp would add a second, weaker encoding of the same count |
