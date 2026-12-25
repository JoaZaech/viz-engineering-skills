// The figures the menu carries. They read the same definitions the charts do.
import { ranking, type Strike as AnimalStrike } from "./ranking";
import { MONTHS, months, phases, type Strike as TimeStrike } from "./strikes";

/** The first named animal by damaging strikes and how many others tie with it; `airport` "" means all airports. */
export function topTarget(rows: (AnimalStrike & { airport: string })[], airport: string) {
  const { named } = ranking(airport ? rows.filter((r) => r.airport === airport) : rows);
  const first = named[0];
  return first ? { name: first.name, damaging: first.damaging, tied: named.filter((a) => a.damaging === first.damaging).length - 1 } : null;
}

const listed = (names: string[], noun: string) => (names.length > 2 ? `${names.length} ${noun}` : names.join(", "));

/** The airport's busiest calendar month(s) by strikes per year, and its busiest phase(s) with their share. */
export function peaks(rows: TimeStrike[], airport: string) {
  const byMonth = months(rows, airport), byPhase = phases(rows, airport);
  const rate = Math.max(...byMonth.map((m) => m.perYear)), most = Math.max(...byPhase.map((p) => p.strikes));
  if (!most) return null;
  const top = byPhase.filter((p) => p.strikes === most);
  return {
    months: listed(byMonth.filter((m) => m.perYear === rate).map((m) => MONTHS[m.month - 1]), "months"),
    perYear: rate,
    phases: listed(top.map((p) => p.phase), "phases"),
    share: top[0].share,
  };
}
