# The page kit

The parts, axes and interactions every prototype in a project shares. **Each question decides its own page: which charts, how they are laid out, whether there are KPIs and where they sit.** The rules behind it are in [interaction-craft.md](../../viz-encoding/references/interaction-craft.md#what-pages-share-and-what-is-their-own).

The kit is React with [shadcn/ui](https://ui.shadcn.com/) around the charts: controls, legend, chip, buttons and panel cards. A question writes D3 into the panels and nothing else, so its charts carry to any app.

**Set up once per project, before any question is built.** Everything Vite needs lives in `prototypes/` (`package.json`, `vite.config.ts`, `tsconfig.json`, `node_modules/`); throwaway helpers go in a temporary folder. If your skills list has no `shadcn` skill, ask the user to run `npx skills add shadcn/ui -g` first; running [unattended](../../viz-domain/references/unattended.md#a-missing-shadcn-skill), use the CLI alone. Copy the `.ts` and `.tsx` files and `kit.css` to `prototypes/kit/` and `components.json` to `prototypes/`, then put the values of `docs/visualization/colors.md` into the first `:root` block of `prototypes/kit/kit.css`. In `prototypes/`:

```bash
npm i d3@7 react react-dom radix-ui class-variance-authority lucide-react @fontsource/ibm-plex-sans   # the CLI below does not install what its components import
npm i -D typescript vitest vite vite-plugin-singlefile @vitejs/plugin-react tailwindcss @tailwindcss/vite tw-animate-css shadcn @types/d3 @types/react @types/react-dom @types/node
npx shadcn@latest add button card checkbox select slider toggle-group --yes   # after tsconfig.json exists; writes kit/ui/
```

`tsconfig.json` needs `"jsx": "react-jsx"`, `"paths": { "@/*": ["./*"] }`, `"node"` and `"vite/client"` in `types` and `"kit"` in `include`. `prototypes/vite.config.ts` builds one question's page at a time:

```ts
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
const q = process.env.Q!; // the question's folder
export default {
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: { alias: { "@": import.meta.dirname } },
  build: { outDir: `${q}/dist`, rollupOptions: { input: `${q}/app.html` } },
};
```

`package.json` gets `"type": "module"` and these scripts:

```json
"scripts": {
  "dev": "vite",
  "test": "vitest run",
  "build": "for f in q*-*/; do f=${f%/}; Q=$f vite build && mv $f/dist/$f/app.html $f/index.html && rm -r $f/dist || exit 1; done"
}
```

**Each question's Vite entry is `<folder>/app.html`, which you write;** `<folder>/index.html` is what the build makes of it. On the dev server (`Q=<folder> npm run dev`) open `/<folder>/app.html`.

```html
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The question?</title></head>
<body><script type="module" src="./src/main.ts"></script></body>
</html>
```

Then write `prototypes/shared.ts` from `docs/visualization/shared-encoding.md` and `docs/visualization/colors.md`, and add it to `include`:

```ts
export const VARS = {
  imports: { label: "Imports", color: "#b0447f" },
  exports: { label: "Exports", color: "#1f8a85" },
};
export const entry = (id: keyof typeof VARS) => ({ id, ...VARS[id] }); // a legend entry
export const INTERVAL = { id: "interval" as const, options: [{ value: "year", label: "Year" }, { value: "month", label: "Month" }], initial: "year" };
export const PERIOD: [number, number] = [Date.UTC(2021, 0, 1), Date.UTC(2026, 0, 1)]; // time axes over the whole period
```

After that the questions import both files and edit neither.

**In a question's `src/main.ts`:**

```ts
import { page } from "../../kit/kit";
import { INTERVAL, entry } from "../../shared";

const ui = page({
  title: "Germany's electricity trade with its neighbours",
  unit: (s) => `TWh per ${s.interval}`,
  controls: [INTERVAL],
  legend: [entry("imports"), entry("exports")],
  panels: [{ id: "balance", title: "Net balance" }, { id: "countries", title: (s) => `By neighbour, ${s.selected}` }],
  kpis: [ // optional: totals that no bar shows
    { id: "imports", label: (s) => `Imports, ${s.selected}`, unit: "TWh", series: ["imports"], value: (s) => amount(imports(s)) },
  ],
  layout: { areas: ["balance kpis", "balance countries"], columns: "minmax(0, 2fr) minmax(0, 3fr)", rows: "auto minmax(0, 1fr)" },
  selected: "2025",
  draw(state, panels) {
    drawBalance(panels.balance, state, ui);
    drawCountries(panels.countries, state, ui);
  },
});
```

**A chart:**

```ts
import { plot, svgIn, type PanelBox, type Ui } from "../../../kit/kit";

export function drawBalance(box: PanelBox, data: Year[], ui: Ui) {
  const svg = svgIn(box, "Net balance per year in TWh");       // the panel's one <svg>, in pixels
  const left = 50, right = box.width, top = 18, bottom = box.height - 30;
  const y = ui.axis(svg, { id: "balance", side: "left", base: extent(data), range: [bottom, top], cross: [left, right], zero: true });
  const marks = plot(svg, "marks", [left, right], [top, bottom]); // clipped, so a stretched axis cuts marks off cleanly
  marks.selectAll("rect").data(data).join("rect")/* … y(d.value) … */;
}
```

**Layout.** `areas`, `columns` and `rows` are the CSS grid of the page below the title. Place every panel by its id, and `kpis` or `legend` by name wherever this question needs them. The KPIs run in a row in a wide cell and in a column in a narrow one. A part the layout doesn't name takes its usual place: KPIs and legend under the title, the note at the bottom. Some shapes:

| Shape | areas | columns / rows |
|---|---|---|
| One main chart, a panel for each further part | `"main a"`, `"main b"` | `"minmax(0, 2fr) minmax(0, 1fr)"` / `"minmax(0, 1fr) minmax(0, 1fr)"` |
| Two views of the same items | `"a b"` | `"minmax(0, 2fr) minmax(0, 3fr)"` / `"minmax(0, 1fr)"` |
| Two charts over one time axis | `"price"`, `"supply"` | `"minmax(0, 1fr)"` / `"minmax(0, 3fr) minmax(0, 2fr)"` |
| Figures beside a chart | `"main kpis"` | `"minmax(0, 1fr) 200px"` / `"minmax(0, 1fr)"` |
| Figures above the chart they sum up | `"a kpis"`, `"a b"` | `"minmax(0, 2fr) minmax(0, 3fr)"` / `"auto minmax(0, 1fr)"` |

On a narrow screen everything stacks in the order of `areas`.

**Axes.** `ui.axis` draws ticks, gridlines and the grip, handles the gestures and returns the current D3 scale; draw every mark with that scale.
- `base` is the full range, from the data that is shown. `zero: true` for bars and areas. `time: true` takes milliseconds and names years, months or days.
- An axis rescales only with `zoom: true`, set where the task needs a closer look ([interaction-craft.md](../../viz-encoding/references/interaction-craft.md#scales)). A rescaled chart shows a reset-zoom icon button in its corner; dragging along the tick labels zooms to that stretch (an axis from zero stretches instead), scrolling zooms in and out, double-click and Reset go back.
- Axes with the same `id` are one scale, also across panels. When one chart draws an id twice, give each a `key`.
- Leave about 50 px left and 30 px below the plot for the tick labels, and 32 px beyond the end of a bottom axis for its grip.
- Changing a control or the legend sends the value axes back to fitting the data; a zoomed stretch of time stays.

**Drawing.**
- `draw` runs on load, on resize and on every change of state. Join by the item's id (`.data(rows, (d) => d.id)`) instead of clearing: keyboard focus survives, and after a click the kit lets each mark travel to its new place. A join by index would move one item's mark to another's.
- `ui.tip([["Country", "TWh"], ["France", "20.8"]], event)` on `pointermove`, `ui.tip(null)` on `pointerleave`; a breakdown is `ui.tip([["Station", "Empty days", "Share"], ["Hafen", "8", "40%"]], event)`. A page with only hover needs nothing else.
- `points(marks, { items, id, at, text, plot }, state.selected, ui)` gives a scatter or strip of small dots its nearest-dot hover, click and arrow keys.
- `ui.select(id)` on click; `draw` gets it as `state.selected`. A page that starts on an item passes `selected`: a second click, the chip or Esc goes back to it.
- **A limit on the plot:** give the limit control `onPlot: true` and call `ui.limit(svg, { scale, side, cross })` after the marks; the reader drags the line there, or uses the arrow keys.
- **Hover link:** give an item's marks `data-item="<id>"` in each view that should answer a hover, and call `ui.echo(id)` / `ui.echo(null)` on the ones `points` doesn't draw. Which views link is the task's call ([Links between views](../../viz-encoding/references/interaction-craft.md#links-between-views)).
- **Comparing** (only when the drill's task is compare, [interaction-craft.md](../../viz-encoding/references/interaction-craft.md); an identify drill is `ui.select`): `ui.pick(id)` adds an item to the comparison or takes it out, five at most (a sixth replaces the oldest); `draw` gets the set as `state.picked`, and the page passes `picked` for the ones compared at load. Reset restores them.
- **More categories than colours:** `page` throws past six legend entries, so a category the data can grow (shops, products) is grouped in the model: the five largest and `Other`.
- **Legend:** a click puts an entry's `id` in `state.hidden` or takes it out. Pass what is still shown to the model and recompute. A KPI lists the entries it needs in `series` and shows `–` when one is off.
- KPI labels and values, panel titles and units may be functions of the state. Compute every number in the model.
- A colour ramp is `d3.scaleSequential` or `scaleDiverging`: `build.py` takes a `scaleLinear` for a position scale and asks for its axis.
- Chart text uses the kit's classes: `tick` on axis text, `value` on emphasised numbers, `gridline` and `zero` on lines. Set no font size in a question.
- `page` throws on a third control, a fifth KPI, a seventh legend entry, an unknown control, or a layout that leaves a panel out. Change the design, not the kit.
- `?thumb` in the URL (the hub's thumbnails) is handled by the kit.

## In an app

An app shows a question's charts unchanged, inside its own frame: export `mount(rows, host)` from its `src/view.ts`, which builds the `PageSpec` and calls `page(spec, host)` with `host = { into: element, onState }`. The kit then draws the panels alone, with no title, unit, controls or legend: the app's title row shows the spec's `title` and `unit`. The app's controls call `ui.set({ … })`, `onState` reports what was picked on a chart, and `ui.close()` takes it down when the view goes.

For an app's board, `only: "<panel id>"` draws that one panel with its legend (restore its settings with `ui.set`), and `action: (panel) => node` puts the app's pin button in each panel's header.
