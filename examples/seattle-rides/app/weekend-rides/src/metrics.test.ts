import { readFileSync } from 'node:fs'
import { csvParse } from 'd3'
import { describe, expect, it } from 'vitest'
import { buildDays, cancelledDays, filterCancelled, makeBins, maxLeft, monthStats, rainShares, saturdayCases, seasonTally, sundayStats, sundayTotal, type Row } from './metrics'

const rows: Row[] = csvParse(readFileSync(new URL('../data/data.csv', import.meta.url), 'utf8'), (r) => ({
  date: r.date!, precipitation: +r.precipitation!, temp_max: +r.temp_max!, wind: +r.wind!,
}))
const days = buildDays(rows)
const cancelled = cancelledDays(days)
const cases = saturdayCases(days)

// The known numbers: docs/data-abstraction.md, docs/idioms.md reference table.
describe('metrics reproduce the documented figures', () => {
  it('days', () => {
    expect(days.length).toBe(1461)
    expect(days.filter((d) => d.weekend).length).toBe(417)
    expect(days.filter((d) => d.good).length).toBe(795)
    expect(days.filter((d) => d.rained).length).toBe(506)
  })
  it('Q1 good weekend days', () => {
    expect(seasonTally(days, null)).toMatchObject({ g: 231, n: 417 })
    expect(seasonTally(days, 'Mar–May')).toMatchObject({ g: 65, n: 106 })
    expect(seasonTally(days, 'Dec–Feb')).toMatchObject({ g: 18, n: 101 })
    expect(seasonTally(days, 'Jun–Aug')).toMatchObject({ g: 93, n: 106 })
    expect(seasonTally(days, 'Sep–Nov')).toMatchObject({ g: 55, n: 104 })
    const ms = monthStats(days)
    expect(ms.map((m) => Math.round(m.share * 100))).toEqual([11, 15, 28, 47, 58, 80, 83, 94, 86, 83, 52, 25])
    expect(ms[3]).toMatchObject({ g: 18, n: 38 }) // Mar: 18 of 38, 2012 3 of 9
    expect(ms[3].yrs[0]).toMatchObject({ y: 2012, g: 3, n: 9 })
  })
  it('Q3 cancelled weekend days', () => {
    expect(cancelled.length).toBe(137)
    const all = rainShares(cancelled)
    expect(all).toMatchObject({ n: 137, over: 55, nv: 136, good: 49 })
    expect(maxLeft(cancelled)).toBe(13)
    expect(makeBins(cancelled).map((b) => b.n)).toEqual([55, 33, 13, 5, 11, 7, 13])
    expect(cancelled.filter((c) => c.nextWeekGood === null).map((c) => c.date)).toEqual(['2015-12-27'])
    const bySeason = (s: string) => rainShares(cancelled.filter((c) => c.season === s))
    expect(bySeason('Dec–Feb')).toMatchObject({ n: 51, over: 17, nv: 50, good: 7 })
    expect(bySeason('Mar–May')).toMatchObject({ n: 35, over: 12, nv: 35, good: 19 })
    expect(bySeason('Jun–Aug')).toMatchObject({ n: 12, over: 9, nv: 12, good: 10 })
    expect(bySeason('Sep–Nov')).toMatchObject({ n: 39, over: 17, nv: 39, good: 13 })
    const sat = filterCancelled(cancelled, 'Saturday', null)
    expect(sat.length).toBe(61)
    expect(rainShares(sat)).toMatchObject({ over: 22, good: 24 })
    expect(['Dec–Feb', 'Mar–May', 'Jun–Aug', 'Sep–Nov'].map((s) => filterCancelled(cancelled, 'Saturday', s as never).length)).toEqual([23, 16, 6, 16])
    expect(rainShares(filterCancelled(cancelled, 'Sunday', null)).n).toBe(76)
  })
  it('Q5 Sunday after a rained-out Saturday', () => {
    expect(sundayTotal(cases)).toMatchObject({ g: 16, n: 61 })
    expect(sundayStats(cases).map((s) => [s.g, s.n])).toEqual([[2, 23], [4, 16], [4, 6], [6, 16]])
    expect(sundayStats(cases)[2].thin).toBe(true)
    // the join: Q5's 61 cases are Q3's Saturday filter, by season
    expect(sundayStats(cases).map((s) => s.n)).toEqual(['Dec–Feb', 'Mar–May', 'Jun–Aug', 'Sep–Nov'].map((s) => filterCancelled(cancelled, 'Saturday', s as never).length))
  })
})
