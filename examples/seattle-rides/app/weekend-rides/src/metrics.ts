// Every derived attribute, defined once (docs/data-abstraction.md §4). Charts and KPIs import from here and define none inline.
import { group } from 'd3'
import type { Row } from './data'

export const THRESHOLDS = { wetMm: 1, coldC: 10, windMs: 6, goodMonthShare: 0.75 } as const
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const
export const MONTH_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const
export const WAITS = ['1 day', '2 days', '3 days', '4 days', '5+ days'] as const
export type Season = 'riding' | 'off'

export type Day = { date: Date; month: number; year: number; season: Season; wet: boolean; good: boolean; dud: number | null }
export type MonthStat = { month: number; name: string; n: number; good: number; share: number; byYear: Record<number, number> }
export type WaitStat = { n: number; cnt: number[]; share: number[] }

export const seasonOf = (month: number): Season => (month >= 4 && month <= 10 ? 'riding' : 'off')

/** Days with the derived flags; days_until_dry counts forward from each rained-out day to the first day under the wet threshold. */
export function deriveDays(rows: Row[]): Day[] {
  const days: Day[] = rows.map((r) => {
    const month = r.date.getUTCMonth() + 1
    const wet = r.precipitation >= THRESHOLDS.wetMm
    const good = !wet && r.temp_max >= THRESHOLDS.coldC && r.wind <= THRESHOLDS.windMs
    return { date: r.date, month, year: r.date.getUTCFullYear(), season: seasonOf(month), wet, good, dud: null }
  })
  for (let i = days.length - 1; i >= 0; i--) {
    if (!days[i].wet) continue
    const next = days[i + 1]
    // the data ends on a dry day (checked in the profile), so a wet last day would be cut off: leave it null and drop it from the shares
    days[i].dud = next === undefined ? null : !next.wet ? 1 : next.dud === null ? null : next.dud + 1
  }
  return days
}

export function monthStats(days: Day[]): MonthStat[] {
  const byMonth = group(days, (d) => d.month)
  return MONTHS.map((name, i) => {
    const ds = byMonth.get(i + 1) ?? []
    const byYear: Record<number, number> = {}
    for (const [y, yd] of group(ds, (d) => d.year)) byYear[y] = yd.filter((d) => d.good).length / yd.length
    const good = ds.filter((d) => d.good).length
    return { month: i + 1, name, n: ds.length, good, share: ds.length ? good / ds.length : 0, byYear }
  })
}

/** Share of the rained-out days (of one season, or of one month) that end after 1, 2, 3, 4, 5+ days. */
export function waitStat(days: Day[], pick: (d: Day) => boolean): WaitStat {
  const cnt = [0, 0, 0, 0, 0]
  let n = 0
  for (const d of days) if (d.wet && d.dud !== null && pick(d)) { cnt[Math.min(d.dud, 5) - 1]++; n++ }
  return { n, cnt, share: cnt.map((c) => (n ? c / n : 0)) }
}

export const pct = (v: number) => `${Math.round(v * 100)} %`
export const pts = (v: number) => `${v >= 0 ? '+' : '−'}${Math.abs(Math.round(v * 100))} pts`
