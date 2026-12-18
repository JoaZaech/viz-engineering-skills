// Each tab's grid at each breakpoint: lg (>= 1200 px, 12 columns, the designed one: a 1440 x 900 laptop), md (>= 768 px, 8 columns),
// sm (1 column, panels stacked in reading order). Both tabs are FIXED: Dana opens the same arrangement once or twice a year and
// nothing is saved in the browser. rowHeight 30 and margin 12 -> an item h rows tall is 30h + 12(h-1) px.
import type { Layout } from 'react-grid-layout'

export const GRID = { rowHeight: 30, margin: [12, 12] as [number, number] }
export const BREAKPOINTS = { lg: 1200, md: 768, sm: 0 }
export const COLS = { lg: 12, md: 8, sm: 1 }
const KPI_H = 3
const CHART_H = 15

const item = (i: string, x: number, y: number, w: number, h: number, minW: number, minH: number) => ({ i, x, y, w, h, minW, minH, static: true })

export const LAYOUTS: Record<'months' | 'rain', Record<'lg' | 'md' | 'sm', Layout>> = {
  months: {
    // KPIs first (the answer), then the month columns, which get the whole width: twelve columns and their group names need ~1000 px.
    lg: [item('k1', 0, 0, 4, KPI_H, 3, 3), item('k2', 4, 0, 4, KPI_H, 3, 3), item('k3', 8, 0, 4, KPI_H, 3, 3), item('months', 0, KPI_H, 12, CHART_H, 8, 11)],
    md: [item('k1', 0, 0, 3, KPI_H, 2, 3), item('k2', 3, 0, 3, KPI_H, 2, 3), item('k3', 6, 0, 2, KPI_H, 2, 3), item('months', 0, KPI_H, 8, CHART_H, 8, 11)],
    sm: [item('k1', 0, 0, 1, KPI_H, 1, 3), item('k2', 0, KPI_H, 1, KPI_H, 1, 3), item('k3', 0, 2 * KPI_H, 1, KPI_H, 1, 3), item('months', 0, 3 * KPI_H, 1, CHART_H, 1, 11)],
  },
  rain: {
    // Story order Q3 -> Q5, left to right: the two shares of a cancelled day, then the Sunday fallback beside it.
    lg: [item('k1', 0, 0, 4, KPI_H, 3, 3), item('k2', 4, 0, 4, KPI_H, 3, 3), item('k3', 8, 0, 4, KPI_H, 3, 3), item('rainlength', 0, KPI_H, 8, CHART_H, 6, 11), item('sunday', 8, KPI_H, 4, CHART_H, 4, 11)],
    md: [item('k1', 0, 0, 3, KPI_H, 2, 3), item('k2', 3, 0, 3, KPI_H, 2, 3), item('k3', 6, 0, 2, KPI_H, 2, 3), item('rainlength', 0, KPI_H, 8, CHART_H, 6, 11), item('sunday', 0, KPI_H + CHART_H, 8, 13, 4, 11)],
    sm: [item('k1', 0, 0, 1, KPI_H, 1, 3), item('k2', 0, KPI_H, 1, KPI_H, 1, 3), item('k3', 0, 2 * KPI_H, 1, KPI_H, 1, 3), item('rainlength', 0, 3 * KPI_H, 1, CHART_H, 1, 11), item('sunday', 0, 3 * KPI_H + CHART_H, 1, 13, 1, 11)],
  },
}
