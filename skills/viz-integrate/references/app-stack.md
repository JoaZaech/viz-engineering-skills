# App stack

How to build anything that puts **several charts together**: the app (`viz-integrate`), one [workspace](views-and-linking.md#3-the-workspace): a frame with a view per design. A `viz-prototype` page already splits this way: its page kit is React and shadcn/ui around plain D3 charts. Once charts share a screen, the shared context and the layout decide whether it feels like a tool, and that is the frame's job.

**Every app built here uses shadcn/ui.** The one exception is charts placed inside an existing app that has its own component library: build in its framework and design system, keeping the division of labour in §2 (other frameworks: [shipping-patterns.md §4](shipping-patterns.md#4-framework-handoff)). The rest of this stack is the greenfield default.

## 1. The stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **React + TypeScript on Vite** (`npm create vite@latest <dir> -- --template react-ts`; needs Node and, for the installs, the network: when `preflight.py` reports neither, say so and hand the spec over without the build) | JSX renders SVG natively, so marks are ordinary components; Vite builds with no config; React is the stack a build team most likely already runs |
| Charts | **D3 v7 from npm** (`npm i d3@7 @types/d3`) | the math (scales, shapes, `d3-array` roll-ups, `d3-time`, `d3-format`) and the behaviours that need the DOM (axis, brush, zoom) |
| Layout | **CSS grid and flex**; **React Grid Layout** (`npm i react-grid-layout` and its two CSS files; follow its current README) only for an editable layout | shadcn's `Sidebar` is the menu; the title row and the view are CSS |
| Components | **shadcn/ui** on Tailwind, for every control and container | `Sidebar` for the menu, `ToggleGroup` for [closed sets](views-and-linking.md#38-data-that-grows) such as modes and granularity, `Select`, `Combobox`, `Calendar` and `Slider` for open ones such as the context, `Card` for regions, `Badge` for selection chips, `Skeleton`, `Table`, `Empty`, `Tooltip` on KPI labels. Before writing any control or container yourself, look for it with the shadcn skill or `npx shadcn@latest search`. The components are copied into `src/components/ui/`, so the team owns them. Install by shadcn's current Vite guide (ui.shadcn.com/docs/installation/vite), since its steps change between releases; `shadcn init` asks questions, so an unattended run uses `npx shadcn@latest init -d`. When it cannot install, say so and hand the spec over without the build |
| State | **The context lives in the URL** with the current view (`useSelection()`, §3), with no router | the URL opens from disk, and a way across is just a set of parameters |
| Build | **vite-plugin-singlefile** | `npm run build` emits one `dist/index.html` with JS, CSS and data inlined, so it opens from disk like the prototypes, with no server |

Svelte fits D3 just as well; choose it only when the team already writes Svelte, with shadcn-svelte. Pick no other charting library (Recharts, visx, Nivo) here: the encodings were designed in D3, and porting them keeps what was validated.

## 2. D3 inside React

Each DOM node has exactly one owner.

**A prototype's charts move unchanged.** Copy `prototypes/kit/` and the question's `src/`, and mount its `PageSpec` in the view with `page(spec, { into, onState })` ([kit README](../../viz-prototype/kit/README.md#in-an-app)): the kit draws the panels, the app's bars hold the controls and legend and drive them with `ui.set`. A copied kit whose `page` takes no `host` is replaced by the [current one](../../viz-prototype/kit/README.md), and each spec drops its `note`.

**A chart written new for the app: D3 computes, React renders.**

- **Marks are JSX.** Compute scales in `useMemo` from the rows the chart currently shows (domains from `d3.extent` / `d3.max`, recomputed on every selection change), then render `<rect>`, `<circle>`, `<path d={line(rows)}>` with `.map`. Hover, selected and faded are props and state (opacity from the selection), so linking is a re-render.
- **Axes, brush and zoom get their own `<g ref>`.** In a `useEffect` keyed on the scale, call `d3.select(ref.current).call(d3.axisBottom(x))` or attach `d3.brushX()`; the cleanup detaches the listeners. D3 writes only inside that `<g>`.
- **Size from the panel.** The grid item decides a chart's size, and the chart fills it. A `useSize(ref)` hook over `ResizeObserver` gives the panel body's width and height (the panel minus its header). Charts take `width` and `height` as props and never read the window, so a resized or re-flowed panel just redraws.
- **Tooltips** are one absolutely positioned element per chart, driven by hover state, formatted with the same `d3.format` as the axis. One line each ([interaction-craft.md](../../viz-encoding/references/interaction-craft.md#tooltips)); a breakdown is a click, not a longer tooltip.
- **A chart that is mostly a layout simulation** (force-directed, animated treemap) keeps its whole `draw` behind one container ref in a `useEffect`: the whole chart then, never half of it.

## 3. Project layout

```
<dir>/                 # app/<name>/ (viz-integrate)
  src/
    data.ts            # the data seam: the only place rows come from
    metrics/           # every derived attribute, defined once; a file per prototype
    colors.ts          # docs/visualization/colors.md as constants; charts, chips and legends read it
    selection.ts       # useSelection(): the view, the context and each view's settings, kept in the URL
    views/             # one component per chosen design, whole; plus the board of pinned charts
    App.tsx            # the frame: menu, title row, context control, the current view
    components/ui/     # shadcn
  data/                # the real data file(s)
  dist/index.html      # the single-file build
```

- **One context, in the URL.** `useSelection()` reads and writes the search params (view, period, item or category, each view's settings). The context control and the charts write it and every view reads it, so a new view is linked by construction, and any screen is shareable as a link ([views-and-linking §3.3](views-and-linking.md#33-set-the-context)).
- **One translation.** Where views name a selection differently (a month, a range, a day), one function maps the context to each view's parameter on arrival, rather than each view knowing the others.
- **Layout.** The menu and title row hold still; the view takes the rest of the window and scrolls within itself when it has more below. When the user has [asked for a phone layout](views-and-linking.md#35-name-things-and-lay-out), the `Sidebar` becomes a drawer there; close it when a page is picked (`useSidebar().setOpenMobile(false)`), which it does not do by itself.
- **The [board](views-and-linking.md#37-the-board).** A view draws itself on the board too: one context tells it which panel to draw alone, another hands `useSelection()` the pinned settings in place of the URL's. A write to a shared attribute on the board goes to one board state, which linked tiles read over their pinned value; other writes are dropped unless they move to a view. A chart that only highlights a pick on its view takes it as its domain on the board. A kit chart does the same with `page(spec, { into, only })`, and takes its pin button through `action`. A pin is `{view, panel, params, x, y, w, h, free}`, kept in `localStorage` and checked as it is read. The board is a React Grid Layout with the panel header as the only drag handle, so a brush inside a chart never moves it.
- **The data seam.** `data.ts` exports `loadRows(): Promise<Row[]>`. For now it resolves the file bundled at build time (`import raw from '../data/x.csv?raw'`, then `d3.csvParse(raw, d3.autoType)`), so the build needs no server. The build team later swaps its body for a `fetch` without touching a chart ([shipping-patterns §2](shipping-patterns.md#2-the-data-seam)). Views read it through one hook, so loading and error states exist from the start.
- **One set of UI parts.** KPIs, controls, legend, chip and axes are built once as components, the prototypes' page kit in React, and behave as in [interaction-craft.md](../../viz-encoding/references/interaction-craft.md#what-pages-share-and-what-is-their-own). A control that changes the whole app sits with the context control; one that changes a single view sits in that view.
- **Metrics once.** Charts and KPIs import derived attributes from `metrics/` and define none inline ([shipping-patterns §3](shipping-patterns.md#3-metrics-as-code)).
- **Look.** UI colours are the app's [theme](theme.md), chosen for its charts; data colours come only from `colors.ts`. Text is 12px at the smallest: Tailwind `text-xs` and up, and SVG `fontSize` ≥ 12.

## 4. Build and check

`npm run build` (the `react-ts` template type-checks first) must finish clean. Then open `dist/index.html` from disk in a headless browser (`python <viz-prototype skill folder>/scripts/shot.py file://…/dist/index.html out.png`) and screenshot every view at the designed size, one selection made on a chart (`--do "click …"`) then carried to another view, the board with two pins (`--session` keeps them between shots), and with more than one screen, one drill-across. Then run the faults pass of [views-and-linking §7](views-and-linking.md#7-faults-to-catch). Last, prove it takes [more data](views-and-linking.md#38-data-that-grows): in a scratch copy of the app, never the one that ships, grow the data file (several times the periods and items, one very long name), build, and screenshot the same views, then reopen a saved link and the pinned board. Every component around the charts keeps its size and place, every label stays true, defaults have moved to the newest rows, nothing clips or overlaps.

Done when the build is clean, the page opens from disk, every screenshot passes the faults pass, and the grown copy does too.
