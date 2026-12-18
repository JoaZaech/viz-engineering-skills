import { useRef, type ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { useSize } from '@/hooks'

/** A grid item: a small header (panel title and its unit, then its own controls), an optional readout of the base, and a body the chart fills. */
export function Panel({ title, unit, actions, readout, children }: {
  title: string; unit?: string; actions?: ReactNode; readout?: ReactNode; children: (w: number, h: number) => ReactNode
}) {
  const body = useRef<HTMLDivElement>(null)
  const { w, h } = useSize(body)
  return (
    <Card size="sm" className="h-full gap-1 bg-white py-0">
      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 px-3 pt-2.5">
        <h2 className="text-sm font-semibold text-[#1F2933]">
          {title} {unit && <span className="font-normal text-[#5B6670]">· {unit}</span>}
        </h2>
        {actions && <div className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-1">{actions}</div>}
      </div>
      {readout && <p className="m-0 shrink-0 px-3 text-xs text-[#5B6670]" aria-live="polite">{readout}</p>}
      <div className="min-h-0 flex-1 px-3 pb-2">
        <div ref={body} className="relative h-full">
          {w > 0 && h > 0 && children(w, h)}
        </div>
      </div>
    </Card>
  )
}

/** The states a product chart must survive besides "has data": shown in a panel body in place of the chart. */
export function PanelMessage({ children }: { children: ReactNode }) {
  return <div className="flex h-full items-center justify-center text-sm text-[#5B6670]">{children}</div>
}
