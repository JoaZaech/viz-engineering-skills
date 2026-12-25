// Independent reference implementation of the Q1 (target animals) numbers,
// written from the definitions and the abstraction docs, not from the app.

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

export interface Animal {
  name: string;
  identified: boolean;
  strikes: number;
  damaging: number;
  share: number | null;
  minor: number;
  substantial: number;
  unstated: number;
  sizes: string[];
}

export interface Ranking {
  named: Animal[];
  others: Animal[];
  unidentified: Animal[];
  namedDamaging: number;
  unidentifiedDamaging: number;
  years: [number, number];
}

export interface TopTarget {
  name: string;
  damaging: number;
  tied: number;
}

const UNIDENTIFIED = new Map<string, string>([
  ["Unknown bird - small", "Unidentified small bird"],
  ["Unknown bird - medium", "Unidentified medium bird"],
  ["Unknown bird - large", "Unidentified large bird"],
  ["Unknown bird or bat", "Unidentified bird or bat"],
]);

const SIZE_ORDER = ["Small", "Medium", "Large"];
const SHORTLIST = 10;

function emptyAnimal(name: string, identified: boolean): Animal {
  return {
    name,
    identified,
    strikes: 0,
    damaging: 0,
    share: null,
    minor: 0,
    substantial: 0,
    unstated: 0,
    sizes: [],
  };
}

// Damaging strikes descending, then share descending (no share last), then name.
function order(a: Animal, b: Animal): number {
  return (
    b.damaging - a.damaging ||
    (b.share ?? -1) - (a.share ?? -1) ||
    a.name.localeCompare(b.name, "en")
  );
}

export function animals(rows: readonly Row[]): Animal[] {
  const byName = new Map<string, Animal>();
  for (const name of UNIDENTIFIED.values()) byName.set(name, emptyAnimal(name, false));

  for (const row of rows) {
    const identified = !row.species.startsWith("Unknown");
    const name = UNIDENTIFIED.get(row.species) ?? row.species;
    let animal = byName.get(name);
    if (!animal) {
      animal = emptyAnimal(name, identified);
      byName.set(name, animal);
    }
    animal.strikes += 1;
    if (row.damage !== "None") {
      animal.damaging += 1;
      if (row.damage === "Minor") animal.minor += 1;
      else if (row.damage === "Substantial") animal.substantial += 1;
      else animal.unstated += 1;
    }
    if (!animal.sizes.includes(row.size)) animal.sizes.push(row.size);
  }

  const list = [...byName.values()];
  for (const animal of list) {
    animal.share = animal.strikes === 0 ? null : animal.damaging / animal.strikes;
    animal.sizes.sort((a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b));
  }
  return list.sort(order);
}

export function ranking(rows: readonly Row[]): Ranking {
  const all = animals(rows);
  const identified = all.filter((a) => a.identified);
  const unidentified = all.filter((a) => !a.identified);
  const named = identified.filter((a) => a.damaging > 0).slice(0, SHORTLIST);
  const others = identified.filter((a) => !named.includes(a));
  const sum = (list: Animal[]) => list.reduce((total, a) => total + a.damaging, 0);

  let first = Infinity;
  let last = -Infinity;
  for (const row of rows) {
    first = Math.min(first, row.year);
    last = Math.max(last, row.year);
  }

  return {
    named,
    others,
    unidentified,
    namedDamaging: sum(identified),
    unidentifiedDamaging: sum(unidentified),
    years: [first, last],
  };
}

export function topTarget(rows: readonly Row[], airport: string): TopTarget | null {
  const chosen = airport === "" ? rows : rows.filter((r) => r.airport === airport);
  const { named } = ranking(chosen);
  if (named.length === 0) return null;
  const top = named[0];
  return {
    name: top.name,
    damaging: top.damaging,
    tied: named.slice(1).filter((a) => a.damaging === top.damaging).length,
  };
}
