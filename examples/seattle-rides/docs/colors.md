# Colours: Seattle weekend rides

The project's single colour source (`viz-encoding` step 6). The same value of an attribute gets the same colour in every view. Source is **doc**, **assumed** or **user**; the run was unattended, so everything here is **assumed**.

## Day outcome (`good`)

| Value | Hex | Area hex | Reason | Source |
|---|---|---|---|---|
| good day | `#00896A` | `#7FC4AF` | a calm green: the day the club can ride; Okabe–Ito bluish green, darkened to 4.2:1 on the page | assumed |
| not a good day | `#B8BDC4` | `#B8BDC4` | the neutral grey: the context everything else sits on; deliberately the quietest hue | assumed |

## Why a day is not good (`why_not_good`), for views that split the non-good days

| Value | Hex | Area hex | Reason | Source |
|---|---|---|---|---|
| rain | `#1F4E9E` | `#8DA6D1` | rain is blue by convention | assumed |
| cold | `#B07CC6` | `#D6BCE2` | purple: a cool hue that stays apart from rain's blue for red–green colour blindness | assumed |
| wind | `#C4502B` | `#E5A58F` | a rust red: the one warm reason | assumed |

## Season (`season`)

| Value | Hex | Area hex | Reason | Source |
|---|---|---|---|---|
| riding season (Apr–Oct) | `#C98200` | `#E8BE6A` | amber: warm months; 3.0:1 on the page, so the area hex is for fills and labels carry the value | assumed |
| off season (Nov–Mar) | `#4B5563` | `#9AA3AF` | slate: the cold months, dark enough to differ from amber by 24 L* | assumed |

## Ordered scales

| Attribute | Scale | Domain | Interpolator | Reason | Source |
|---|---|---|---|---|---|
| share of good days (magnitude) | sequential, one hue from the `good` green | 0 → 1 | `d3.interpolateLab('#E6F2ED', '#00634B')` | luminance rises with the share; Lab keeps the steps even | assumed |
| `days_until_dry` as a bin (1, 2, 3, 4, 5+) | sequential, one hue | 1 → 5 | `d3.interpolateLab('#DBE5F2', '#173A73')` | a wait, in the blue of rain; not read alongside the categorical `rain` | assumed |
| `year` (lines, one per year) | sequential grey, 4 steps | 2012 → 2015 | `#8A93A0`, `#6B7482`, `#4B5563`, `#2F3742` | an ordered attribute gets a luminance ramp; grey keeps the year lines behind the pooled `good` line; lightest step is 3.1:1 on the page; every line is also labelled | assumed |
| `month` (if ever coloured) | cyclic | 1 → 12 | `d3.interpolateSinebow` | Dec and Jan meet | assumed |

## Fixed roles

| Role | Hex | Reason |
|---|---|---|
| background | `#FBFBF9` | quiet and neutral |
| text | `#1F2933` | 14:1 on the background |
| secondary text, reference lines | `#6B7280` | 4.8:1 on the background |
| gridlines | `#E3E5E8` | light |
| context grey (de-emphasised items) | `#B8BDC4` | same as "not a good day" |
| selection highlight (outline) | `#1F2933` | stronger than any category hue |
| missing data | `#E3E5E8` hatched | none is missing in this data; kept for the next dataset |

## Checks

- **Colour blindness** (deuteranopia and protanopia simulated with the Machado matrices, CIELAB distance between the simulated colours): every pair that can share a view stays above 24, except where noted. The first palette failed three pairs and was changed: `cold` `#7FB2DC` had 2.2:1 contrast and sat 24 from the context grey, so it became `#B07CC6`; `wind` `#B97A00` was 6 from `riding` `#C98200`, so it became `#C4502B`; `rain` and `off` (the first slate blue) were 5 L* apart, so `off` became the grey slate `#4B5563`.
- **Contrast** against `#FBFBF9`: good 4.2, rain 7.7, cold 3.1, wind 4.5, riding 3.0 (borderline: used for fills with direct labels, never as thin text), off 7.3. The context grey (1.8) is meant to recede, and its marks carry a direct label or a position, never a colour alone.
- **Luminance and a second cue:** where two categories must be told apart on small marks (good vs not good; rain, cold and wind), they differ in L* by at least 9 and are also labelled directly.

## D3 snippet

```js
const C = {
  bg: '#FBFBF9', text: '#1F2933', muted: '#6B7280', grid: '#E3E5E8', ctx: '#B8BDC4', hi: '#1F2933',
  outcome: d3.scaleOrdinal().domain(['good', 'notgood']).range(['#00896A', '#B8BDC4']),
  outcomeArea: d3.scaleOrdinal().domain(['good', 'notgood']).range(['#7FC4AF', '#B8BDC4']),
  why: d3.scaleOrdinal().domain(['rain', 'cold', 'wind']).range(['#1F4E9E', '#B07CC6', '#C4502B']),
  whyArea: d3.scaleOrdinal().domain(['rain', 'cold', 'wind']).range(['#8DA6D1', '#D6BCE2', '#E5A58F']),
  season: d3.scaleOrdinal().domain(['riding', 'off']).range(['#C98200', '#4B5563']),
  seasonArea: d3.scaleOrdinal().domain(['riding', 'off']).range(['#E8BE6A', '#9AA3AF']),
  share: d3.scaleSequential(d3.interpolateLab('#E6F2ED', '#00634B')).domain([0, 1]),
  wait: d3.scaleSequential(d3.interpolateLab('#DBE5F2', '#173A73')).domain([1, 5]),
  year: d3.scaleOrdinal().domain([2012, 2013, 2014, 2015]).range(['#8A93A0', '#6B7482', '#4B5563', '#2F3742']),
  month: d3.scaleSequential(d3.interpolateSinebow).domain([1, 13]),
};
```

## View overrides

| View | Colour goal | What differs | Why |
|---|---|---|---|
| T1, months (share of good days) | identity of one series | the columns use the `good` hue itself rather than a neutral mark colour | the column's length is the share of good days, so the series is the `good` outcome (viz-encoding step 6, "None" goal) |
| T4, wait after a rained-out day | identity of two seasons | the two series use the `season` hues, not `good` | the comparison is between seasons; `good` means something else here |
| T1 → T4 link | pop-out | the selected month keeps its hue; the other months turn to the context grey `#B8BDC4` | the focus is a defined hue, everything else is context |
