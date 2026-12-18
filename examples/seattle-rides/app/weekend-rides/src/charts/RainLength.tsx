import { useId } from 'react'
import { max, range, scaleBand, scaleLinear } from 'd3'
import { C, R } from '@/colors'
import { pct, plural } from '@/format'
import { CAP, THIN, filterCancelled, makeBins, maxLeft, rainShares, type Cancelled, type Season, type WeekdayFilter } from '@/metrics'
import { useTip } from '@/hooks'
import { Hatch, T } from './common'

type Props = { width: number; height: number; all: Cancelled[]; season: Season | null; weekday: WeekdayFilter; split: boolean }

/** Q3, design 1: histogram of the days of rain still to come on a cancelled weekend day, beside two shares on one 0-100 % scale. */
export function RainLength({ width: W, height: H, all, season, weekday, split }: Props) {
  const tip = useTip()
  const hatch = useId()
  const S = filterCancelled(all, weekday, season)
  const A = filterCancelled(all, weekday, null) // the ghost: all seasons for the same weekday filter
  const bins = makeBins(S), abins = makeBins(A), sh = rainShares(S), ash = rainShares(A)
  const ghost = !!season
  const NICE = Math.ceil((max(makeBins(all), (b) => b.n) ?? 0) / 10) * 10 // the count axis never rescales (60)
  const t = 34, l = 40, rr = 8, bottom = split ? 128 : 100
  const base = Math.max(t + 70, H - bottom)
  if (W < 520 || H < 260) return null
  const xr = l + Math.round((W - l - rr - 80) * 0.6) + 80 // left edge of the share panel's axis
  const wl = xr - 80 - l, wr = W - rr - xr
  const y = scaleLinear([0, NICE], [base, t])
  const x = scaleBand<number>(bins.map((b) => b.k), [l, l + wl]).paddingInner(0.2).paddingOuter(0.08)
  const ys = scaleLinear([0, 1], [base, t])
  const countTicks = range(0, NICE + 1, base - t < 150 ? 30 : 20)
  const shareTicks = base - t < 110 ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1]

  const bars = [
    { lab: ['Rain over', 'by tomorrow'], v: sh.overShare, k: sh.over, n: sh.n, av: ash.overShare, c: C.rain, tip: 'The cancelled day is the last rainy day, so tomorrow is dry' },
    { lab: ['Next week', 'a good day'], v: sh.goodShare, k: sh.good, n: sh.nv, av: ash.goodShare, c: C.good, tip: 'The same weekday one week later is a good riding day' },
  ]
  const xs = scaleBand<number>([0, 1], [xr, xr + wr]).paddingInner(0.3).paddingOuter(0.2)
  const scope = season ? ` in ${season}` : ''

  const hot = (label: string, node: React.ReactNode) => ({
    tabIndex: 0, role: 'img' as const, 'aria-label': label, className: 'hot outline-none',
    onMouseMove: (e: React.MouseEvent) => tip.show(node, e.clientX + 14, e.clientY + 14), onMouseLeave: tip.hide,
    onFocus: (e: React.FocusEvent<SVGGElement>) => { const r = e.currentTarget.getBoundingClientRect(); tip.show(node, r.left + r.width / 2 - 20, r.top + r.height * 0.5) },
    onBlur: tip.hide,
  })

  const legend = [['Next week good', C.good, null], ['Next week not good', C.neutral, null], ['No day a week later', C.neutral, `url(#${hatch})`]] as const
  const lw = 170, lx = l + wl - lw - 6, ly = t + 4

  return (
    <>
      <svg width={W} height={H} role="group" aria-label="Cancelled weekend days by rainy days left, and two shares" className="absolute top-0 left-0 overflow-visible">
        <defs><Hatch id={hatch} /></defs>
        {countTicks.map((v) => (
          <g key={v}>
            <line x1={l} x2={l + wl} y1={y(v)} y2={y(v)} stroke={v === 0 ? R.ink : R.grid} strokeWidth={v === 0 ? 1.2 : 1} />
            <T x={l - 7} y={y(v)} anchor="end" base="middle" fill={R.muted}>{v}</T>
          </g>
        ))}
        <T x={0} y={14} w={500}>Cancelled weekend days (count)</T>
        {ghost && (
          <>
            <T x={l + wl} y={14} anchor="end" fill={R.muted}>All seasons</T>
            <rect x={l + wl - 68 - 34} y={5} width={26} height={11} fill="none" stroke={R.ref} strokeWidth={1.5} strokeDasharray="4 3" />
          </>
        )}
        {split && (
          <g>
            <rect x={lx - 8} y={ly - 4} width={lw + 12} height={legend.length * 19 + 2} fill="#fff" fillOpacity={0.92} />
            {legend.map(([lab, c, f], i) => (
              <g key={lab}>
                <rect x={lx} y={ly + i * 19} width={16} height={13} fill={f ?? c.area} stroke={c.main} strokeWidth={1.5} />
                <T x={lx + 24} y={ly + i * 19 + 11}>{lab}</T>
              </g>
            ))}
          </g>
        )}
        {bins.map((b, i) => {
          const bx = x(b.k)!, bwd = x.bandwidth(), cx = bx + bwd / 2, ab = abins[i]
          const thin = split && b.nv < THIN
          let ly2 = y(b.n) - 6
          if (ghost && ab.n > b.n && y(b.n) - y(ab.n) < 24) ly2 = y(ab.n) - 6
          let acc = 0
          const segs = split ? ([['good', C.good, null], ['bad', C.neutral, null], ['none', C.neutral, `url(#${hatch})`]] as const) : []
          const node = (
            <>
              <b>{b.n} of {S.length}</b> cancelled days{scope} have {b.k === CAP ? CAP + ' or more' : b.k} rainy {b.k === 1 ? 'day' : 'days'} left ({pct(b.share)}).
              <div>Rain is over within {b.k === CAP ? maxLeft(all) : b.k} {b.k === 1 ? 'day' : 'days'} on {pct(b.cum)} of them.</div>
              {b.k === CAP && (
                <div>What is inside 7+:{b.inside.length ? (
                  <table className="my-0.5 border-collapse"><tbody>{b.inside.map(([k, c]) => <tr key={k}><td className="pr-3">{k} days left</td><td className="text-right font-semibold">{plural(c, 'day')}</td></tr>)}</tbody></table>
                ) : ' nothing in this selection'}</div>
              )}
              {b.nv ? <div>Next week good: <b>{b.good} of {b.nv}</b> ({pct(b.good / b.nv)}){b.nv < THIN ? ', fewer than 10 days, so thin' : ''}.</div> : b.n ? <div>No next-week day to compare.</div> : null}
              {ghost && <div className="text-[#5B6670]">All seasons: {ab.n} of {A.length}.</div>}
            </>
          )
          return (
            <g key={b.k}>
              {ghost && ab.n > 0 && <rect x={bx} y={y(ab.n)} width={bwd} height={base - y(ab.n)} fill="none" stroke={R.ref} strokeWidth={1.5} strokeDasharray="4 3" />}
              {b.n > 0 && !split && <rect x={bx} y={y(b.n)} width={bwd} height={base - y(b.n)} fill={C.rain.area} stroke={C.rain.main} strokeWidth={1.5} />}
              {b.n > 0 && split && segs.map(([key, c, f]) => {
                const v = b[key]
                if (!v) return null
                const top = y(acc + v), bot = y(acc)
                acc += v
                return (
                  <g key={key}>
                    <rect x={bx} y={top} width={bwd} height={bot - top} fill={f ?? c.area} stroke={c.main} strokeWidth={1.5} strokeDasharray={thin ? '5 3' : undefined} />
                    {key !== 'none' && bot - top >= 16 && <T x={cx} y={(top + bot) / 2 + 4.5} anchor="middle" size={13} w={500}>{v}</T>}
                  </g>
                )
              })}
              <T x={cx} y={ly2} anchor="middle" size={14} w={600}>{b.n}</T>
              <T x={cx} y={base + 16} anchor="middle" size={13}>{b.label}</T>
              <T x={cx} y={base + 68} anchor="middle" size={13} w={600}>{pct(b.cum)}</T>
              {split && (b.nv ? (
                <>
                  <T x={cx} y={base + 104} anchor="middle" fill={R.muted}>{`${b.good} of ${b.nv}`}</T>
                  <T x={cx} y={base + 120} anchor="middle" size={13} w={600}>{pct(b.good / b.nv)}</T>
                </>
              ) : <T x={cx} y={base + 120} anchor="middle" size={13} fill={R.muted}>–</T>)}
              <g {...hot(`${b.k === CAP ? '7 or more' : b.k} rainy days left: ${plural(b.n, 'cancelled day')}`, node)}>
                <rect x={bx - 3} y={t - 4} width={bwd + 6} height={base - t + 4} fill="transparent" />
                <rect className="ring" x={bx - 3} y={t - 4} width={bwd + 6} height={base - t + 4} rx={3} />
              </g>
            </g>
          )
        })}
        <T x={l + wl / 2} y={base + 36} anchor="middle" fill={R.muted}>Rainy days left, counting the cancelled day</T>
        <T x={l} y={base + 53} fill={R.muted}>Rain is over within this many days:</T>
        {split && <T x={l} y={base + 89} fill={R.muted}>Next week the same weekday is a good day:</T>}

        {/* right panel: the two shares on one 0-100 % scale */}
        {shareTicks.map((v) => (
          <g key={v}>
            <line x1={xr} x2={xr + wr} y1={ys(v)} y2={ys(v)} stroke={v === 0 ? R.ink : R.grid} strokeWidth={v === 0 ? 1.2 : 1} />
            <T x={xr - 7} y={ys(v)} anchor="end" base="middle" fill={R.muted}>{pct(v)}</T>
          </g>
        ))}
        <T x={xr - 38} y={14} w={500}>Share of cancelled days</T>
        {bars.map((d, i) => {
          const bx = xs(i)!, bwd = xs.bandwidth(), cx = bx + bwd / 2, thin = d.n < THIN
          let ly2 = ys(d.v) - 6
          const ty = ys(d.av)
          if (ghost && d.av > d.v && ys(d.v) - ty < 26) ly2 = ty - 7
          const wide = xs.step() >= 140, kx = cx - (wide ? 56 : 36)
          let ry = base + 66
          if (ghost) ry += wide ? 16 : 31
          return (
            <g key={i}>
              <rect x={bx} y={ys(d.v)} width={bwd} height={base - ys(d.v)} fill={thin ? `url(#${hatch})` : d.c.area} stroke={d.c.main} strokeWidth={1.5} strokeDasharray={thin ? '5 3' : undefined} />
              {ghost && (
                <>
                  <line x1={bx - 8} x2={bx + bwd + 8} y1={ty} y2={ty} stroke="#fff" strokeWidth={4.5} />
                  <line x1={bx - 8} x2={bx + bwd + 8} y1={ty} y2={ty} stroke={R.ref} strokeWidth={2} strokeDasharray="4 3" />
                </>
              )}
              <T x={cx} y={ly2} anchor="middle" size={15} w={600}>{pct(d.v)}</T>
              {d.lab.map((q, j) => <T key={j} x={cx} y={base + 16 + j * 15} anchor="middle" size={13}>{q}</T>)}
              <T x={cx} y={base + 48} anchor="middle" fill={R.muted}>{`${d.k} of ${d.n}`}</T>
              {ghost && (
                <>
                  <line x1={kx} x2={kx + 14} y1={base + 62} y2={base + 62} stroke={R.ref} strokeWidth={2} strokeDasharray="4 3" />
                  <T x={kx + 19} y={base + 66} fill={R.muted}>{wide ? `All seasons ${pct(d.av)}` : 'All seasons'}</T>
                  {!wide && <T x={kx + 19} y={base + 81} fill={R.muted}>{pct(d.av)}</T>}
                </>
              )}
              {thin && <T x={cx} y={ry} anchor="middle" fill={R.muted}>fewer than 10 days</T>}
              <g {...hot(`${d.lab.join(' ')}: ${d.k} of ${d.n}`, (
                <>
                  <b>{d.k} of {d.n}</b> cancelled days ({pct(d.v)}): {d.tip}.
                  {thin && <div>Fewer than 10 days, so thin evidence.</div>}
                  {ghost && <div className="text-[#5B6670]">All seasons: {pct(d.av)}.</div>}
                </>
              ))}>
                <rect x={bx - 10} y={t - 4} width={bwd + 20} height={base - t + 4} fill="transparent" />
                <rect className="ring" x={bx - 10} y={t - 4} width={bwd + 20} height={base - t + 4} rx={3} />
              </g>
            </g>
          )
        })}
      </svg>
      {tip.el}
    </>
  )
}
