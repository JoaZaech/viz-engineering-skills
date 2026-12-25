# Colours: Wildlife strikes at 50 airports

The project's single colour source for both designed questions ([encoding/q1.md](encoding/q1.md), [encoding/q2.md](encoding/q2.md)). The reading rules for shared attributes are in [shared-encoding.md](shared-encoding.md).

| | |
|---|---|
| **Status** | draft: 7 assumptions, the O rows below. Written unattended, not confirmed |
| **Theme** | light only, on the page kit's neutrals |

## What colour does in each view

| View | Part | Colour goal |
|---|---|---|
| Q1 ranked bars | bars | identity: named animal or unidentified (`identified`), by hue and solid against outlined |
| Q1 number columns, block headings | text | none: text colour |
| Q2 month columns, phase bars | bars | pop-out: the busiest month and top phase in the dark step of the `strikes` slate, the rest in the lighter one |
| Q2 year-by-month table | cell fill | magnitude: `strikes`, on a ramp of the same neutral |
| Q2 selected month | column, table column outline, tick | pop-out: the selection accent |

`animal`, `phase`, `month`, `year`, `damage_level`, `size` and both shares are not coloured.

## `identified` (Q1)

| Value | Hex | Area hex | Reason | Source |
|---|---|---|---|---|
| named animal | `#0072B2` | — | Okabe–Ito blue; these bars are the possible targets. The data has no colour convention of its own | assumed (O1) |
| unidentified | `#8c8c8c` (outline) | `#ececec` | grey, the usual reading of "no name given"; outlined on a pale fill, so these longer bars do not outweigh the named ones. The outline carries the length | assumed (O2) |

## `strikes` (Q2)

The measure has one slate neutral in two steps. `damaging_strikes` in Q1 is coloured by `identified`, not by the measure.

| Use | Hex or scale | Domain | Reason | Source |
|---|---|---|---|---|
| columns and bars | `#8592a0` | — | one series per panel; position and length say the values | assumed (O3) |
| busiest month, top phase (all that tie) | `#26384a` | — | the marks that answer the question, found before reading a number | assumed (O7) |
| year-by-month cells | sequential, `d3.interpolateLab("#e8ecf0", "#2f3e4e")` | 0 to the largest year × month cell shown, for the chosen airport and phase (up to 22) | one hue, lightness falling as the count rises; continuous, because the number is printed in each cell | assumed (O4) |

- A month on record with no strike takes the ramp's zero end, `#e8ecf0`. A month outside the record has no cell.
- Cell numbers are `#000000` or `#ffffff`, whichever contrasts more with the fill (at least 4.5:1 on every step of the ramp).

## Fixed roles

| Role | Hex | Note | Source |
|---|---|---|---|
| selection accent | `#D55E00` | Q2's selected month only; Okabe–Ito vermillion | assumed (O5) |
| page background | `#f7f6f3` | kit `--bg` | assumed (O6) |
| panel surface | `#ffffff` | kit `--surface` | assumed (O6) |
| titles, names, value labels | `#222222` | kit `--head` | assumed (O6) |
| body text | `#555555` | kit `--text` | assumed (O6) |
| axis ticks, units | `#6b6b6b` | kit `--faint` | assumed (O6) |
| gridlines | `#e3ddd8` | kit `--grid` | assumed (O6) |
| hover, focus | `#efe7e3`, `#333333` | kit `--band`, `--strong` | assumed (O6) |
| chosen phase row | `#333333` | a 1.5 px frame and a bold name; not a fill, which would take the lighter slate under 3:1 | assumed (O6) |
| missing data | none | no cell for a month outside the record; unidentified animals are a category above, not missing | doc |
| "Other" | none | Q1's remainder row is text without a bar | doc |

## Checks

Contrast is the WCAG ratio. Colour-blindness is a protanopia and deuteranopia simulation (Machado 2009), with the distance between two colours as CIELAB ΔE76.

| Check | Result |
|---|---|
| Marks against the panel surface, at least 3:1 | blue 5.2, grey outline 3.4, slate 3.2, dark slate 12.0, accent 3.9: pass. The pale fill of an unidentified bar (1.2) is not relied on |
| Text against the panel surface, at least 4.5:1 | `#222222` 15.9, `#555555` 7.5, `#6b6b6b` 5.3: pass. The accent (3.9) is not used for text: a selected month's name stays `#222222` |
| Blue against grey (Q1) | ΔE 39 protan, 47 deutan: distinct. The second cues are solid against outlined, the block and its heading |
| Accent against slate (Q2) | ΔE 63 protan, 72 deutan against the lighter step, 70 and 85 against the dark one: distinct in hue. Lightness against the lighter step is close (1.2:1); second cues below |
| Dark against lighter slate (Q2) | ΔE 37 protan, 38 deutan, lightness 3.8:1: distinct, also without colour |
| Pale cells against the surface | **fails 3:1** (1.2 at zero), as the low end of a light-to-dark ramp does; the printed number carries the value. An empty cell differs from a missing cell only by this faint fill |
| Accent outline against the darkest cell | 2.8: **fails 3:1** if drawn on the cell; fixed by the gap below |

Required of the build, so that hue is never the only cue:
- The tick on a phase bar reaches at least 3 px above and below the bar, with a 1 px surface-colour edge.
- The outline of the selected table column sits outside the cells, with a 1 px surface-colour gap.
- The selected month is also named in its chip and set bold under its column.

## D3 snippet

The neutrals are already the values in the kit's first `:root` block, so `kit.css` needs no change.

```ts
import * as d3 from "d3";

export const identifiedColor = d3.scaleOrdinal<string, string>()
  .domain(["named", "unidentified"])
  .range(["#0072B2", "#8c8c8c"]); // unidentified: this is the outline
export const UNIDENTIFIED_FILL = "#ececec";

export const STRIKES = "#8592a0";
export const PEAK = "#26384a";
export const SELECTED = "#D55E00";

/** max = the largest year × month count shown */
export const strikesRamp = (max: number) =>
  d3.scaleSequential(d3.interpolateLab("#e8ecf0", "#2f3e4e")).domain([0, max]);

/** black or white, whichever contrasts more with the cell fill */
export const cellText = (fill: string) => {
  const { r, g, b } = d3.rgb(fill);
  const [R, G, B] = [r, g, b].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  const L = 0.2126 * R + 0.7152 * G + 0.0722 * B;
  return (L + 0.05) / 0.05 >= 1.05 / (L + 0.05) ? "#000000" : "#ffffff";
};
```

## View overrides

| View | Colour goal | What differs | Why |
|---|---|---|---|
| Q2 year-by-month table | magnitude | `strikes` is a lightness ramp of its slate, not the flat hex | cells are compared across two keys; position is taken by month and year |
| Q2 selected month | pop-out | the selected column takes the accent and its tick marks the phase bars; other columns keep their slate and are not greyed | the year stays the comparison |

## Assumptions

| # | About | Question | Best guess used |
|---|---|---|---|
| O1 | `identified` = named | Which colour for animals that could be targets? | Blue `#0072B2` |
| O2 | `identified` = unidentified | Should reports with no named animal look quieter than named ones? | Yes: grey outline on a pale fill, same scale |
| O3 | `strikes` | Should plain strike counts be neutral? | Yes, slate for columns and bars |
| O4 | year-by-month table | Which shading for the cells? | Pale to dark slate, scaled to the chosen airport |
| O5 | selection | Which highlight for a selected month? | Vermillion `#D55E00` |
| O6 | theme | Light or dark page? | Light, the kit's neutrals unchanged |
| O7 | peak | Should the busiest month and top phase be darker than the rest? | Yes, `#26384a` |
