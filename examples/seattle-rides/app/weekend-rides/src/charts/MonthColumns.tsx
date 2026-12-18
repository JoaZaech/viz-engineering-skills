import { useRef } from 'react'
import { range, scaleBand, scaleLinear } from 'd3'
import { C, R } from '@/colors'
import { pct } from '@/format'
import { GROUPS, groupOf, pctWhole, SEASONS, type MonthStat, type Season, type Tally } from '@/metrics'
import { useTip } from '@/hooks'
import { T } from './common'

type Props = {
  width: number
  height: number
  stats: MonthStat[]
  seasonTallies: Record<Season, Tally>
  season: Season | null
  sort: 'calendar' | 'rank'
  br: [number, number]
  onPick: (s: Season) => void
  onBreaks: (br: [number, number]) => void
}

/** Q1, design 1: one column per month on a fixed 0-100 % scale, four year dots per column, dashed break lines with group names, season brackets, n under each month. */
export function MonthColumns({ width: W, height: H, stats, seasonTallies, season: sel, sort, br, onPick, onBreaks }: Props) {
  const tip = useTip()
  const svg = useRef<SVGSVGElement>(null)
  const m = { t: 38, r: W < 1100 ? 112 : 132, b: 78, l: 46 }
  if (H - m.b - m.t < 90 || W < 520) return null
  const rank = sort === 'rank'
  // slot per month: calendar order, or best to worst by exact share (ties keep calendar order)
  const order = rank ? [...stats].sort((a, b) => b.share - a.share || a.i - b.i) : stats
  const slotOf = new Map(order.map((d, k) => [d.i, k]))
  const rankNo = new Map(order.map((d) => [d.i, 1 + order.filter((o) => pctWhole(o.share) > pctWhole(d.share)).length]))
  const slot = scaleBand<number>().domain(range(12)).range([m.l, W - m.r]).paddingInner(0.2).paddingOuter(0.1)
  const y = scaleLinear().domain([0, 1]).range([H - m.b, m.t])
  const bw = slot.bandwidth(), step = slot.step(), y0 = y(0)
  const dot = Math.max(2.6, Math.min(3.8, bw / 13))
  const gIn = (d: MonthStat) => (d.season === sel)

  const moveLine = (k: 0 | 1, p: number) => {
    const [a, b] = br
    if (k === 0) onBreaks([Math.max(b + 10, Math.min(90, p)), b])
    else onBreaks([a, Math.max(10, Math.min(a - 10, p))])
  }
  const pctAt = (clientY: number) => Math.round(y.invert(clientY - svg.current!.getBoundingClientRect().top) * 100)
  const edges = [1, br[0] / 100, br[1] / 100, 0]

  const showCol = (d: MonthStat, x: number, yy: number) =>
    tip.show(
      <>
        <b>{d.m}</b>: {d.g} of {d.n} weekend days good ({pct(d.share)})
        {d.yrs.map((v) => <div key={v.y}>{v.y}: {v.g} of {v.n}</div>)}
        <div className="text-[#5B6670]">{sel === d.season ? 'Click to clear' : 'Click to select'} {d.season}</div>
      </>, x, yy)

  return (
    <>
      <svg ref={svg} width={W} height={H} role="group" aria-label="Share of good weekend days, by month" className="absolute top-0 left-0 overflow-visible">
        {[0, 1].map((v) => (
          <g key={v}>
            <line x1={m.l} x2={W - m.r} y1={y(v)} y2={y(v)} stroke={v === 0 ? R.ink : R.grid} strokeWidth={v === 0 ? 1.2 : 1} />
            <T x={m.l - 7} y={y(v)} anchor="end" base="middle" fill={R.muted}>{pct(v)}</T>
          </g>
        ))}
        {/* the dashed break lines: dragged, or moved a point at a time with the arrow keys once focused */}
        {br.map((v, k) => (
          <g key={k} role="slider" tabIndex={0} aria-label={k === 0 ? 'Full-schedule line' : 'Thin-out line'} aria-valuemin={k === 0 ? br[1] + 10 : 10}
            aria-valuemax={k === 0 ? 90 : br[0] - 10} aria-valuenow={v} aria-valuetext={`${v} percent`} className="line-handle cursor-ns-resize outline-none"
            onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
            onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) moveLine(k as 0 | 1, pctAt(e.clientY)) }}
            onKeyDown={(e) => {
              const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0
              if (d) { e.preventDefault(); moveLine(k as 0 | 1, v + d) }
            }}>
            <rect x={m.l} y={y(v / 100) - 8} width={W - m.r - m.l + 14} height={16} fill="transparent" />
            <line x1={m.l} x2={W - m.r + 6} y1={y(v / 100)} y2={y(v / 100)} stroke={R.ref} strokeDasharray="4 3" strokeWidth={1.2} />
            <circle cx={W - m.r + 6} cy={y(v / 100)} r={4.5} fill="#fff" stroke={R.ref} strokeWidth={1.5} />
            <T x={m.l - 7} y={y(v / 100)} anchor="end" base="middle" fill={R.ref} w={600}>{v + '%'}</T>
          </g>
        ))}
        {GROUPS.map((gr, k) => {
          const cy = (y(edges[k]) + y(edges[k + 1])) / 2
          const n = stats.filter((d) => groupOf(d.share, br) === gr.k).length
          return (
            <g key={gr.k}>
              <T x={W - m.r + 22} y={cy - 2} size={13} w={600}>{gr.name}</T>
              <T x={W - m.r + 22} y={cy + 13} fill={R.muted}>{n} {n === 1 ? 'month' : 'months'}</T>
            </g>
          )
        })}
        {stats.map((d) => {
          const x = slot(slotOf.get(d.i)!)!
          const on = gIn(d)
          return (
            <g key={d.m} tabIndex={0} role="button" aria-pressed={on} className="col cursor-pointer outline-none"
              style={{ transform: `translate(${x}px, 0px)`, transition: 'transform 300ms ease' }}
              aria-label={`${d.m}: ${d.g} of ${d.n} weekend days good, ${pct(d.share)}. Season ${d.season}. Press Enter to ${on ? 'clear' : 'select'} the season.`}
              onMouseMove={(e) => showCol(d, e.clientX + 14, e.clientY + 14)} onMouseLeave={tip.hide}
              onClick={() => onPick(d.season)}
              onFocus={(e) => { const b = e.currentTarget.getBoundingClientRect(); showCol(d, b.right + 8, b.top + 20) }} onBlur={tip.hide}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(d.season) } }}>
              <rect className="hit" x={-(step - bw) / 2} width={step} y={m.t - 22} height={y0 + 30 - (m.t - 22)} fill="transparent" rx={6} />
              <rect x={0} width={bw} y={y(d.share)} height={y0 - y(d.share)} fill={C.good.area} stroke={C.good.main} strokeWidth={1.5} />
              {on && <rect x={-3.5} width={bw + 7} y={y(d.share) - 3.5} height={y0 - y(d.share) + 5.5} fill="none" stroke={R.ink} strokeWidth={2} rx={2} />}
              {d.yrs.map((v, k) => (
                <circle key={v.y} cx={(bw * (k + 0.5)) / 4} cy={y(v.share)} r={dot} fill="#fff" stroke={R.ink} strokeWidth={1.3} />
              ))}
              <T x={bw / 2} y={m.t - 8} anchor="middle" size={14} w={on ? 700 : 600}>{pct(d.share)}</T>
              <T x={bw / 2} y={y0 + 16} anchor="middle" size={13} w={on ? 700 : 500}>{d.m}</T>
              <T x={bw / 2} y={y0 + 31} anchor="middle" fill={R.muted}>{'n ' + d.n}</T>
              <g style={{ opacity: rank ? 1 : 0, transition: 'opacity 300ms' }}>
                <T x={bw / 2} y={y0 + 46} anchor="middle" fill={R.muted}>{'rank ' + rankNo.get(d.i)}</T>
              </g>
            </g>
          )
        })}
        {/* season brackets under the months; the selected one prints the season's pooled share. Not drawn in best-to-worst order. */}
        <g style={{ opacity: rank ? 0 : 1, transition: 'opacity 300ms', pointerEvents: rank ? 'none' : undefined }}>
          {SEASONS.map((se, k) => {
            const a = slot(k * 3)! + 2, b = slot(k * 3 + 2)! + bw - 2, yb = y0 + 38, on = se === sel, st = seasonTallies[se]
            return (
              <g key={se} className="cursor-pointer" onClick={() => onPick(se)}>
                <rect x={a - 4} width={b - a + 8} y={yb - 6} height={46} fill="transparent" />
                <path d={`M${a},${yb - 5}V${yb}H${b}V${yb - 5}`} fill="none" stroke={on ? R.ink : R.muted} strokeWidth={on ? 2 : 1.2} />
                <T x={(a + b) / 2} y={yb + 15} anchor="middle" fill={on ? R.ink : R.muted} w={on ? 700 : 400}>{se}</T>
                {on && <T x={(a + b) / 2} y={yb + 30} anchor="middle" w={600}>{(b - a >= 250 ? `${st.g} of ${st.n} weekend days good` : `${st.g} of ${st.n} good`) + ` · ${pct(st.share)}`}</T>}
              </g>
            )
          })}
        </g>
        {/* the key: what a bar and a dot are, in the page's own words */}
        <T x={m.l} y={12} fill={R.muted}>Bar: four years together · ○ one year, left to right 2012 → 2015</T>
      </svg>
      {tip.el}
    </>
  )
}
