import type { ReactNode } from 'react'
import { useSize } from '../hooks'

/** A box that fills its parent and hands the chart its pixel size. */
export function Sized({ min = 240, children }: { min?: number; children: (w: number, h: number) => ReactNode }) {
  const [ref, { width, height }] = useSize<HTMLDivElement>()
  return <div ref={ref} className="relative min-h-0 flex-1" style={{ minHeight: min }}>{width > 0 && height > 0 && children(width, height)}</div>
}
