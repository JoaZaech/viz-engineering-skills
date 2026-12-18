import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TooltipProvider } from '@/components/ui/tooltip'
import { fmtShort, plural } from '@/format'
import { useModel } from '@/hooks'
import { TABS, useSelection, type Tab } from '@/selection'
import { MonthsView } from '@/views/Months'
import { RainRuleView } from '@/views/RainRule'

function Chip({ children, onClear, label }: { children: string; onClear: () => void; label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#C7CED6] bg-white py-0.5 pr-1 pl-3 text-xs text-[#1F2933]">
      {children}
      <button type="button" aria-label={label} onClick={onClear} className="grid size-5 place-items-center rounded-full text-[#5B6670] hover:bg-[#EEF1F4] hover:text-[#1F2933] focus-visible:outline-2 focus-visible:outline-[#1F2933]">×</button>
    </span>
  )
}

function Loading() {
  return (
    <div className="grid grid-cols-3 gap-3" aria-busy="true" aria-label="Loading the weather history">
      {[0, 1, 2].map((i) => <Skeleton key={i} className="h-[114px] rounded-xl" />)}
      <Skeleton className="col-span-3 h-[618px] rounded-xl" />
    </div>
  )
}

export default function App() {
  const [sel, set, reset] = useSelection()
  const [data, retry] = useModel()

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && (sel.season || sel.weekday !== 'both')) reset() }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [sel.season, sel.weekday, reset])

  const model = data.status === 'ready' ? data.model : null
  const empty = model && model.days.length === 0
  return (
    <TooltipProvider>
      <div className="min-h-screen bg-[#F6F7F9] px-4 pb-6 text-[#1F2933]">
        <header className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-3">
          <h1 className="text-base font-semibold tracking-tight">Weekend rides</h1>
          <p className="m-0 text-xs text-[#5B6670]">
            {model ? `NOAA daily weather, Seattle · ${fmtShort(model.first)} to ${fmtShort(model.last)} · ${plural(model.days.length, 'day')} of history, not a forecast` : 'NOAA daily weather, Seattle'}
          </p>
          <div className="ml-auto flex flex-wrap items-center gap-2" aria-live="polite">
            {sel.season && <Chip label="Clear the season" onClear={() => set({ season: null })}>{`Season: ${sel.season}`}</Chip>}
            {sel.weekday !== 'both' && <Chip label="Clear the weekday" onClear={() => set({ weekday: 'both' })}>{`${sel.weekday}s only`}</Chip>}
            <Button variant="outline" size="sm" className="h-7 text-xs" disabled={!sel.season && sel.weekday === 'both'} onClick={reset}>Reset</Button>
          </div>
        </header>

        <Tabs value={sel.tab} onValueChange={(v) => set({ tab: v as Tab })} className="mt-2 gap-3">
          <TabsList variant="line" className="h-9 border-b border-[#D5DAE0] pb-0">
            {TABS.map((t) => (
              <TabsTrigger key={t.id} value={t.id} className="px-4 text-sm">{t.label}</TabsTrigger>
            ))}
          </TabsList>
          {data.status === 'loading' && <Loading />}
          {data.status === 'error' && (
            <Card className="max-w-xl gap-2 p-5" role="alert">
              <p className="m-0 text-sm font-semibold">The weather history could not be loaded.</p>
              <p className="m-0 text-xs text-[#5B6670]">{data.message}</p>
              <div><Button size="sm" onClick={retry}>Try again</Button></div>
            </Card>
          )}
          {empty && <Card className="max-w-xl p-5 text-sm">The data file has no days.</Card>}
          {model && !empty && (
            <>
              <TabsContent value="months"><MonthsView model={model} sel={sel} set={set} /></TabsContent>
              <TabsContent value="rain"><RainRuleView model={model} sel={sel} set={set} /></TabsContent>
            </>
          )}
        </Tabs>
      </div>
    </TooltipProvider>
  )
}
