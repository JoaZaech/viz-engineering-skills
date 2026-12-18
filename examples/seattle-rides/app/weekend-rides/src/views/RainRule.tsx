import { Grid } from '@/components/Grid'
import { Kpi } from '@/components/ui/Kpi'
import { Panel, PanelMessage } from '@/components/ui/Panel'
import { Segmented } from '@/components/ui/Segmented'
import { RainLength } from '@/charts/RainLength'
import { SundayBars } from '@/charts/SundayBars'
import { pct } from '@/format'
import { THIN, filterCancelled, rainShares, sundayStats, sundayTotal, SEASONS, type WeekdayFilter } from '@/metrics'
import type { Model } from '@/data'
import type { Sel } from '@/selection'

/** Tab "Rain rule": the two branches of the rain-out rule. Q3 (how long, and is next week good) and Q5 (is Sunday good), one season selection over both. */
export function RainRuleView({ model, sel, set }: { model: Model; sel: Sel; set: (p: Partial<Sel>) => void }) {
  const { cancelled, cases } = model
  const S = filterCancelled(cancelled, sel.weekday, sel.season)
  const A = filterCancelled(cancelled, sel.weekday, null)
  const sh = rainShares(S), ash = rainShares(A)
  const stats = sundayStats(cases)
  const total = sundayTotal(cases)
  const cur = sel.season ? stats[SEASONS.indexOf(sel.season)] : total
  const who = sel.weekday === 'both' ? 'cancelled days' : `cancelled ${sel.weekday}s`
  const scopeNote = [sel.season, sel.weekday === 'both' ? null : sel.weekday + 's'].filter(Boolean).join(', ')

  return (
    <Grid tab="rain">
      <div key="k1">
        <Kpi label="Rain over by tomorrow"
          definition="Of the weekend days with 1 mm of rain or more (a cancelled ride), the share where the next day is dry: the cancelled day is the last rainy day of its wet spell."
          value={pct(sh.overShare)} base={`${sh.over} of ${sh.n} ${who}`}
          compare={sel.season ? `All seasons ${pct(ash.overShare)} (${ash.over} of ${ash.n})` : undefined}
          flag={sh.n < THIN ? 'under 10 days' : undefined} />
      </div>
      <div key="k2">
        <Kpi label="Next week a good day"
          definition="Of the cancelled days, the share where the same weekday one week later is a good riding day (under 1 mm rain, 10 °C or more, wind under 6 m/s). One cancelled day has no day a week later and is left out."
          value={pct(sh.goodShare)} base={`${sh.good} of ${sh.nv} ${who}`}
          compare={sel.season ? `All seasons ${pct(ash.goodShare)} (${ash.good} of ${ash.nv})` : undefined}
          flag={sh.nv < THIN ? 'under 10 days' : undefined} />
      </div>
      <div key="k3">
        <Kpi label="Sunday good after a rained-out Saturday"
          definition="Of the weekends whose Saturday had 1 mm of rain or more, the share where Sunday is a good riding day (under 1 mm, 10 °C or more, wind under 6 m/s)."
          value={pct(cur.share)} base={`${cur.g} of ${cur.n} rained-out Saturdays`}
          compare={sel.season ? `All seasons ${pct(total.share)} (${total.g} of ${total.n})` : undefined}
          flag={cur.n < THIN ? `only ${cur.n} cases` : undefined} />
      </div>
      <div key="rainlength">
        <Panel title="Rainy days left" unit="cancelled weekend days"
          actions={
            <>
              <Segmented aria="Colour of the columns" label="Columns" value={sel.split ? 'split' : 'plain'} options={[{ v: 'plain', label: 'Plain' }, { v: 'split', label: 'Split by next week' }]} onChange={(v) => set({ split: v === 'split' })} />
              <Segmented<WeekdayFilter> aria="Weekday" label="Weekday" value={sel.weekday} options={[{ v: 'both', label: 'Both' }, { v: 'Saturday', label: 'Saturday' }, { v: 'Sunday', label: 'Sunday' }]} onChange={(weekday) => set({ weekday })} />
            </>
          }
          readout={
            <>
              <b className="font-semibold text-[#1F2933]">{scopeNote || 'All seasons'}:</b>{' '}
              {sel.weekday === 'Saturday' ? `${S.length} cancelled days${sel.season ? ` (of ${A.length})` : ''}, the Saturdays counted in the Sunday chart`
                : sel.season || sel.weekday !== 'both' ? `${S.length} cancelled days (of ${A.length}${sel.weekday === 'both' ? '' : ' ' + sel.weekday + 's'})`
                : `all ${S.length} cancelled weekend days`}
            </>
          }>
          {(w, h) => (cancelled.length === 0 ? <PanelMessage>No rained-out weekend days in the data.</PanelMessage>
            : S.length === 0 ? <PanelMessage>No cancelled days for {scopeNote}. Clear the filter above.</PanelMessage>
            : <RainLength width={w} height={h} all={cancelled} season={sel.season} weekday={sel.weekday} split={sel.split} />)}
        </Panel>
      </div>
      <div key="sunday">
        <Panel title="Good Sundays" unit="after a rained-out Saturday"
          actions={
            <>
              <span className="text-xs text-[#5B6670]"><b className="font-semibold text-[#1F2933]">{sel.season ?? 'All seasons'}:</b> {sel.season ? `${cur.g} of ${cur.n}` : total.n} rained-out Saturdays</span>
              <Segmented aria="What each bar shows" value={sel.cells ? 'cells' : 'bars'} options={[{ v: 'bars', label: 'Bars' }, { v: 'cells', label: 'One cell per weekend' }]} onChange={(v) => set({ cells: v === 'cells' })} />
            </>
          }>
          {(w, h) => (cases.length ? <SundayBars width={w} height={h} stats={stats} total={total} season={sel.season} cells={sel.cells} onPick={(s) => set({ season: sel.season === s ? null : s })} />
            : <PanelMessage>No rained-out Saturdays in the data.</PanelMessage>)}
        </Panel>
      </div>
    </Grid>
  )
}
