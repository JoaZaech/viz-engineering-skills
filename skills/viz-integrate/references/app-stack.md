# App stack

How to build anything that puts **several charts together**: the linked prototype (`viz-prototype` round 3) and the app (`viz-integrate`). A single chart stays a plain D3 HTML page (`viz-prototype` rounds 1–2). Once charts share a screen, the layout, the shared selection and the chrome around them decide whether it feels like a tool, and that is a framework's job.

An existing app's framework and design system take precedence over this stack: build in theirs, keeping the division of labour in §2 (the other frameworks are in [shipping-patterns.md §4](shipping-patterns.md#4-framework-handoff)). Everything below is the greenfield default.

## 1. The stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **React + TypeScript on Vite** (`npm create vite@latest <dir> -- --template react-ts`) | JSX renders SVG natively, so marks are ordinary components; Vite builds with no config; React is the stack a build team most likely already runs |
| Charts | **D3 v7 from npm** (`npm i d3@7 @types/d3`) | the math (scales, shapes, `d3-array` roll-ups, `d3-time`, `d3-format`) and the behaviours that need the DOM (axis, brush, zoom) |
| Chrome | **Tailwind + shadcn/ui** | the parts that make it an application: `Sidebar` for screens, `Card` for panels, `ToggleGroup` for granularity, `Select` and `Badge` for filters and selection chips, `Sheet` for the details side panel, `Skeleton`, `Table`, `Tooltip` on KPI labels. The components are copied into `src/components/ui/`, so the team owns them. Install by shadcn's current Vite guide (ui.shadcn.com/docs/installation/vite), since its steps change between releases |
| Screens | **React Router, hash router** — only with two or more screens | hash routes work opened from disk; drill-across is a link |
| Build | **vite-plugin-singlefile** | `npm run build` emits one `dist/index.html` with JS, CSS and data inlined, so it opens from disk like the prototypes, with no server |

Svelte fits D3 just as well; choose it only when the team already writes Svelte. Pick no other charting library (Recharts, visx, Nivo) here: the encodings were designed in D3, and porting them keeps what was validated.

## 2. D3 inside React

**D3 computes, React renders.** Each DOM node has exactly one owner.

- **Marks are JSX.** Compute scales in `useMemo` from the rows the chart currently shows (domains from `d3.extent` / `d3.max`, recomputed on every selection change), then render `<rect>`, `<circle>`, `<path d={line(rows)}>` with `.map`. Hover, selected and faded are props and state (opacity from the selection), so linking is a re-render.
- **Axes, brush and zoom get their own `<g ref>`.** In a `useEffect` keyed on the scale, call `d3.select(ref.current).call(d3.axisBottom(x))` or attach `d3.brushX()`; the cleanup detaches the listeners. D3 writes only inside that `<g>`.
- **Size from the panel.** A `useSize(ref)` hook over `ResizeObserver` gives the card's width; charts take `width` and `height` as props and never read the window.
- **Tooltips** are one absolutely positioned element per chart, driven by hover state, formatted with the same `d3.format` as the axis.
- **Porting a prototype's `draw(el, data)`:** scales → `useMemo`; each `.selectAll(...).data(...).join('rect')` → a JSX `.map`; axes → the ref'd `<g>`. A chart that is mostly a layout simulation (force-directed, animated treemap) may keep its whole `draw` behind one container ref in a `useEffect`: the whole chart then, never half of it.

## 3. Project layout

```
<dir>/                 # prototypes/link/ (round 3) or app/<name>/ (viz-integrate)
  src/
    data.ts            # the data seam: the only place rows come from
    metrics.ts         # every derived attribute, defined once
    colors.ts          # docs/colors.md as constants; charts, chips and legends read it
    selection.ts       # useSelection(): the one shared selection, kept in the URL
    charts/            # one component per chosen design
    views/             # one component per screen: KPIs + charts, wired to useSelection
    components/ui/     # shadcn
  data/                # the real data file(s)
  dist/index.html      # the single-file build
```

- **One selection, in the URL.** `useSelection()` reads and writes the search params (period, granularity, category, the selected item). Chips render from it, Reset clears it, drill-across is a link that carries it, and any state is shareable as a link. This is [views-and-linking §5](views-and-linking.md#5-drill-down-and-linking)'s "one state" in code.
- **The data seam.** `data.ts` exports `loadRows(): Promise<Row[]>`. For now it resolves the file bundled at build time (`import raw from '../data/x.csv?raw'`, then `d3.csvParse(raw, d3.autoType)`), so the build needs no server. The build team later swaps its body for a `fetch` without touching a chart ([shipping-patterns §2](shipping-patterns.md#2-the-data-seam)). Views read it through one hook, so loading and error states exist from the start.
- **Metrics once.** Charts and KPIs import derived attributes from `metrics.ts` and define none inline ([shipping-patterns §3](shipping-patterns.md#3-metrics-as-code)).
- **Look.** shadcn's neutral theme is the light neutral page and cards that [views-and-linking §6](views-and-linking.md#6-craft) asks for; strong colour comes only from `colors.ts`. Text is 12px at the smallest: Tailwind `text-xs` and up, and SVG `fontSize` ≥ 12.

## 4. Build and check

`npm run build` (the `react-ts` template type-checks first) must finish clean. Then open `dist/index.html` from disk in a headless browser and screenshot each view in its default state, zoomed into one period and with one category filter, and run the faults pass of [views-and-linking §7](views-and-linking.md#7-faults-to-catch). Done when the build is clean, the page opens from disk, and every view passes that pass.
