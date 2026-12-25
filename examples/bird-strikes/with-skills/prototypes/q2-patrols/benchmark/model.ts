// Bench spec: the app's model for Q2 against an independently written one.
import { loadRows } from "../../../app/wildlife-strikes/src/data"
import { cells, months, phases, shareMax, span } from "../../../app/wildlife-strikes/src/metrics/strikes"
import { peaks } from "../../../app/wildlife-strikes/src/metrics/headlines"
import * as ref from "./reference"

// Dallas/Fort Worth is the busiest; Denver opened after the file starts
const AT = ["DALLAS/FORT WORTH INTL ARPT", "DENVER INTL AIRPORT"]
type M = { cells: typeof cells; months: typeof months; phases: typeof phases; shareMax: typeof shareMax; span: typeof span; peaks: typeof peaks }
const wrap = (m: M) => ({
  span: (r: any[]) => AT.map((a) => m.span(r, a)),
  months: (r: any[]) => AT.map((a) => m.months(r, a)),
  cells: (r: any[]) => AT.map((a) => m.cells(r, a)),
  phases: (r: any[]) => AT.flatMap((a) => [m.phases(r, a), m.phases(r, a, 10)]),
  shareMax: (r: any[]) => AT.map((a) => m.shareMax(r, a)),
  peaks: (r: any[]) => AT.map((a) => m.peaks(r, a)),
})

export const rows = await loadRows()
export const model = wrap({ cells, months, phases, shareMax, span, peaks })
export const reference = wrap(ref as unknown as M)
