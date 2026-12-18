import { HashRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { Months } from './views/Months'
import { RainDates } from './views/RainDates'
import { Notice, Skeleton } from './components/ui/Kpi'
import { useData, useSelection } from './hooks'
import { SOURCE } from './data'
import { MONTH_FULL, THRESHOLDS } from './metrics'

function Shell() {
  const data = useData()
  const { month, setMonth, search } = useSelection()
  const link = ({ isActive }: { isActive: boolean }) => `block rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-[#1c1c1a] text-white' : 'text-[#6b6b66] hover:bg-[#f1f0ed]'}`
  return (
    <div className="flex min-h-screen">
      <aside className="w-48 shrink-0 border-r border-[#e3e5e8] p-4">
        <div className="mb-4 text-sm font-semibold">Weekend rides</div>
        <nav className="grid gap-1" aria-label="Screens">
          <NavLink to={{ pathname: '/', search }} end className={link}>Months</NavLink>
          <NavLink to={{ pathname: '/rain', search }} className={link}>Rain dates</NavLink>
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-12 items-center gap-2 border-b border-[#e3e5e8] px-6 text-xs">
          {month ? (
            <>
              <button type="button" onClick={() => setMonth(null)} className="rounded-full border border-[#e6e5e1] bg-white px-3 py-1 font-medium">Month: {MONTH_FULL[month - 1]} ×</button>
              <button type="button" onClick={() => setMonth(null)} className="text-[#6b7280] underline">Reset</button>
            </>
          ) : <span className="text-[#6b7280]">No month selected</span>}
        </div>
        <main className="flex-1 p-6">
          {data.status === 'loading' && <div className="grid gap-4"><div className="grid grid-cols-3 gap-4"><Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" /></div><Skeleton className="h-96" /></div>}
          {data.status === 'error' && <Notice title="The data did not load">{data.message}</Notice>}
          {data.status === 'ready' && data.days.length === 0 && <Notice title="No days in the data">The file has no rows.</Notice>}
          {data.status === 'ready' && data.days.length > 0 && (
            <Routes>
              <Route path="/" element={<Months months={data.months} />} />
              <Route path="/rain" element={<RainDates days={data.days} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          )}
        </main>
        <footer className="border-t border-[#e3e5e8] px-6 py-3 text-xs text-[#6b7280]">
          {SOURCE} · 2012-01-01 to 2015-12-31 · good day: under {THRESHOLDS.wetMm} mm rain, high ≥ {THRESHOLDS.coldC} °C, wind ≤ {THRESHOLDS.windMs} m/s
        </footer>
      </div>
    </div>
  )
}

export default function App() {
  return <HashRouter><Shell /></HashRouter>
}
