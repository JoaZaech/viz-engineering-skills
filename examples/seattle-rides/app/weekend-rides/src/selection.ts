// One state for the whole app, kept in the URL hash (no router, opens from file://). The active tab and the one shared selection
// (the season, plus the Saturday chip that joins Rain-rule's two charts) travel together, so a tab switch is a drill-across and
// any state is a shareable link. View settings (sort, split, cells, break lines) ride along so they survive a tab switch.
import { useCallback, useSyncExternalStore } from 'react'
import { DEFAULT_BREAKS, SEASONS, type Season, type WeekdayFilter } from './metrics'

export const TABS = [
  { id: 'months', label: 'Months' },
  { id: 'rain', label: 'Rain rule' },
] as const
export type Tab = (typeof TABS)[number]['id']

export type Sel = {
  tab: Tab
  season: Season | null
  weekday: WeekdayFilter
  sort: 'calendar' | 'rank'
  split: boolean
  cells: boolean
  br: [number, number]
}
export const DEFAULT_SEL: Sel = { tab: 'months', season: null, weekday: 'both', sort: 'calendar', split: false, cells: false, br: [...DEFAULT_BREAKS] }

function parse(hash: string): Sel {
  const p = new URLSearchParams(hash.replace(/^#/, ''))
  const tab = TABS.find((t) => t.id === p.get('tab'))?.id ?? DEFAULT_SEL.tab
  const season = SEASONS.find((s) => s === p.get('season')) ?? null
  const wd = p.get('wd')
  const br = (p.get('br') ?? '').split('-').map(Number)
  const okBr = br.length === 2 && br.every(Number.isFinite) && br[0] - br[1] >= 10 && br[1] >= 10 && br[0] <= 90
  return {
    tab, season,
    weekday: wd === 'Saturday' || wd === 'Sunday' ? wd : 'both',
    sort: p.get('sort') === 'rank' ? 'rank' : 'calendar',
    split: p.get('split') === '1',
    cells: p.get('cells') === '1',
    br: okBr ? [br[0], br[1]] : [...DEFAULT_BREAKS],
  }
}
function serialize(s: Sel): string {
  const p = new URLSearchParams()
  if (s.tab !== DEFAULT_SEL.tab) p.set('tab', s.tab)
  if (s.season) p.set('season', s.season)
  if (s.weekday !== 'both') p.set('wd', s.weekday)
  if (s.sort !== 'calendar') p.set('sort', s.sort)
  if (s.split) p.set('split', '1')
  if (s.cells) p.set('cells', '1')
  if (s.br[0] !== DEFAULT_BREAKS[0] || s.br[1] !== DEFAULT_BREAKS[1]) p.set('br', s.br.join('-'))
  return p.toString()
}

let cache = { hash: '\0', sel: DEFAULT_SEL }
const read = (): Sel => {
  if (location.hash !== cache.hash) cache = { hash: location.hash, sel: parse(location.hash) }
  return cache.sel
}
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  addEventListener('hashchange', l)
  return () => { listeners.delete(l); removeEventListener('hashchange', l) }
}

export function useSelection(): [Sel, (patch: Partial<Sel>) => void, () => void] {
  const sel = useSyncExternalStore(subscribe, read)
  const set = useCallback((patch: Partial<Sel>) => { location.hash = serialize({ ...read(), ...patch }); emit() }, [])
  /** Reset clears the selection (season, Saturday chip); the tab and the view settings stay. */
  const reset = useCallback(() => { const c = read(); location.hash = serialize({ ...c, season: null, weekday: 'both' }); emit() }, [])
  return [sel, set, reset]
}
