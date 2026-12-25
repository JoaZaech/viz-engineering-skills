# App stack

How to build the app: a frame with a view per design ([workspace](views-and-linking.md#3-the-workspace)). A `viz-prototype` page already splits this way, React and shadcn/ui around plain D3 charts.

**Every app built here uses shadcn/ui.** The one exception is charts placed inside an existing app with its own component library: build in its framework and design system, keeping the division of labour in §2 (other frameworks: [shipping-patterns.md §4](shipping-patterns.md#4-framework-handoff)). The rest of this stack is the greenfield default.

## 1. The stack

| Layer | Choice |
|---|---|
| Framework | **React + TypeScript on Vite** (`npm create vite@latest <dir> -- --template react-ts`). Needs Node and, for installs, the network: when `preflight.py` reports neither, say so and hand the spec over without the build |
| Charts | **D3 v7 from npm** (`npm i d3@7 @types/d3`). No other charting library (Recharts, visx, Nivo): the encodings were designed and validated in D3 |
| Layout | **CSS grid and flex**; shadcn's `Sidebar` is the menu. **React Grid Layout** (`npm i react-grid-layout`, its two CSS files; follow its current README) only for an editable layout |
| Components | **shadcn/ui** on Tailwind for every control and container: `ToggleGroup` for [closed sets](views-and-linking.md#38-data-that-grows) (modes, granularity); `Select`, `Combobox`, `Calendar`, `Slider` for open ones; `Card` for regions, `Badge` for selection chips, `Skeleton`, `Table`, `Empty`, `Tooltip` on KPI labels. Before writing a control or container yourself, look for it (shadcn skill or `npx shadcn@latest search`). Install by shadcn's current Vite guide (ui.shadcn.com/docs/installation/vite); Initialise with `npx shadcn@latest init -b radix -p nova`, the kit's own style (`-d` picks a different one). If it cannot install, say so and hand the spec over without the build |
| State | **Context and current view live in the URL** (`useSelection()`, §3), with no router, so it opens from disk |
| Build | **vite-plugin-singlefile**: `npm run build` emits one `dist/index.html` with JS, CSS and data inlined, no server |

Use Svelte (with shadcn-svelte) only when the team already writes it.

## 2. D3 inside React

Each DOM node has exactly one owner.

**A prototype's charts move unchanged.** Copy `prototypes/kit/` and the question's `src/`, and mount it in the view with `mount(rows, { into, onState })` from `src/view.ts`, once `loadRows()` resolves ([kit README](../../viz-prototype/kit/README.md#in-an-app); if `main.ts` still calls `page()` itself, move that into `view.ts` first): the kit draws the panels; the app's bars hold the controls and legend and drive them with `ui.set`. A copied kit whose `page` takes no `host` is replaced by the [current one](../../viz-prototype/kit/README.md), and each spec drops its `note`.

**A chart written new for the app: D3 computes, React renders.**

- **Marks are JSX.** Compute scales in `useMemo` from the rows currently shown (domains from `d3.extent` / `d3.max`, recomputed on every selection change). Hover, selected and faded are props and state, so linking is a re-render.
- **Axes, brush and zoom get their own `<g ref>`**, driven by D3 in a `useEffect` keyed on the scale; the cleanup detaches listeners. D3 writes only inside that `<g>`.
- **Size from the panel.** A `useSize(ref)` hook over `ResizeObserver` gives the panel body's width and height; charts take them as props and never read the window.
- **Tooltips** are one absolutely positioned element per chart, driven by hover state, formatted like the axis. What one holds follows [interaction-craft.md](../../viz-encoding/references/interaction-craft.md#tooltips): one line or a small table; anything more is a click.
- **A layout simulation** (force-directed, animated treemap) keeps its whole `draw` behind one container ref in a `useEffect`: the whole chart, never half of it.

## 3. Project layout

```
<dir>/                 # app/<name>/
  src/
    data.ts            # the data seam: the only place rows come from
    metrics/           # every derived attribute, defined once; a file per prototype, shared definitions in their own
    colors.ts          # docs/visualization/colors.md as constants; charts, chips and legends read it
    selection.ts       # useSelection(): the view, the context and each view's settings, kept in the URL
    views/             # one component per chosen design, whole
    App.tsx            # the frame: menu, title row, context control, the current view
    components/ui/     # shadcn
  data/                # the real data file(s)
  dist/index.html      # the single-file build
```

- **One context, in the URL.** `useSelection()` reads and writes the search params (view, period, item or category, each view's settings). The context control and the charts write it and every view reads it ([views-and-linking §3.3](views-and-linking.md#33-set-the-context)).
- **One translation.** Where views name a selection differently (a month, a range, a day), one function maps the context to each view's parameter on arrival.
- **Layout.** Menu and title row hold still; the view takes the rest of the window and scrolls within itself. If the user [asked for a phone layout](views-and-linking.md#35-name-things-and-lay-out), the `Sidebar` becomes a drawer there; close it on picking a page (`useSidebar().setOpenMobile(false)`), which it does not do by itself.
- **The data seam.** `data.ts` exports `loadRows(): Promise<Row[]>`, for now resolving the file bundled at build time (`import raw from '../data/x.csv?raw'`, then `d3.csvParse(raw, d3.autoType)`). Views read it through one hook, so loading and error states exist from the start ([shipping-patterns §2](shipping-patterns.md#2-the-data-seam)).
- **One set of UI parts.** KPIs, controls, legend, chip and axes are built once, the prototypes' page kit in React, and behave as in [interaction-craft.md](../../viz-encoding/references/interaction-craft.md#what-pages-share-and-what-is-their-own). A control that changes the whole app sits with the context control; one that changes a single view sits in that view.
- **Metrics once.** Charts and KPIs import derived attributes from `metrics/` and define none inline ([shipping-patterns §3](shipping-patterns.md#3-metrics-as-code)).
- **Look.** UI colours are the app's [theme](theme.md); data colours come only from `colors.ts`. Text is 11px at the smallest, HTML and SVG alike.

## 4. Build and check

`npm run build` (the `react-ts` template type-checks first) must finish clean. Model tests moved from a prototype need Vitest installed and `"exclude": ["src/**/*.test.ts"]` in `tsconfig.app.json`, or the type check fails. Then open `dist/index.html` from disk in a headless browser (`python <viz-prototype skill folder>/scripts/shot.py file://…/dist/index.html out.png`) and screenshot every view at the designed size, one selection or shared filter set (`--do "click …"`) then carried to another view, and with more than one screen, one drill-across. Run the faults pass of [views-and-linking §7](views-and-linking.md#7-faults-to-catch). Last, prove it takes [more data](views-and-linking.md#38-data-that-grows): in a scratch copy of the app, never the one that ships, grow the data file (several times the periods and items, one very long name), build, screenshot the same views and reopen a saved link. Every component around the charts keeps its size and place, every label stays true, defaults have moved to the newest rows, nothing clips or overlaps.

Done when the build is clean, the page opens from disk, and every screenshot, the grown copy's too, passes the faults pass.
