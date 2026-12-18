import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { Kpi } from '../components/ui/Kpi'
import { Sized } from '../charts/Sized'
import { WaitColumns } from '../charts/WaitColumns'
import { useSelection } from '../hooks'
import { MONTHS, MONTH_FULL, THRESHOLDS, WAITS, pct, pts, seasonOf, waitStat, type Day } from '../metrics'

const FEW = 15   // under this many rained-out days a month's shares are a note, not a rate

export function RainDates({ days }: { days: Day[] }) {
  const { month, setMonth, search } = useSelection()
  const riding = useMemo(() => waitStat(days, (d) => d.season === 'riding'), [days])
  const off = useMemo(() => waitStat(days, (d) => d.season === 'off'), [days])
  const one = useMemo(() => (month ? waitStat(days, (d) => d.month === month) : null), [days, month])
  const def = `A rained-out day has ${THRESHOLDS.wetMm} mm of rain or more. Counted from each rained-out day to the first day under ${THRESHOLDS.wetMm} mm; 1 day means tomorrow is dry.`
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-3 gap-4">
        <Kpi label="Dry by tomorrow, Apr–Oct" value={pct(riding.share[0])} sub={`${riding.cnt[0]} of ${riding.n} rained-out days`} definition={`Share of rained-out days in April–October after which the next day has under ${THRESHOLDS.wetMm} mm. ${def}`} />
        <Kpi label="Dry by tomorrow, Nov–Mar" value={pct(off.share[0])} delta={pts(off.share[0] - riding.share[0])} sub={`vs Apr–Oct · ${off.cnt[0]} of ${off.n}`} definition={`Share of rained-out days in November–March after which the next day has under ${THRESHOLDS.wetMm} mm. ${def}`} />
        <Kpi label="Five days or more, Nov–Mar" value={pct(off.share[4])} delta={pts(off.share[4] - riding.share[4])} sub={`vs Apr–Oct · ${off.cnt[4]} of ${off.n}`} definition={`Share of rained-out days in November–March that last five days or more before a day under ${THRESHOLDS.wetMm} mm. ${def}`} />
      </div>
      <div className="grid grid-cols-3 gap-4" style={{ minHeight: 440 }}>
        <Card className="col-span-2" title="Rained-out days by days until it stops, %"
          right={<label className="flex items-center gap-2 text-xs text-[#6b7280]">Month
            <select className="rounded-lg border border-[#e6e5e1] bg-white px-2 py-1 text-xs text-[#1f2933]" value={month ?? ''} onChange={(e) => setMonth(e.target.value ? Number(e.target.value) : null)}>
              <option value="">All</option>{MONTHS.map((n, i) => <option key={n} value={i + 1}>{n}</option>)}
            </select></label>}>
          <Sized min={380}>{(w, h) => <WaitColumns riding={riding} off={off} month={one} monthLabel={month ? MONTHS[month - 1] : ''} width={w} height={h} />}</Sized>
        </Card>
        <Card title={month ? MONTH_FULL[month - 1] : 'All rained-out days'}>
          {month && one ? (
            one.n === 0 ? <p className="text-sm text-[#6b7280]">No rained-out days in {MONTH_FULL[month - 1]}.</p> : (
              <div className="grid gap-3 text-sm">
                <div><span className="text-2xl font-semibold">{pct(one.share[0])}</span> <span className="text-[#6b7280]">dry by tomorrow · {one.cnt[0]} of {one.n}</span></div>
                <table className="w-full text-left text-sm">
                  <thead className="text-xs text-[#6b7280]"><tr><th className="py-1 font-medium">Wait</th><th className="py-1 text-right font-medium">Days</th><th className="py-1 text-right font-medium">Share</th></tr></thead>
                  <tbody>{WAITS.map((w, i) => <tr key={w} className="border-t border-[#e3e5e8]"><td className="py-1">{w}</td><td className="py-1 text-right tabular-nums">{one.cnt[i]}</td><td className="py-1 text-right tabular-nums">{pct(one.share[i])}</td></tr>)}</tbody>
                </table>
                {one.n < FEW && <p className="rounded-lg bg-[#fdf3dd] px-3 py-2 text-xs">Only {one.n} rained-out days: read these as a note, not a rate. Its season ({seasonOf(month) === 'riding' ? 'Apr–Oct' : 'Nov–Mar'}) has {seasonOf(month) === 'riding' ? riding.n : off.n}.</p>}
                <Link to={{ pathname: '/', search }} className="rounded-lg border border-[#e6e5e1] px-3 py-2 text-center text-sm font-medium">← Good days in {MONTH_FULL[month - 1]}</Link>
              </div>
            )
          ) : (
            <div className="grid gap-2 text-sm text-[#6b7280]">
              <div><span className="text-2xl font-semibold text-[#1f2933]">{riding.n + off.n}</span> rained-out days of 1,461</div>
              <p>{def}</p>
              <p>Shares are of each season's own rained-out days: {riding.n} in Apr–Oct, {off.n} in Nov–Mar.</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
