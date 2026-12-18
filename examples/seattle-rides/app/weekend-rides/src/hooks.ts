import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { loadRows } from './data'
import { deriveDays, monthStats, type Day, type MonthStat } from './metrics'

export type Loaded = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; days: Day[]; months: MonthStat[] }

/** Loading, error and ready exist from the start: the data seam becomes a fetch later. */
export function useData(): Loaded {
  const [state, setState] = useState<Loaded>({ status: 'loading' })
  useEffect(() => {
    let live = true
    loadRows()
      .then((rows) => {
        if (!live) return
        const days = deriveDays(rows)
        setState({ status: 'ready', days, months: monthStats(days) })
      })
      .catch((e: unknown) => live && setState({ status: 'error', message: e instanceof Error ? e.message : String(e) }))
    return () => { live = false }
  }, [])
  return state
}

/** The one shared selection, kept in the URL (hash router): ?month=3. Drill-across is a link that carries it. */
export function useSelection() {
  const [params, setParams] = useSearchParams()
  const m = Number(params.get('month'))
  const month = Number.isInteger(m) && m >= 1 && m <= 12 ? m : null
  const setMonth = (next: number | null) => setParams((p) => { const q = new URLSearchParams(p); if (next === null) q.delete('month'); else q.set('month', String(next)); return q }, { replace: true })
  return { month, setMonth, search: params.toString() ? `?${params.toString()}` : '' }
}

/** Size from the panel, not the window. */
export function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ width: Math.floor(e.contentRect.width), height: Math.floor(e.contentRect.height) }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, size] as const
}

export function useMemoSorted(months: MonthStat[]) { return useMemo(() => [...months].sort((a, b) => b.share - a.share), [months]) }
