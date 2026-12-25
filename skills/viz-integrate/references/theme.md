# Theme

The app's UI colours are chosen for its charts: **the data owns the colour**, and the theme is the quiet ground it sits on. Inside an existing app with its own design tokens, keep theirs: run the checks of step 4 on their surfaces, and record.

## 1. Read the data colours

From `docs/visualization/colors.md`: every data hue, the fixed roles (background, text, grey context, highlight) and the View overrides. Note whether the palette runs warm or cool, and which hues it leaves free.

## 2. Draft two or three themes

Each is a full set of shadcn CSS variables, taken from a shadcn base colour or built by you. Look up the current variable names and base colours at ui.shadcn.com/docs/theming.

Two rules from Munzner bind every draft. **Quiet** (ch. 10): saturation pulls the eye, so surfaces, borders and controls are greys or barely tinted, every one less saturated than any data hue. **Right in black and white** (ch. 6): whatever a UI colour says, such as pressed, selected or focused, it also says by luminance or shape, so it survives any colour blindness.

- **Greys** lean to the data's temperature: warm greys (`stone`) beside browns and ambers, cool ones (`slate`, `zinc`) beside blues.
- **`--primary` and `--ring`** mark the pressed and focused control: a dark grey, or one muted hue far from every data hue, so a chosen button never reads as a category.
- **Surfaces** (`--background`, `--card`, `--sidebar`) stay near-neutral, the card standing clear of the page. Start from the background and text roles in `colors.md`: the marks were checked against them.
- **Mode** follows the persona's moment of use, light unless the domain says otherwise. A dark theme re-runs the contrast check on every data hex.

## 3. Try each on the real charts

Set the variables in one place. With a copied kit, that is the `:root` project values of its `kit.css`, which the charts and shadcn's variables both read, plus the `--sidebar-*` variables the kit leaves unset; delete the second `:root` that `shadcn init` wrote. Without a kit, it is the CSS file `npx shadcn@latest info` names. Edit the values by hand, since `shadcn apply` also overwrites fonts and components.

Screenshot the busiest view, and one with a selection, under each theme (`python <viz-prototype skill folder>/scripts/shot.py <page> <out.png> --vision <kind>` shows it as another reader sees it).

## 4. Pick and check

Pick the quietest theme that passes. Look at its screenshots plain and under each `--vision` kind; it passes when:

- `blurredVision`: what stands out first is a data mark, never a control or a surface;
- `deuteranopia`, `protanopia`, `tritanopia`: every UI colour stays apart from the data hues and the grey context marks;
- `achromatopsia`: page, card and marks still layer, and pressed, hovered, focused and disabled controls are each told apart;
- computed from the hex values, every mark has at least 3:1 contrast on the card and all text 4.5:1. Quiet is low saturation, never faint text.

A pair of data hues that fails here is a fix to `colors.md`, by [its recolour rule](../../viz-encoding/references/colour-definition.md).

## 5. Record

- `docs/visualization/colors.md`, a `## UI theme` table `| Variable | Hex | Reason | Source |`: the values, so every later build takes the same ones.
- `application.md` section 2: the candidates, the pick and why, and the contrast figures.

Done when the app shows the recorded values and both records are written.
