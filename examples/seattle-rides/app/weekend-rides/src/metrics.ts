// Every derived attribute of docs/data-abstraction.md, defined once. Charts and KPIs import from here and define nothing inline.
// Definitions (domain doc O5-O9): good day = precipitation < 1 mm AND temp_max >= 10 AND wind < 6; rained out = precipitation >= 1 mm;
// weekend day = Saturday or Sunday; a day belongs to the season of its own month; a weekend belongs to its Saturday's month.

export type Row = { date: string; precipitation: number; temp_max: number; wind: number }

export const SEASONS = ['Dec–Feb', 'Mar–May', 'Jun–Aug', 'Sep–Nov'] as const
export type Season = (typeof SEASONS)[number]
/** The cycle starts in December so each season is three neighbouring months (shared-encoding.md). */
export const MONTHS = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'] as const
export const YEARS = [2012, 2013, 2014, 2015] as const

export const GOOD = { precip: 1, tempMin: 10, windMax: 6 } as const
export const RAINED_OUT_MM = 1
export const THIN = 10 // fewer than this many items behind an aggregate: thin-evidence flag
export const CAP = 7 // histogram bins 1..6 and "7+"

export const monthIndex = (date: string) => (+date.slice(5, 7)) % 12 // Dec 12 -> 0, Jan 1 -> 1 ... Nov 11 -> 11
export const seasonOfDate = (date: string): Season => SEASONS[Math.floor(monthIndex(date) / 3)]
export const seasonOfMonth = (month: number): Season => SEASONS[Math.floor(month / 3)]
export const isGoodDay = (r: Row) => r.precipitation < GOOD.precip && r.temp_max >= GOOD.tempMin && r.wind < GOOD.windMax
export const isRainedOut = (r: Row) => r.precipitation >= RAINED_OUT_MM

export type Day = {
  i: number
  date: string
  year: number
  month: number // 0 = Dec ... 11 = Nov
  season: Season
  weekday: number // 0 = Sunday ... 6 = Saturday
  weekend: boolean
  good: boolean
  rained: boolean
  cold: boolean
  windy: boolean
}

export function buildDays(rows: Row[]): Day[] {
  return rows.map((r, i) => {
    const weekday = new Date(r.date + 'T00:00:00Z').getUTCDay()
    return {
      i, date: r.date, year: +r.date.slice(0, 4), month: monthIndex(r.date), season: seasonOfDate(r.date), weekday,
      weekend: weekday === 0 || weekday === 6, good: isGoodDay(r), rained: isRainedOut(r),
      cold: r.temp_max < GOOD.tempMin, windy: r.wind >= GOOD.windMax,
    }
  })
}

/* ---------- Q1: good share of weekend days, per month pooled over the years, and per month x year ---------- */
export type Tally = { g: number; n: number; share: number }
const tally = (ds: Day[]): Tally => {
  const g = ds.filter((d) => d.good).length
  return { g, n: ds.length, share: ds.length ? g / ds.length : 0 }
}
export type MonthStat = Tally & { m: (typeof MONTHS)[number]; i: number; season: Season; yrs: (Tally & { y: number })[] }

export function monthStats(days: Day[]): MonthStat[] {
  const we = days.filter((d) => d.weekend)
  return MONTHS.map((m, i) => {
    const mm = we.filter((d) => d.month === i)
    return { m, i, season: seasonOfMonth(i), ...tally(mm), yrs: YEARS.map((y) => ({ y, ...tally(mm.filter((d) => d.year === y)) })) }
  })
}
export const seasonTally = (days: Day[], s: Season | null): Tally => tally(days.filter((d) => d.weekend && (!s || d.season === s)))

export const GROUPS = [
  { k: 'full', name: 'Full schedule' },
  { k: 'maybe', name: 'Maybe' },
  { k: 'thin', name: 'Thin out' },
] as const
export type GroupKey = (typeof GROUPS)[number]['k']
export const DEFAULT_BREAKS: [number, number] = [70, 40] // whole percents; the planner can move them (idioms D8)
/** A month's group is decided on its whole percent as printed (idioms P31). */
export const pctWhole = (share: number) => Math.round(share * 100)
export const groupOf = (share: number, br: [number, number]): GroupKey =>
  pctWhole(share) >= br[0] ? 'full' : pctWhole(share) >= br[1] ? 'maybe' : 'thin'

/* ---------- Q3: cancelled weekend days (rained out, Saturday or Sunday) and the days of rain still to come ---------- */
export type Cancelled = {
  date: string
  weekday: 'Saturday' | 'Sunday'
  season: Season
  left: number // wet_days_left: days from this day to the end of its wet spell, counting this day (1 = over by tomorrow)
  spell: number // spell_length: the whole run's length
  nextWeekGood: boolean | null // is_good_day at date + 7; null when there is no day a week later (2015-12-27)
}

export function cancelledDays(days: Day[]): Cancelled[] {
  const left = new Array<number>(days.length).fill(0)
  for (let i = days.length - 1; i >= 0; i--) if (days[i].rained) left[i] = i + 1 < days.length && days[i + 1].rained ? left[i + 1] + 1 : 1
  const spell = new Array<number>(days.length).fill(0)
  for (let i = 0; i < days.length; i++) {
    if (!days[i].rained) continue
    if (i > 0 && days[i - 1].rained) spell[i] = spell[i - 1]
    else spell[i] = left[i]
  }
  return days
    .filter((d) => d.rained && d.weekend)
    .map((d) => ({
      date: d.date, weekday: d.weekday === 6 ? 'Saturday' : 'Sunday', season: d.season,
      left: left[d.i], spell: spell[d.i], nextWeekGood: d.i + 7 < days.length ? days[d.i + 7].good : null,
    }))
}

export type WeekdayFilter = 'both' | 'Saturday' | 'Sunday'
export const filterCancelled = (all: Cancelled[], weekday: WeekdayFilter, season: Season | null) =>
  all.filter((c) => (weekday === 'both' || c.weekday === weekday) && (!season || c.season === season))

export type Bin = { k: number; label: string; n: number; good: number; bad: number; none: number; nv: number; share: number; cum: number; inside: [number, number][] }
export function makeBins(S: Cancelled[]): Bin[] {
  let run = 0
  return Array.from({ length: CAP }, (_, j) => {
    const k = j + 1
    const s = S.filter((c) => Math.min(c.left, CAP) === k)
    const good = s.filter((c) => c.nextWeekGood === true).length
    const bad = s.filter((c) => c.nextWeekGood === false).length
    const inside: [number, number][] = []
    if (k === CAP) for (const c of s) { const e = inside.find((x) => x[0] === c.left); if (e) e[1]++; else inside.push([c.left, 1]) }
    inside.sort((a, b) => a[0] - b[0])
    run += s.length
    return { k, label: k < CAP ? String(k) : CAP + '+', n: s.length, good, bad, none: s.length - good - bad, nv: good + bad, share: S.length ? s.length / S.length : 0, cum: S.length ? run / S.length : 0, inside }
  })
}
export type RainShares = { n: number; over: number; overShare: number; nv: number; good: number; goodShare: number }
export function rainShares(S: Cancelled[]): RainShares {
  const nv = S.filter((c) => c.nextWeekGood !== null)
  const over = S.filter((c) => c.left === 1).length
  const good = nv.filter((c) => c.nextWeekGood).length
  return { n: S.length, over, overShare: S.length ? over / S.length : 0, nv: nv.length, good, goodShare: nv.length ? good / nv.length : 0 }
}
export const maxLeft = (all: Cancelled[]) => Math.max(...all.map((c) => c.left))

/* ---------- Q5: the weekends whose Saturday was rained out, and whether the Sunday was good ---------- */
export type SaturdayCase = { season: Season; date: string; good: boolean; why: ('rained out' | 'cold (under 10 °C)' | 'windy')[] }
export function saturdayCases(days: Day[]): SaturdayCase[] {
  const out: SaturdayCase[] = []
  for (const d of days) {
    if (d.weekday !== 6 || d.i + 1 >= days.length || !d.rained) continue
    const sun = days[d.i + 1]
    const why: SaturdayCase['why'] = []
    if (sun.rained) why.push('rained out')
    if (sun.cold) why.push('cold (under 10 °C)')
    if (sun.windy) why.push('windy')
    out.push({ season: d.season, date: d.date, good: sun.good, why })
  }
  return out
}
export type SundayStat = Tally & { season: Season; i: number; thin: boolean; cells: SaturdayCase[] }
export function sundayStats(cases: SaturdayCase[]): SundayStat[] {
  return SEASONS.map((season, i) => {
    const c = cases.filter((x) => x.season === season)
    const g = c.filter((x) => x.good).length
    const cells = [...c].sort((a, b) => Number(b.good) - Number(a.good) || a.date.localeCompare(b.date)) // good Sundays first (bottom)
    return { season, i, g, n: c.length, share: c.length ? g / c.length : 0, thin: c.length < THIN, cells }
  })
}
export const sundayTotal = (cases: SaturdayCase[]): Tally => {
  const g = cases.filter((c) => c.good).length
  return { g, n: cases.length, share: cases.length ? g / cases.length : 0 }
}
