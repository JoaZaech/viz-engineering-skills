// Bench spec: the app's model for Q1 against an independently written one.
import { loadRows } from "../../../app/wildlife-strikes/src/data"
import { animals, ranking } from "../../../app/wildlife-strikes/src/metrics/ranking"
import { topTarget } from "../../../app/wildlife-strikes/src/metrics/headlines"
import * as ref from "./reference"

const DFW = "DALLAS/FORT WORTH INTL ARPT"
type M = { animals: typeof animals; ranking: typeof ranking; topTarget: typeof topTarget }
// animals() fixes no order, so both sides are sorted by name
const wrap = (m: M) => ({
  animals: (r: any[]) => [...m.animals(r)].sort((a, b) => a.name.localeCompare(b.name)),
  ranking: (r: any[]) => m.ranking(r),
  topTarget: (r: any[]) => [m.topTarget(r, ""), m.topTarget(r, DFW)],
})

export const rows = await loadRows()
export const model = wrap({ animals, ranking, topTarget })
export const reference = wrap(ref as unknown as M)
