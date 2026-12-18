// Chosen design Q4/1: grouped columns, wait x season; the selected month's own shares overlay as a tick per wait.
import { useState } from 'react'
import { scaleBand, scaleLinear } from 'd3'
import { C } from '../colors'
import { WAITS, pct, type WaitStat } from '../metrics'

const NAME = { riding: 'Apr–Oct', off: 'Nov–Mar' } as const

export function WaitColumns({ riding, off, month, monthLabel, width, height }: { riding: WaitStat; off: WaitStat; month: WaitStat | null; monthLabel: string; width: number; height: number }) {
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null)
  const m = { t: 34, r: 14, b: 46, l: 46 }
  const iw = Math.max(50, width - m.l - m.r), ih = Math.max(50, height - m.t - m.b)
  const x0 = scaleBand<string>().domain([...WAITS]).range([0, iw]).padding(0.18)
  const x1 = scaleBand<string>().domain(['riding', 'off']).range([0, x0.bandwidth()]).padding(0.08)
  const top = Math.max(0.6, ...riding.share, ...off.share, ...(month?.share ?? []))   // domain from the data shown, never a fixed limit
  const y = scaleLinear().domain([0, Math.ceil(top * 10) / 10]).range([ih, 0])
  const series = [{ k: 'riding' as const, s: riding, fill: C.ridingArea }, { k: 'off' as const, s: off, fill: C.offArea }]
  return (
    <>
      <svg width={width} height={height} role="img" aria-label="Share of rained-out days by days until it stops, by season" style={{ fontSize: 12, display: 'block' }}>
        <g transform={`translate(${m.l},${m.t})`}>
          {y.ticks(4).map((t) => <g key={t}><line x1={0} x2={iw} y1={y(t)} y2={y(t)} stroke={C.grid} /><text x={-8} y={y(t)} textAnchor="end" dominantBaseline="middle" fill={C.muted}>{pct(t)}</text></g>)}
          {WAITS.map((w, i) => (
            <g key={w}>
              <text x={(x0(w) ?? 0) + x0.bandwidth() / 2} y={ih + 20} textAnchor="middle" fontWeight={i === 0 ? 700 : 400}>{w}</text>
              {series.map(({ k, s, fill }) => {
                const bx = (x0(w) ?? 0) + (x1(k) ?? 0), v = s.share[i]
                return (
                  <g key={k} onMouseMove={(e) => { const r = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect(); setTip({ x: e.clientX - r.left + 12, y: e.clientY - r.top + 12, text: `${NAME[k]}: ${s.cnt[i]} of ${s.n} rained-out days end after ${w} (${pct(v)})` }) }} onMouseLeave={() => setTip(null)}>
                    <rect x={bx} width={x1.bandwidth()} y={y(v)} height={ih - y(v)} fill={fill} />
                  </g>
                )
              })}
              {month && month.n > 0 && (
                <line x1={(x0(w) ?? 0) - 2} x2={(x0(w) ?? 0) + x0.bandwidth() + 2} y1={y(month.share[i])} y2={y(month.share[i])} stroke={C.hi} strokeWidth={2.5}
                  onMouseMove={(e) => { const r = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect(); setTip({ x: e.clientX - r.left + 12, y: e.clientY - r.top + 12, text: `${monthLabel} alone: ${pct(month.share[i])} (${month.cnt[i]} of ${month.n})` }) }} onMouseLeave={() => setTip(null)} />
              )}
              {series.map(({ k, s }) => (
                <text key={k} pointerEvents="none" x={(x0(w) ?? 0) + (x1(k) ?? 0) + x1.bandwidth() / 2} y={y(s.share[i]) - 6} textAnchor="middle" fontWeight={600} stroke={C.bg} strokeWidth={4} paintOrder="stroke">{Math.round(s.share[i] * 100)}%</text>
              ))}
            </g>
          ))}
          {series.map(({ k, s, fill }, i) => (
            <g key={k} transform={`translate(${i * iw * 0.34},-24)`}><rect width={12} height={12} fill={fill} /><text x={18} y={6} dominantBaseline="middle">{NAME[k]} ({s.n} days)</text></g>
          ))}
          {month && month.n > 0 && <g transform={`translate(${iw * 0.68},-24)`}><line x1={0} x2={20} y1={6} y2={6} stroke={C.hi} strokeWidth={2.5} /><text x={26} y={6} dominantBaseline="middle" fontWeight={600}>{monthLabel} alone (n={month.n})</text></g>}
          <text x={iw / 2} y={ih + 40} textAnchor="middle" fill={C.muted}>days until a day with under 1 mm of rain</text>
        </g>
      </svg>
      {tip && <div className="pointer-events-none absolute z-10 max-w-xs rounded-md bg-[#1f2933] px-2 py-1.5 text-xs text-white" style={{ left: Math.min(tip.x, width - 260), top: tip.y }}>{tip.text}</div>}
    </>
  )
}
