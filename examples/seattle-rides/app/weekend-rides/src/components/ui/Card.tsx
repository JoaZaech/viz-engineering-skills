import type { ReactNode } from 'react'

export function Card({ title, right, children, className = '' }: { title?: string; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`flex min-w-0 flex-col rounded-xl border border-[#e3e5e8] bg-white p-4 ${className}`}>
      {(title || right) && (
        <header className="mb-2 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">{title}</h2>
          {right}
        </header>
      )}
      {children}
    </section>
  )
}
