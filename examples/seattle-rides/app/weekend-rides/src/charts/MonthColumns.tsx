// Chosen design Q1/1: columns in calendar order, one dot per year; ranked order on demand. D3 computes the scales, React renders the marks.
import { useMemo, useState } from 'react'
import { max, scaleBand, scaleLinear } from 'd3'
import { C } from '../colors'
import { MONTHS, MONTH_FULL, pct, type MonthStat } from '../metrics'

export type Order = 'calendar' | 'ranked'
const YEARS = [2012, 2013, 2014, 2015]

export function MonthColumns({ months, order, selected, onPick, width, height }: { months: MonthStat[]; order: Order; selected: number | null; onPick: (m: number) => void; width: number; height: number }) {
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null)
  const m = { t: 40, r: 14, b: 62, l: 46 }
  const iw = Math.max(50, width - m.l - m.r), ih = Math.max(50, height - m.t - m.b)
  const ordered = useMemo(() => (order === 'ranked' ? [...months].sort((a, b) => b.share - a.share) : months), [months, order])
  const x = useMemo(() => scaleBand<string>().domain(ordered.map((d) => d.name)).range([0, iw]).padding(0.2), [ordered, iw])
  const y = useMemo(() => scaleLinear().domain([0, Math.max(1, max(months, (d) => max(Object.values(d.byYear)) ?? 0) ?? 1)]).range([ih, 0]), [months, ih])
  const bw = x.bandwidth()
  const a = x('Apr'), b = x('Oct')
  return (
    <>
      <svg width={width} height={height} role="img" aria-label="Share of good riding days by month" style={{ fontSize: 12, display: 'block' }}>
        <g transform={`translate(${m.l},${m.t})`}>
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <g key={t}><line x1={0} x2={iw} y1={y(t)} y2={y(t)} stroke={C.grid} /><text x={-8} y={y(t)} textAnchor="end" dominantBaseline="middle" fill={C.muted}>{pct(t)}</text></g>
          ))}
          {ordered.map((d) => {
            const dim = selected !== null && selected !== d.month
            const bx = x(d.name) ?? 0
            const years = YEARS.map((yr) => d.byYear[yr])
            const top = Math.max(d.share, ...years)
            return (
              <g key={d.month} style={{ cursor: 'pointer' }} onClick={() => onPick(d.month)}
                onMouseMove={(e) => { const r = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect(); setTip({ x: e.clientX - r.left + 12, y: e.clientY - r.top + 12, text: `${MONTH_FULL[d.month - 1]}: ${d.good} of ${d.n} days good (${pct(d.share)}). ${YEARS.map((yr, i) => `${yr} ${pct(years[i])}`).join(' · ')}` }) }}
                onMouseLeave={() => setTip(null)}>
                <rect x={bx - 3} width={bw + 6} y={0} height={ih} fill="transparent" />
                <rect x={bx} width={bw} y={y(d.share)} height={ih - y(d.share)} fill={dim ? C.ctx : C.goodArea} opacity={dim ? 0.55 : 1} />
                {years.map((v, i) => <circle key={i} cx={bx + bw / 2 + (i - 1.5) * (bw / 4.4)} cy={y(v)} r={3.6} fill={dim ? '#8b9199' : C.good} stroke={C.bg} />)}
                <text x={bx + bw / 2} y={y(top) - 8} textAnchor="middle" fontWeight={600} fill={dim ? C.muted : C.text}>{pct(d.share)}</text>
                <text x={bx + bw / 2} y={ih + 18} textAnchor="middle" fontWeight={selected === d.month ? 700 : 400} fill={C.text}>{MONTHS[d.month - 1]}</text>
              </g>
            )
          })}
          {order === 'calendar' && a !== undefined && b !== undefined && (
            <g><line x1={a} x2={b + bw} y1={ih + 36} y2={ih + 36} stroke={C.riding} strokeWidth={3} /><text x={(a + b + bw) / 2} y={ih + 54} textAnchor="middle" fill={C.muted}>riding season (Apr–Oct)</text></g>
          )}
          <text x={iw} y={-24} textAnchor="end" fill={C.muted}>● one dot per year, 2012–2015, left to right</text>
        </g>
      </svg>
      {tip && <div className="pointer-events-none absolute z-10 max-w-xs rounded-md bg-[#1f2933] px-2 py-1.5 text-xs text-white" style={{ left: Math.min(tip.x, width - 260), top: tip.y }}>{tip.text}</div>}
    </>
  )
}
