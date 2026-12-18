import { Button } from '@/components/ui/button'
import { Grid } from '@/components/Grid'
import { Kpi } from '@/components/ui/Kpi'
import { Panel, PanelMessage } from '@/components/ui/Panel'
import { Segmented } from '@/components/ui/Segmented'
import { MonthColumns } from '@/charts/MonthColumns'
import { pct } from '@/format'
import { DEFAULT_BREAKS, SEASONS, groupOf, seasonTally, type MonthStat, type Tally } from '@/metrics'
import type { Model } from '@/data'
import type { Sel } from '@/selection'

const names = (ms: MonthStat[]) => (ms.length ? ms.map((m) => m.m).join(', ') : 'none')

/** Tab "Months": which months to put rides in. KPIs first (the answer), then the month columns (the shape). */
export function MonthsView({ model, sel, set }: { model: Model; sel: Sel; set: (p: Partial<Sel>) => void }) {
  const { days, months } = model
  const t = seasonTally(days, sel.season)
  const all = seasonTally(days, null)
  const scope = sel.season ? months.filter((m) => m.season === sel.season) : months
  const full = scope.filter((m) => groupOf(m.share, sel.br) === 'full')
  const thin = scope.filter((m) => groupOf(m.share, sel.br) === 'thin')
  const tallies = Object.fromEntries(SEASONS.map((s) => [s, seasonTally(days, s)])) as Record<(typeof SEASONS)[number], Tally>
  const moved = sel.br[0] !== DEFAULT_BREAKS[0] || sel.br[1] !== DEFAULT_BREAKS[1]
  const where = sel.season ?? 'all seasons'

  return (
    <Grid tab="months">
      <div key="k1">
        <Kpi label="Good weekend days"
          definition="Share of Saturdays and Sundays with under 1 mm of rain, a high of at least 10 °C and wind under 6 m/s, 2012–2015 pooled. Months are compared on this share because a month holds 8–10 weekend days per year."
          value={pct(t.share)} base={`${t.g} of ${t.n} weekend days · ${where}`}
          compare={sel.season ? `All seasons ${pct(all.share)} (${all.g} of ${all.n})` : undefined} />
      </div>
      <div key="k2">
        <Kpi label="Full-schedule months"
          definition={`Months where ${sel.br[0]}% or more of weekend days are good: enough to schedule rides in every weekend. The line starts at 70% and can be moved on the chart.`}
          value={`${full.length} of ${scope.length}`} base={names(full)} compare={`${sel.br[0]}% or more`} />
      </div>
      <div key="k3">
        <Kpi label="Thin-out months"
          definition={`Months where under ${sel.br[1]}% of weekend days are good: drop them or thin them out. The line starts at 40% and can be moved on the chart.`}
          value={`${thin.length} of ${scope.length}`} base={names(thin)} compare={`under ${sel.br[1]}%`} />
      </div>
      <div key="months">
        <Panel title="Good weekend days by month" unit="share of weekend days"
          actions={
            <>
              {sel.season && <Button variant="link" size="sm" className="h-auto p-0 text-xs" onClick={() => set({ tab: 'rain' })}>Rain rule for {sel.season} →</Button>}
              <Segmented aria="Order of the months" label="Order" value={sel.sort} options={[{ v: 'calendar', label: 'Calendar order' }, { v: 'rank', label: 'Best to worst' }]} onChange={(sort) => set({ sort })} />
              <Button variant="outline" size="sm" className="h-7 text-xs" disabled={!moved} onClick={() => set({ br: [...DEFAULT_BREAKS] })}>Reset lines</Button>
            </>
          }>
          {(w, h) => (months.length ? (
            <MonthColumns width={w} height={h} stats={months} seasonTallies={tallies} season={sel.season} sort={sel.sort} br={sel.br}
              onPick={(s) => set({ season: sel.season === s ? null : s })} onBreaks={(br) => set({ br })} />
          ) : <PanelMessage>No days in the data.</PanelMessage>)}
        </Panel>
      </div>
    </Grid>
  )
}
