// The data seam: the only place rows come from. Today it resolves the file bundled at build time, so dist/index.html opens from disk.
// The build team swaps the body of loadRows() for a fetch (docs: shipping spec); no chart changes.
import { csvParse } from 'd3'
import raw from '../data/data.csv?raw'
import { buildDays, cancelledDays, monthStats, saturdayCases, type Row } from './metrics'

export async function loadRows(): Promise<Row[]> {
  return csvParse(raw, (r) => ({ date: r.date!, precipitation: +r.precipitation!, temp_max: +r.temp_max!, wind: +r.wind! }))
}

/** Everything the views read, derived once from the rows by metrics.ts. */
export function derive(rows: Row[]) {
  const days = buildDays(rows)
  return {
    days,
    months: monthStats(days),
    cancelled: cancelledDays(days),
    cases: saturdayCases(days),
    first: rows[0]?.date ?? '',
    last: rows[rows.length - 1]?.date ?? '',
  }
}
export type Model = ReturnType<typeof derive>
