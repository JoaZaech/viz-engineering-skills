import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

/** One number the view's question asks for: label (with its definition on hover or focus), the value, its base, and a comparison. */
export function Kpi({ label, definition, value, base, compare, flag }: {
  label: string; definition: string; value: ReactNode; base: ReactNode; compare?: ReactNode; flag?: string
}) {
  return (
    <Card size="sm" className="h-full justify-center gap-0.5 bg-white py-0">
      <div className="px-4">
        <Tooltip>
          <TooltipTrigger className="cursor-help text-left text-xs font-medium text-[#5B6670] underline decoration-dotted underline-offset-4">{label}</TooltipTrigger>
          <TooltipContent className="max-w-[320px] text-xs leading-relaxed">{definition}</TooltipContent>
        </Tooltip>
        <div className="flex flex-wrap items-baseline gap-x-3">
          <span className="text-3xl leading-tight font-semibold tracking-tight text-[#1F2933] tabular-nums">{value}</span>
          <span className="text-xs text-[#5B6670]">{base}</span>
        </div>
        <div className="min-h-4 text-xs text-[#5B6670]">
          {compare}
          {flag && <span className="font-semibold text-[#1F2933]">{compare ? ' · ' : ''}{flag}</span>}
        </div>
      </div>
    </Card>
  )
}
