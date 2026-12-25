// Every figure on the page: strike rows grouped by animal, ranked by the damage they do.

export interface Strike { species: string; damage: string; size: string; year: number }

export interface Animal {
  name: string;
  identified: boolean;
  strikes: number;
  damaging: number;      // strikes whose damage field is anything but "None"
  share: number | null;  // damaging / strikes; null with no strike
  minor: number;
  substantial: number;
  unstated: number;      // damaged, level not stated (Medium, C, B)
  sizes: string[];       // size classes reported for it, small to large
}

export interface Ranking {
  named: Animal[];          // the short list: named animals with damage, most first
  others: Animal[];         // every other named animal
  unidentified: Animal[];   // the four values that name no animal, always all of them
  namedDamaging: number;    // over all named animals, the listed ones and the others
  unidentifiedDamaging: number;
  years: [number, number];
}

export const SHORTLIST = 10;
const SIZES = ["Small", "Medium", "Large"];
const UNIDENTIFIED: Record<string, string> = {
  "Unknown bird - small": "Unidentified small bird",
  "Unknown bird - medium": "Unidentified medium bird",
  "Unknown bird - large": "Unidentified large bird",
  "Unknown bird or bat": "Unidentified bird or bat",
};

/** Damaging strikes first; ties by share, then name. */
export const byDamage = (a: Animal, b: Animal) =>
  b.damaging - a.damaging || (b.share ?? 0) - (a.share ?? 0) || a.name.localeCompare(b.name);

export function animals(rows: Strike[]): Animal[] {
  const empty = (name: string, identified: boolean): Animal =>
    ({ name, identified, strikes: 0, damaging: 0, share: null, minor: 0, substantial: 0, unstated: 0, sizes: [] });
  const all = new Map<string, Animal>(Object.values(UNIDENTIFIED).map((n) => [n, empty(n, false)]));
  for (const r of rows) {
    const identified = !r.species.startsWith("Unknown");
    const name = identified ? r.species : (UNIDENTIFIED[r.species] ?? r.species);
    let a = all.get(name);
    if (!a) all.set(name, (a = empty(name, identified)));
    a.strikes++;
    if (!a.sizes.includes(r.size)) a.sizes.push(r.size);
    if (r.damage === "None") continue;
    a.damaging++;
    if (r.damage === "Minor") a.minor++;
    else if (r.damage === "Substantial") a.substantial++;
    else a.unstated++;
  }
  for (const a of all.values()) {
    a.share = a.strikes ? a.damaging / a.strikes : null;
    a.sizes.sort((x, y) => SIZES.indexOf(x) - SIZES.indexOf(y));
  }
  return [...all.values()];
}

export function ranking(rows: Strike[], top = SHORTLIST): Ranking {
  const all = animals(rows).sort(byDamage);
  const named = all.filter((a) => a.identified);
  const unidentified = all.filter((a) => !a.identified);
  const short = named.filter((a) => a.damaging > 0).slice(0, top);
  const total = (list: Animal[]) => list.reduce((n, a) => n + a.damaging, 0);
  let first = Infinity, last = -Infinity;
  for (const r of rows) { first = Math.min(first, r.year); last = Math.max(last, r.year); }
  return {
    named: short,
    others: named.filter((a) => !short.includes(a)),
    unidentified,
    namedDamaging: total(named),
    unidentifiedDamaging: total(unidentified),
    years: [first, last],
  };
}
