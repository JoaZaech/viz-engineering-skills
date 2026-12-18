# Weekend rides: the app

React + TypeScript + D3, built on Vite, laid out on React Grid Layout, chrome from shadcn/ui (base-nova style) and Tailwind.
Two tabs, **Months** and **Rain rule**, one season selection over both. Everything is in [`decisions.md`](decisions.md).

```bash
open dist/index.html     # the single-file build, opens from disk with the real data inside (no server)
npm install
npm run dev              # development server
npm run build            # type-check, then emit dist/index.html (JS, CSS, fonts and data.csv inlined)
npm test                 # metrics.ts against the documented figures (231/417, 65/106, 55/137, 49/136, 16/61 ...)
npm run lint
```

| File | What it owns |
|---|---|
| `src/data.ts` | the data seam: `loadRows()` is the only place rows come from (today the bundled `data/data.csv`) |
| `src/metrics.ts` | every derived attribute, defined once (good day, rained out, wet days left, next-week-good, seasons, shares) |
| `src/colors.ts` | `docs/colors.md` as constants |
| `src/selection.ts` | the active tab and the one shared selection, in the URL hash |
| `src/layouts.ts` | each tab's grid at `lg` / `md` / `sm` (fixed) |
| `src/charts/` | one component per chosen design: `MonthColumns` (Q1), `RainLength` (Q3), `SundayBars` (Q5) |
| `src/views/` | one component per tab: KPI and chart panels on its grid |
