import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { Kpi } from '../components/ui/Kpi'
import { Segmented } from '../components/ui/Segmented'
import { Sized } from '../charts/Sized'
import { MonthColumns, type Order } from '../charts/MonthColumns'
import { useSelection } from '../hooks'
import { MONTHS, MONTH_FULL, THRESHOLDS, pct, pts, type MonthStat } from '../metrics'

const YEARS = [2012, 2013, 2014, 2015]

export function Months({ months }: { months: MonthStat[] }) {
  const { month, setMonth, search } = useSelection()
  const [order, setOrder] = useState<Order>('calendar')
  const totalGood = months.reduce((s, d) => s + d.good, 0), totalN = months.reduce((s, d) => s + d.n, 0), avg = totalGood / totalN
  const best = months.reduce((a, b) => (b.share > a.share ? b : a)), worst = months.reduce((a, b) => (b.share < a.share ? b : a))
  const strong = months.filter((d) => d.share >= THRESHOLDS.goodMonthShare)
  const strongNames = strong.length ? `${MONTHS[strong[0].month - 1]}–${MONTHS[strong[strong.length - 1].month - 1]}` : 'none'
  const sel = month ? months[month - 1] : null
  const rule = `A good day has under ${THRESHOLDS.wetMm} mm of rain, a high of at least ${THRESHOLDS.coldC} °C and wind of at most ${THRESHOLDS.windMs} m/s.`
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-3 gap-4">
        <Kpi label="Best month" value={`${MONTH_FULL[best.month - 1]} ${pct(best.share)}`} delta={pts(best.share - avg)} sub={`vs ${pct(avg)} of days over the year`} definition={`Share of the month's days that are good, pooled over 2012–2015. ${rule}`} />
        <Kpi label={`Months at ${pct(THRESHOLDS.goodMonthShare)} or more`} value={`${strong.length} of 12`} sub={strongNames} definition={`Months whose share of good days is at least ${pct(THRESHOLDS.goodMonthShare)}. The cut-off is an assumption, not a club rule. ${rule}`} />
        <Kpi label="Weakest month" value={`${MONTH_FULL[worst.month - 1]} ${pct(worst.share)}`} delta={pts(worst.share - avg)} sub={`vs ${pct(avg)} of days over the year`} definition={`Share of the month's days that are good, pooled over 2012–2015. ${rule}`} />
      </div>
      <div className="grid grid-cols-3 gap-4" style={{ minHeight: 440 }}>
        <Card className="col-span-2" title="Good days by month, %" right={<Segmented label="Order" value={order} onChange={setOrder} options={[{ value: 'calendar', label: 'Calendar' }, { value: 'ranked', label: 'Ranked' }]} />}>
          <Sized min={380}>{(w, h) => <MonthColumns months={months} order={order} selected={month} onPick={(m) => setMonth(month === m ? null : m)} width={w} height={h} />}</Sized>
        </Card>
        <Card title={sel ? MONTH_FULL[sel.month - 1] : 'All months'}>
          {sel ? (
            <div className="grid gap-3 text-sm">
              <div><span className="text-2xl font-semibold">{pct(sel.share)}</span> <span className="text-[#6b7280]">good days · {sel.good} of {sel.n}</span></div>
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-[#6b7280]"><tr><th className="py-1 font-medium">Year</th><th className="py-1 text-right font-medium">Good days</th></tr></thead>
                <tbody>{YEARS.map((y) => <tr key={y} className="border-t border-[#e3e5e8]"><td className="py-1">{y}</td><td className="py-1 text-right tabular-nums">{pct(sel.byYear[y])}</td></tr>)}</tbody>
              </table>
              <Link to={{ pathname: '/rain', search }} className="rounded-lg bg-[#1c1c1a] px-3 py-2 text-center text-sm font-medium text-white">Rain dates for {MONTH_FULL[sel.month - 1]} →</Link>
            </div>
          ) : (
            <div className="grid gap-2 text-sm text-[#6b7280]">
              <div><span className="text-2xl font-semibold text-[#1f2933]">{pct(avg)}</span> good days · {totalGood.toLocaleString('en-US')} of {totalN.toLocaleString('en-US')}</div>
              <p>{rule}</p>
              <p>Pooled over four years, 2012–2015; the dots show each single year.</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
