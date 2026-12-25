# Theme

**The data owns the colour**; the theme is the quiet ground under the charts. Inside an existing app with its own design tokens, keep theirs: run the checks of step 4 on their surfaces, and record.

## 1. Read the data colours

From `docs/visualization/colors.md`: every data hue, the fixed roles (background, text, grey context, highlight) and the View overrides. Note whether the palette runs warm or cool, and which hues it leaves free.

## 2. Draft two or three themes

Each is a full set of shadcn CSS variables, from a shadcn base colour or your own (current names: ui.shadcn.com/docs/theming). Every draft is **quiet** (surfaces, borders and controls grey or barely tinted, each less saturated than any data hue) and **right in black and white** (pressed, selected or focused also shows by luminance or shape).

- **Greys** lean to the data's temperature: warm (`stone`) beside browns and ambers, cool (`slate`, `zinc`) beside blues.
- **`--primary` and `--ring`** (pressed, focused): a dark grey, or one muted hue far from every data hue, so a chosen button never reads as a category.
- **Surfaces** (`--background`, `--card`, `--sidebar`) near-neutral, the card standing clear of the page. Start from the background and text roles in `colors.md`: the marks were checked against them.
- **Mode** follows the persona's moment of use, light unless the domain says otherwise. A dark theme re-runs the contrast check on every data hex.

## 3. Try each on the real charts

Set the variables in one place. With a copied kit: the `:root` project values of its `kit.css`, which charts and shadcn variables both read, plus the `--sidebar-*` variables the kit leaves unset; in the CSS file `shadcn init` wrote, delete its `:root` block and keep its `@theme` block, which maps the sidebar colours (both `:root` blocks of `kit.css` stay). Without a kit: the CSS file `npx shadcn@latest info` names. Edit values by hand, since `shadcn apply` also overwrites fonts and components.

Screenshot the busiest view, and one with a selection, under each theme (`python <viz-prototype skill folder>/scripts/shot.py <page> <out.png> --vision <kind>` shows it as another reader sees it).

## 4. Pick and check

Pick the quietest theme that passes. Check the quietest draft first, plain and under each `--vision` kind, and the next only if it fails:

- `blurredVision`: a data mark stands out first, never a control or surface;
- `deuteranopia`, `protanopia`, `tritanopia`: every UI colour stays apart from the data hues and grey context marks;
- `achromatopsia`: page, card and marks still layer, and pressed, hovered, focused and disabled controls are each told apart;
- computed from the hex values: every mark at least 3:1 contrast on the card, all text 4.5:1.

A pair of data hues that fails here is a fix to `colors.md`, by [its recolour rule](../../viz-encoding/references/colour-definition.md).

## 5. Record

- `docs/visualization/colors.md`: a `## UI theme` table `| Variable | Hex | Reason | Source |`, so every later build takes the same values.
- `application.md` section 2: the candidates, the pick and why, and the contrast figures.

Done when the app shows the recorded values and both records are written.
