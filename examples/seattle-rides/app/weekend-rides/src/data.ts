// The data seam: the only place rows come from. The build team swaps the body of loadRows() for a fetch
// (a scheduled file, an API or a query) without touching a chart: rows keep this shape.
import { autoType, csvParse } from 'd3'
import raw from '../data/data.csv?raw'

export type Row = { date: Date; precipitation: number; temp_max: number; temp_min: number; wind: number; weather: string }

export async function loadRows(): Promise<Row[]> {
  return csvParse(raw, autoType) as unknown as Row[]
}

export const SOURCE = 'NOAA daily weather, Seattle'
