// Every figure the page shows. Pure functions over the strike rows; no drawing here.

/** The seven phases of flight, in flight order. */
export const PHASES = ["Parked", "Taxi", "Take-off run", "Climb", "Descent", "Approach", "Landing Roll"] as const;
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export interface Strike { airport: string; year: number; month: number; day: number; phase: string }

/** Airports that opened after the file starts: their record begins with their first strike (data abstraction I7). */
const OPENED_LATER = new Set(["DENVER INTL AIRPORT"]);
/** Strikes dated before this airport took airline flights probably belong to the city's former field (data abstraction I2). */
const FLAGGED: Record<string, string> = { "AUSTIN-BERGSTROM INTL": "23 May 1999" };
export const airlineFlightsFrom = (airport: string) => FLAGGED[airport] ?? null;

/** Months are counted on one line, so that a record is a simple interval. */
const index = (year: number, month: number) => year * 12 + month - 1;
export interface Span { start: number; end: number; endDay: number }

/** The stretch of months an airport is on record: from the file's first month (or its opening) to the file's last. */
export function span(rows: Strike[], airport: string): Span {
  let first = Infinity, own = Infinity, end = -Infinity, endDay = 0;
  for (const r of rows) {
    const i = index(r.year, r.month);
    first = Math.min(first, i);
    if (r.airport === airport) own = Math.min(own, i);
    if (i > end) { end = i; endDay = r.day; }
    else if (i === end) endDay = Math.max(endDay, r.day);
  }
  return { start: OPENED_LATER.has(airport) ? own : first, end, endDay };
}

export const onRecord = (s: Span, year: number, month: number) => index(year, month) >= s.start && index(year, month) <= s.end;

export function yearsOf(s: Span): number[] {
  const first = Math.floor(s.start / 12), last = Math.floor(s.end / 12);
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}

/** The day the record stops inside this month, or null when the whole month is on record. */
export function cutOff(s: Span, year: number, month: number): number | null {
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return index(year, month) === s.end && s.endDay < days ? s.endDay : null;
}

export interface Month { month: number; strikes: number; years: number; perYear: number }

/** The airport's strikes, or those in one phase. The record's span is always read from all rows. */
const counted = (r: Strike, airport: string, phase: string | null) => r.airport === airport && (phase === null || r.phase === phase);

/** Strikes per calendar month, per year that month is on record. */
export function months(rows: Strike[], airport: string, phase: string | null = null): Month[] {
  const s = span(rows, airport);
  const n = new Array<number>(12).fill(0);
  for (const r of rows) if (counted(r, airport, phase)) n[r.month - 1]++;
  return n.map((strikes, i) => {
    const month = i + 1;
    const years = yearsOf(s).filter((y) => onRecord(s, y, month)).length;
    return { month, strikes, years, perYear: years ? strikes / years : 0 };
  });
}

export interface Cell { year: number; month: number; strikes: number; cutOff: number | null }

/** One cell per year and month on record, zeros included; a month outside the record has no cell. */
export function cells(rows: Strike[], airport: string, phase: string | null = null): { years: number[]; cells: Cell[]; max: number } {
  const s = span(rows, airport);
  const n = new Map<number, number>();
  for (const r of rows) if (counted(r, airport, phase)) n.set(index(r.year, r.month), (n.get(index(r.year, r.month)) ?? 0) + 1);
  const years = yearsOf(s);
  const out: Cell[] = [];
  for (const year of years)
    for (let month = 1; month <= 12; month++)
      if (onRecord(s, year, month)) out.push({ year, month, strikes: n.get(index(year, month)) ?? 0, cutOff: cutOff(s, year, month) });
  return { years, cells: out, max: Math.max(0, ...out.map((c) => c.strikes)) };
}

export interface Phase { phase: string; strikes: number; share: number; monthStrikes: number | null; monthShare: number | null }

/** Strikes per phase over the whole record and, when a month is chosen, in that month over all years. */
export function phases(rows: Strike[], airport: string, month: number | null = null): Phase[] {
  const own = rows.filter((r) => r.airport === airport);
  const inMonth = month === null ? [] : own.filter((r) => r.month === month);
  return PHASES.map((phase) => {
    const strikes = own.filter((r) => r.phase === phase).length;
    const monthStrikes = month === null ? null : inMonth.filter((r) => r.phase === phase).length;
    return {
      phase, strikes, share: own.length ? strikes / own.length : 0,
      monthStrikes, monthShare: monthStrikes === null || !inMonth.length ? null : monthStrikes / inMonth.length,
    };
  });
}

/** The end of the share axis: the largest share of the year or of any single month, so choosing a month moves no axis. */
export function shareMax(rows: Strike[], airport: string): number {
  let max = 0;
  for (let month = 1; month <= 12; month++)
    for (const p of phases(rows, airport, month)) max = Math.max(max, p.share, p.monthShare ?? 0);
  return max;
}
