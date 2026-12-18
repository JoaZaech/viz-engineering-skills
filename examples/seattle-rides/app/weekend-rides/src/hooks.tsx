import { createPortal } from 'react-dom'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { loadRows, derive, type Model } from './data'

/** The grid item decides a chart's size and the chart fills it: width and height of the panel body, redrawn on resize. */
export function useSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: Math.floor(el.clientWidth), h: Math.floor(el.clientHeight) }))
    ro.observe(el)
    setSize({ w: Math.floor(el.clientWidth), h: Math.floor(el.clientHeight) })
    return () => ro.disconnect()
  }, [ref])
  return size
}

/** One tooltip element per chart, driven by hover or focus state. */
export function useTip() {
  const [t, setT] = useState<{ x: number; y: number; node: ReactNode } | null>(null)
  const show = useCallback((node: ReactNode, x: number, y: number) => setT({ node, x, y }), [])
  const hide = useCallback(() => setT(null), [])
  // portalled to <body>: the grid positions panels with CSS transforms, which would otherwise become the containing block of a fixed element
  const el = t && createPortal(
    <div
      role="status"
      className="pointer-events-none fixed z-50 max-w-[300px] rounded-md border border-[#C3CAD2] bg-white px-2.5 py-1.5 text-xs leading-relaxed text-[#1F2933] shadow-md"
      style={{ left: t.x, top: t.y, transform: `translate(${t.x > innerWidth - 330 ? '-100%' : '0'}, ${t.y > innerHeight - 200 ? '-100%' : '0'})` }}
    >
      {t.node}
    </div>,
    document.body,
  )
  return { show, hide, el }
}

type Loaded = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; model: Model }
/** Rows through the data seam; loading and error states exist from the start. */
export function useModel(): [Loaded, () => void] {
  const [state, setState] = useState<Loaded>({ status: 'loading' })
  const [tick, setTick] = useState(0)
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    loadRows()
      .then((rows) => alive.current && setState({ status: 'ready', model: derive(rows) }))
      .catch((e) => alive.current && setState({ status: 'error', message: String(e?.message ?? e) }))
    return () => { alive.current = false }
  }, [tick])
  return [state, () => { setState({ status: 'loading' }); setTick((t) => t + 1) }]
}
