# App stack

How to build anything that puts **several charts together**: the app (`viz-integrate`), always a finished dashboard with tabs and a grid of panels per tab. Every `viz-prototype` round, the linked one included, stays a plain D3 HTML page. Once charts share a screen, the layout, the shared selection and the chrome around them decide whether it feels like a tool, and that is a framework's job.

An existing app's framework and design system take precedence over this stack: build in theirs (in a React app, still lay the dashboard out on React Grid Layout), keeping the division of labour in §2 (the other frameworks are in [shipping-patterns.md §4](shipping-patterns.md#4-framework-handoff)). Everything below is the greenfield default.

## 1. The stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **React + TypeScript on Vite** (`npm create vite@latest <dir> -- --template react-ts`; needs Node and, for the installs, the network: when `preflight.py` reports neither, say so and hand the spec over without the build) | JSX renders SVG natively, so marks are ordinary components; Vite builds with no config; React is the stack a build team most likely already runs |
| Charts | **D3 v7 from npm** (`npm i d3@7 @types/d3`) | the math (scales, shapes, `d3-array` roll-ups, `d3-time`, `d3-format`) and the behaviours that need the DOM (axis, brush, zoom) |
| Layout | **React Grid Layout** (`npm i react-grid-layout` and its two CSS files; follow its current README, since the API changed between major versions) | every tab is one responsive grid, so panels sit on a 12-column grid with breakpoints, and an editable layout (drag by the header, resize, reset) is a prop, not a rewrite |
| Chrome | **Tailwind + shadcn/ui** | the parts that make it an application: `Tabs` for the views, `Card` for panels, `ToggleGroup` for granularity, `Select` and `Badge` for filters and selection chips, `Sheet` for the details side panel, `Skeleton`, `Table`, `Tooltip` on KPI labels. The components are copied into `src/components/ui/`, so the team owns them. Install by shadcn's current Vite guide (ui.shadcn.com/docs/installation/vite), since its steps change between releases. `shadcn init` asks questions, so an unattended run uses `npx shadcn@latest init -d` (defaults) or, when that fails or there is no network, **skips shadcn**: plain Tailwind plus a hand-written `Card`, `Tabs`, `Segmented`, `Kpi` and `Skeleton` in `src/components/ui/`, recorded as an **assumed** decision |
| Tabs | **The active tab lives in the URL** with the selection (`useSelection()`, §3), with no router | the URL opens from disk, and a drill-across is a link that sets the tab and the selection |
| Build | **vite-plugin-singlefile** | `npm run build` emits one `dist/index.html` with JS, CSS and data inlined, so it opens from disk like the prototypes, with no server |

Svelte fits D3 just as well; choose it only when the team already writes Svelte. Pick no other charting library (Recharts, visx, Nivo) here: the encodings were designed in D3, and porting them keeps what was validated.

## 2. D3 inside React

**D3 computes, React renders.** Each DOM node has exactly one owner.

- **Marks are JSX.** Compute scales in `useMemo` from the rows the chart currently shows (domains from `d3.extent` / `d3.max`, recomputed on every selection change), then render `<rect>`, `<circle>`, `<path d={line(rows)}>` with `.map`. Hover, selected and faded are props and state (opacity from the selection), so linking is a re-render.
- **Axes, brush and zoom get their own `<g ref>`.** In a `useEffect` keyed on the scale, call `d3.select(ref.current).call(d3.axisBottom(x))` or attach `d3.brushX()`; the cleanup detaches the listeners. D3 writes only inside that `<g>`.
- **Size from the panel.** The grid item decides a chart's size, and the chart fills it. A `useSize(ref)` hook over `ResizeObserver` gives the panel body's width and height (the panel minus its header). Charts take `width` and `height` as props and never read the window, so a resized or re-flowed panel just redraws.
- **Tooltips** are one absolutely positioned element per chart, driven by hover state, formatted with the same `d3.format` as the axis. One line each ([interaction-craft.md](../../viz-encoding/references/interaction-craft.md#tooltips)); a breakdown is a click, not a longer tooltip.
- **Porting a prototype's `draw(el, data)`:** scales → `useMemo`; each `.selectAll(...).data(...).join('rect')` → a JSX `.map`; axes → the ref'd `<g>`. A chart that is mostly a layout simulation (force-directed, animated treemap) may keep its whole `draw` behind one container ref in a `useEffect`: the whole chart then, never half of it.

## 3. Project layout

```
<dir>/                 # app/<name>/ (viz-integrate)
  src/
    data.ts            # the data seam: the only place rows come from
    metrics.ts         # every derived attribute, defined once
    colors.ts          # docs/visualization/colors.md as constants; charts, chips and legends read it
    selection.ts       # useSelection(): the active tab and the one shared selection, kept in the URL
    layouts.ts         # per tab: its grid layout at each breakpoint, and fixed or editable
    charts/            # one component per chosen design
    views/             # one component per tab: KPI and chart panels on its grid, wired to useSelection
    components/ui/     # shadcn
  data/                # the real data file(s)
  dist/index.html      # the single-file build
```

- **One selection, in the URL.** `useSelection()` reads and writes the search params (tab, period, granularity, category, the selected item). Chips render from it, Reset clears it, drill-across is a link that sets the tab and carries the selection, and any state is shareable as a link. This is [views-and-linking §5](views-and-linking.md#5-drill-down-and-linking)'s "one state" in code.
- **The grid.** `layouts.ts` is the one source of each tab's layout, written from [views-and-linking §3](views-and-linking.md#3-layout). Each tab renders one responsive grid with breakpoints `lg` (≥ 1200 px, 12 columns), `md` (≥ 768 px, 8 columns) and `sm` (1 column, panels stacked in reading order). Lay out the designed breakpoint by hand and derive the others from it. Every item gets its `i` (the panel id) and `x, y, w, h`. Give each item a `minW` and `minH` at which its chart still passes the faults pass: axes readable, no clipped marks.
- **Panels.** Each grid item is a `Card` with a small header (the panel title and its unit) above a body that the chart fills. On an **editable** tab, the header is the only drag handle (`draggableHandle`), so a brush or click inside a chart never moves the panel. The edited layout is saved per tab to `localStorage`, and the header gets a **Reset layout** button that restores `layouts.ts`. The layout is the persona's own arrangement, so it stays out of the shareable URL. On a **fixed** tab, dragging and resizing are off, and the grid still lays the panels out and re-flows them at each breakpoint.
- **The data seam.** `data.ts` exports `loadRows(): Promise<Row[]>`. For now it resolves the file bundled at build time (`import raw from '../data/x.csv?raw'`, then `d3.csvParse(raw, d3.autoType)`), so the build needs no server. The build team later swaps its body for a `fetch` without touching a chart ([shipping-patterns §2](shipping-patterns.md#2-the-data-seam)). Views read it through one hook, so loading and error states exist from the start.
- **One set of UI parts.** KPIs, controls, legend, chip and axes are built once as components, the prototypes' page kit in React, and behave as in [interaction-craft.md](../../viz-encoding/references/interaction-craft.md#what-pages-share-and-what-is-their-own). A control that changes the whole app sits in the header; one that changes a single panel sits in that panel.
- **Metrics once.** Charts and KPIs import derived attributes from `metrics.ts` and define none inline ([shipping-patterns §3](shipping-patterns.md#3-metrics-as-code)).
- **Look.** shadcn's neutral theme is the light neutral page and cards that [views-and-linking §6](views-and-linking.md#6-craft) asks for; strong colour comes only from `colors.ts`. Text is 12px at the smallest: Tailwind `text-xs` and up, and SVG `fontSize` ≥ 12.

## 4. Build and check

`npm run build` (the `react-ts` template type-checks first) must finish clean. Then open `dist/index.html` from disk in a headless browser (`python <viz-prototype skill folder>/scripts/shot.py file://…/dist/index.html out.png`) and screenshot each tab in its default state at the designed breakpoint and at `md`, with one selection made (a period or a category, when the data has either) and one drill-across. On an editable tab, also screenshot it with one panel resized to its minimum. Then run the faults pass of [views-and-linking §7](views-and-linking.md#7-faults-to-catch). Done when the build is clean, the page opens from disk, and every tab passes that pass.
