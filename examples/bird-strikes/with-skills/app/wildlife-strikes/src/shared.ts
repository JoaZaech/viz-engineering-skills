// From docs/visualization/shared-encoding.md and colors.md. Questions import this and do not edit it.
import type { Control } from "./kit/rules";

export const VARS = {
  strikes: { label: "Strikes", color: "#8592a0" },
  peak: { label: "Most strikes", color: "#26384a" },
  named: { label: "Named animal", color: "#0072B2" },
  unidentified: { label: "Unidentified", color: "#8c8c8c", fill: "#ececec" }, // outline and pale fill
};
export const SELECTED = "#D55E00";

export const count = (n: number) => n.toLocaleString("en-US");
export const perYear = (n: number) => n.toFixed(1);
export const percent = (share: number) => `${Math.round(share * 100)}%`;

/** The airport dropdown: every airport by name with its strike count, opening on the one with the most. */
export function airportControl(rows: { airport: string }[]): Control {
  const n = new Map<string, number>();
  for (const r of rows) n.set(r.airport, (n.get(r.airport) ?? 0) + 1);
  const names = [...n.keys()].sort((a, b) => a.localeCompare(b));
  return {
    id: "show",
    options: names.map((a) => ({ value: a, label: `${a} (${count(n.get(a)!)})` })),
    initial: names.reduce((best, a) => (n.get(a)! > n.get(best)! ? a : best), names[0] ?? ""),
  };
}
