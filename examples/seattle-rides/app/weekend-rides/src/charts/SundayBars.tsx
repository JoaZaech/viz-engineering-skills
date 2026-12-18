import { useId, useState } from 'react'
import { scaleBand, scaleLinear } from 'd3'
import { C, R } from '@/colors'
import { fmtDay, list, pct } from '@/format'
import { SEASONS, type Season, type SundayStat, type Tally } from '@/metrics'
import { useTip } from '@/hooks'
import { Hatch, T } from './common'

type Props = { width: number; height: number; stats: SundayStat[]; total: Tally; season: Season | null; cells: boolean; onPick: (s: Season) => void }

/** Q5, design 1: one bar per season on the fixed 0-100 % scale, k of n under each, a dashed overall line, the thin season hatched.
 *  The switch turns each bar into one cell per rained-out Saturday (same scale) so the thin evidence reads as shape. */
export function SundayBars({ width: W, height: H, stats, total, season: sel, cells, onPick }: Props) {
  const tip = useTip()
  const hatch = useId()
  const [ring, setRing] = useState<{ x: number; y: number; w: number; h: number } | null>(null)
  const m = { t: 34, l: 46, r: 100, b: 66 }
  if (W < 300 || H - m.t - m.b < 80) return null
  const y = scaleLinear().domain([0, 1]).range([H - m.b, m.t])
  const y0 = y(0)
  const x = scaleBand<string>().domain([...SEASONS]).range([m.l, W - m.r]).paddingInner(0.3).paddingOuter(0.15)
  const cellW = (W - m.l - m.r) / 4
  const bw = cells ? Math.max(20, Math.min(60, cellW - 12 - 52)) : Math.min(x.bandwidth(), 96)
  const yy = y(total.share)
  const key = (e: React.KeyboardEvent, s: Season) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(s) } }

  return (
    <>
      <svg width={W} height={H} role="group" aria-label="Share of good Sundays after a rained-out Saturday, by season" className="absolute top-0 left-0 overflow-visible">
        <defs><Hatch id={hatch} stroke={C.good.main} size={7} /></defs>
        <T x={0} y={14} fill={R.muted}>Sunday good, % of rained-out Saturdays</T>
        {[0, 0.25, 0.5, 0.75, 1].map((v) => (
          <g key={v}>
            <line x1={m.l} x2={W - m.r} y1={y(v)} y2={y(v)} stroke={v === 0 ? R.ink : R.grid} />
            <T x={m.l - 7} y={y(v)} anchor="end" base="middle" fill={R.muted}>{pct(v)}</T>
          </g>
        ))}
        {stats.map((d) => {
          const cx = cells ? m.l + d.i * cellW + 8 + bw / 2 : x(d.season)! + x.bandwidth() / 2
          const on = d.season === sel
          const top = (cells ? y(1) : y(d.share)) - 3
          const barTip = (
            <>
              <b>{d.season}</b>
              <div>{d.g} of {d.n} rained-out Saturdays had a good Sunday ({pct(d.share)})</div>
              {d.thin && <div className="text-[#5B6670]">Only {d.n} cases: not as solid as the other bars</div>}
              <div className="text-[#5B6670]">Click to {on ? 'clear' : 'select'} {d.season}</div>
            </>
          )
          return (
            <g key={d.season} role="group" aria-label={`${d.season}: ${d.g} of ${d.n}`}>
              {!cells ? (
                <rect x={cx - bw / 2} y={y(d.share)} width={bw} height={y0 - y(d.share)} className="bar5 cursor-pointer outline-none"
                  fill={d.thin ? `url(#${hatch})` : C.good.area} stroke={C.good.main} strokeWidth={1.5} strokeDasharray={d.thin ? '5 3' : undefined}
                  tabIndex={0} role="button" aria-pressed={on}
                  aria-label={`${d.season}: ${d.g} of ${d.n} rained-out Saturdays had a good Sunday, ${pct(d.share)}${d.thin ? ', only ' + d.n + ' cases' : ''}. Press Enter to ${on ? 'clear' : 'select'} this season.`}
                  onClick={() => onPick(d.season)} onKeyDown={(e) => key(e, d.season)}
                  onMouseMove={(e) => tip.show(barTip, e.clientX + 14, e.clientY - 70)} onMouseLeave={tip.hide}
                  onFocus={(e) => { const r = e.currentTarget.getBoundingClientRect(); tip.show(barTip, r.right + 8, r.top) }} onBlur={tip.hide} />
              ) : (
                d.cells.map((c, j) => {
                  const ch = (y(0) - y(1)) / d.n
                  const cy = y0 - (j + 1) * ch
                  const cellTip = (
                    <>
                      <b>{fmtDay(c.date)}</b> (rained out)
                      <div>{c.good ? 'Sunday good: dry, 10 °C or more, calm' : 'Sunday not good: ' + list(c.why)}</div>
                    </>
                  )
                  return (
                    <rect key={c.date} x={cx - bw / 2} y={cy} width={bw} height={ch} className="bar5 cursor-pointer outline-none"
                      fill={c.good ? C.good.area : C.neutral.area} stroke={c.good ? C.good.main : '#fff'} strokeWidth={c.good ? 1.2 : 1.5}
                      tabIndex={j === 0 ? 0 : undefined} role="button"
                      aria-label={`${fmtDay(c.date)}, rained out. Sunday ${c.good ? 'good' : 'not good: ' + list(c.why)}. Press Enter to ${on ? 'clear' : 'select'} ${d.season}.`}
                      onClick={() => onPick(d.season)} onKeyDown={(e) => key(e, d.season)}
                      onMouseMove={(e) => { tip.show(cellTip, e.clientX + 14, e.clientY + 14); setRing({ x: cx - bw / 2, y: cy, w: bw, h: ch }) }}
                      onMouseLeave={() => { tip.hide(); setRing(null) }} />
                  )
                })
              )}
              {cells && d.thin && <rect x={cx - bw / 2 - 6} y={y(1) - 6} width={bw + 12} height={y0 - y(1) + 12} fill="none" stroke={C.good.main} strokeWidth={1.5} strokeDasharray="5 3" pointerEvents="none" />}
              {on && <rect x={cx - bw / 2 - 3} y={top} width={bw + 6} height={y0 - top + 3} fill="none" stroke={R.ink} strokeWidth={2} pointerEvents="none" />}
              <T x={cx} y={y0 + 18} anchor="middle" size={13} w={on ? 700 : 500}>{d.season}</T>
              <T x={cx} y={y0 + 34} anchor="middle" fill={on ? R.ink : R.muted} w={on ? 700 : 400}>{`${d.g} of ${d.n}`}</T>
              {d.thin && <T x={cx} y={y0 + 50} anchor="middle" w={600}>{`only ${d.n} cases`}</T>}
              {!cells ? (
                <T x={cx} y={y(d.share) - 7} anchor="middle" size={16} w={600} halo events={false}>{pct(d.share)}</T>
              ) : (
                <>
                  <line x1={cx + bw / 2 + 2} x2={cx + bw / 2 + 10} y1={y(d.share)} y2={y(d.share)} stroke={R.ink} strokeWidth={1.5} />
                  <T x={cx + bw / 2 + 13} y={y(d.share)} size={15} w={600} base="middle" halo events={false}>{pct(d.share)}</T>
                </>
              )}
            </g>
          )
        })}
        {/* the overall line: 16 of 61 */}
        <line x1={m.l} x2={W - m.r + 6} y1={yy} y2={yy} stroke={R.ref} strokeWidth={1.5} strokeDasharray="4 3" />
        <T x={W - m.r + 12} y={yy - 16} fill={R.muted} base="middle">all seasons</T>
        <T x={W - m.r + 12} y={yy} size={16} w={600} base="middle">{pct(total.share)}</T>
        <T x={W - m.r + 12} y={yy + 16} fill={R.muted} base="middle">{`${total.g} of ${total.n}`}</T>
        {ring && <rect {...ring} fill="none" stroke={R.ink} strokeWidth={2} pointerEvents="none" />}
      </svg>
      {tip.el}
    </>
  )
}
