import { Card } from './Card'

/** One number the view answers with, its reference, and its definition on hover. */
export function Kpi({ label, value, sub, delta, definition }: { label: string; value: string; sub?: string; delta?: string; definition: string }) {
  return (
    <Card>
      <div className="text-xs font-medium text-[#6b7280]" title={definition}>{label} <span aria-hidden className="cursor-help">ⓘ</span></div>
      <div className="mt-1 text-3xl font-semibold tracking-tight">{value}</div>
      <div className="mt-1 flex flex-wrap gap-x-2 text-xs text-[#6b7280]">
        {delta && <span className="font-semibold text-[#1f2933]">{delta}</span>}
        {sub && <span>{sub}</span>}
      </div>
      <span className="sr-only">{definition}</span>
    </Card>
  )
}

export function Skeleton({ className = '' }: { className?: string }) { return <div className={`animate-pulse rounded-lg bg-[#e3e5e8] ${className}`} /> }

export function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return <Card><div className="text-sm font-semibold">{title}</div><div className="mt-1 text-sm text-[#6b7280]">{children}</div></Card>
}
