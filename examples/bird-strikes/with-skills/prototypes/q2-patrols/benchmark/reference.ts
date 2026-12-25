// Independent reference implementation of the Q2 (patrol planning) numbers,
// written from the definitions and the abstraction docs, not from the app.
// A month index is year * 12 + month - 1.

export interface Row {
  airport: string;
  year: number;
  month: number;
  day: number;
  phase: string;
  species: string;
  damage: string;
  size: string;
}

export interface Span {
  start: number;
  end: number;
  endDay: number;
}

export interface MonthEntry {
  month: number;
  strikes: number;
  years: number;
  perYear: number;
}

export interface Cell {
  year: number;
  month: number;
  strikes: number;
  cutOff: number | null;
}

export interface Cells {
  years: number[];
  cells: Cell[];
  max: number;
}

export interface PhaseEntry {
  phase: string;
  strikes: number;
  share: number;
  monthStrikes: number | null;
  monthShare: number | null;
}

export interface Peaks {
  months: string;
  perYear: number;
  phases: string;
  share: number;
}

const OPENED_LATER = "DENVER INTL AIRPORT";

const PHASES = [
  "Parked",
  "Taxi",
  "Take-off run",
  "Climb",
  "Descent",
  "Approach",
  "Landing Roll",
];

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const CALENDAR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const indexOf = (year: number, month: number): number => year * 12 + month - 1;

const ofAirport = (rows: readonly Row[], airport: string): Row[] =>
  rows.filter((r) => r.airport === airport);

function daysIn(year: number, month: number): number {
  if (month === 2) {
    const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return leap ? 29 : 28;
  }
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

export function span(rows: readonly Row[], airport: string): Span {
  let start = Infinity;
  let end = -Infinity;
  let endDay = 0;
  for (const row of rows) {
    const index = indexOf(row.year, row.month);
    if (airport !== OPENED_LATER || row.airport === airport) start = Math.min(start, index);
    if (index > end) {
      end = index;
      endDay = row.day;
    } else if (index === end) {
      endDay = Math.max(endDay, row.day);
    }
  }
  return { start, end, endDay };
}

// Every month index the airport is on record, in time order.
function recorded(rows: readonly Row[], airport: string): number[] {
  const { start, end } = span(rows, airport);
  const list: number[] = [];
  if (!Number.isFinite(start) || !Number.isFinite(end)) return list;
  for (let index = start; index <= end; index++) list.push(index);
  return list;
}

export function months(rows: readonly Row[], airport: string): MonthEntry[] {
  const own = ofAirport(rows, airport);
  const record = recorded(rows, airport);
  return CALENDAR.map((month) => {
    const strikes = own.filter((r) => r.month === month).length;
    const years = record.filter((index) => (index % 12) + 1 === month).length;
    return { month, strikes, years, perYear: years === 0 ? 0 : strikes / years };
  });
}

export function cells(rows: readonly Row[], airport: string): Cells {
  const { end, endDay } = span(rows, airport);
  const counts = new Map<number, number>();
  for (const row of ofAirport(rows, airport)) {
    const index = indexOf(row.year, row.month);
    counts.set(index, (counts.get(index) ?? 0) + 1);
  }

  const list: Cell[] = recorded(rows, airport).map((index) => {
    const year = Math.floor(index / 12);
    const month = (index % 12) + 1;
    return {
      year,
      month,
      strikes: counts.get(index) ?? 0,
      cutOff: index === end && endDay < daysIn(year, month) ? endDay : null,
    };
  });

  return {
    years: [...new Set(list.map((c) => c.year))],
    cells: list,
    max: list.reduce((max, c) => Math.max(max, c.strikes), 0),
  };
}

export function phases(
  rows: readonly Row[],
  airport: string,
  month: number | null = null,
): PhaseEntry[] {
  const own = ofAirport(rows, airport);
  const inMonth = month === null ? [] : own.filter((r) => r.month === month);
  return PHASES.map((phase) => {
    const strikes = own.filter((r) => r.phase === phase).length;
    const monthStrikes =
      month === null ? null : inMonth.filter((r) => r.phase === phase).length;
    return {
      phase,
      strikes,
      share: own.length === 0 ? 0 : strikes / own.length,
      monthStrikes,
      monthShare:
        monthStrikes === null || inMonth.length === 0 ? null : monthStrikes / inMonth.length,
    };
  });
}

export function shareMax(rows: readonly Row[], airport: string): number {
  let max = 0;
  for (const month of CALENDAR) {
    for (const entry of phases(rows, airport, month)) {
      max = Math.max(max, entry.share, entry.monthShare ?? 0);
    }
  }
  return max;
}

function label(names: string[], noun: string): string {
  return names.length > 2 ? `${names.length} ${noun}` : names.join(", ");
}

export function peaks(rows: readonly Row[], airport: string): Peaks | null {
  if (ofAirport(rows, airport).length === 0) return null;

  const byMonth = months(rows, airport);
  const perYear = Math.max(...byMonth.map((m) => m.perYear));
  const topMonths = byMonth.filter((m) => m.perYear === perYear).map((m) => MONTHS[m.month - 1]);

  const byPhase = phases(rows, airport);
  const most = Math.max(...byPhase.map((p) => p.strikes));
  const topPhases = byPhase.filter((p) => p.strikes === most);

  return {
    months: label(topMonths, "months"),
    perYear,
    phases: label(topPhases.map((p) => p.phase), "phases"),
    share: topPhases[0].share,
  };
}
