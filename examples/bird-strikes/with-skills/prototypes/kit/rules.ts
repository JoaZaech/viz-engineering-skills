// The standard control vocabulary and the layout check. Pure, so it is tested without a browser (tests/kit.test.ts).

/** What a control changes. The id fixes its label, so the same thing has the same name on every page. */
export type ControlId = "period" | "interval" | "show" | "limit";

export const LABELS: Record<ControlId, string> = {
  period: "Period",     // which stretch of time
  interval: "Interval", // how finely time is cut: Day, Week, Month, Year
  show: "Show",         // which subset or measure
  limit: "Limit",       // a numeric threshold the question itself names
};
export const ORDER = Object.keys(LABELS) as ControlId[];
export const MAX_CONTROLS = 2;
export const MAX_SEGMENTS = 5;

export interface Choice { id: Exclude<ControlId, "limit">; options: { value: string; label: string }[]; initial: string }
export interface Limit { id: "limit"; min: number; max: number; step: number; initial: number; format: (v: number) => string; onPlot?: boolean } // onPlot: ui.limit draws it, no slider
export type Control = Choice | Limit;

export const widgetFor = (c: Control) =>
  c.id === "limit" ? "slider" : c.options.length <= MAX_SEGMENTS ? "segments" : "select";

/** Controls in their fixed order. Throws when a page asks for more, or other, than the standard allows. */
export function checked(controls: Control[]): Control[] {
  if (controls.length > MAX_CONTROLS) throw new Error(`kit: ${controls.length} controls, at most ${MAX_CONTROLS}. Cut one.`);
  if (new Set(controls.map((c) => c.id)).size < controls.length) throw new Error("kit: the same control twice");
  for (const c of controls) {
    if (!ORDER.includes(c.id)) throw new Error(`kit: unknown control "${c.id}"`);
    if (c.id === "limit") {
      if (c.initial < c.min || c.initial > c.max) throw new Error("kit: limit starts outside its range");
      continue;
    }
    if (c.options.length < 2) throw new Error(`kit: "${c.id}" needs two options or more`);
    if (!c.options.some((o) => o.value === c.initial)) throw new Error(`kit: "${c.id}" starts on an option it does not have`);
  }
  return [...controls].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
}

/** The page below its title, as CSS grid areas: every chart by its panel id, and `kpis` or `legend` where the question wants them. */
export interface Layout { areas: string[]; columns: string; rows: string }

export const MAX_KPIS = 4;
export const MAX_SERIES = 6; // colours that mean something

/** The layout, once it places every panel, nothing unknown, and each part as a rectangle. */
export function placed(layout: Layout, panels: string[], parts: string[] = []): Layout {
  const grid = layout.areas.map((row) => row.trim().split(/\s+/));
  if (new Set(grid.map((row) => row.length)).size !== 1) throw new Error("kit: layout rows have different numbers of cells");
  const names = new Set(grid.flat().filter((n) => n !== "."));
  for (const n of names) {
    if (![...panels, ...parts].includes(n)) throw new Error(`kit: layout places "${n}", which the page does not have`);
    const cells = grid.flatMap((row, y) => row.flatMap((c, x) => (c === n ? [[x, y]] : [])));
    const span = (i: number) => Math.max(...cells.map((c) => c[i])) - Math.min(...cells.map((c) => c[i])) + 1;
    if (span(0) * span(1) !== cells.length) throw new Error(`kit: "${n}" is not a rectangle in the layout`);
  }
  const missing = panels.filter((n) => !names.has(n));
  if (missing.length) throw new Error(`kit: layout leaves out ${missing.join(", ")}`);
  return layout;
}

/** The hidden set after a click on a legend entry. The last entry still shown stays on, so a page is never empty. */
export function toggled(hidden: ReadonlySet<string>, id: string, all: string[]): ReadonlySet<string> {
  const next = new Set(hidden);
  if (!next.delete(id)) next.add(id);
  return next.size < all.length ? next : hidden;
}

/** People compare about five things at once: a sixth pick takes the place of the oldest. */
export const MAX_PICKED = 5;
export function chosen(picked: ReadonlySet<string>, id: string): ReadonlySet<string> {
  const next = new Set(picked);
  if (!next.delete(id)) next.add(id);
  return new Set([...next].slice(-MAX_PICKED));
}

export type Domain = [number, number];
const ZOOM = { most: 0.02, least: 3 }; // how far a rescaled axis may go, relative to its full range

/** An axis with a fixed point (zero for bars): both ends move, the fixed point stays under the same pixel. */
export function stretched([lo, hi]: Domain, base: Domain, k: number, anchor: number): Domain {
  const size = base[1] - base[0], now = (hi - lo) / size;
  const f = Math.min(ZOOM.least / now, Math.max(ZOOM.most / now, k));
  return [anchor + (lo - anchor) * f, anchor + (hi - anchor) * f];
}

/** A free axis (time): zoom around `at`, never beyond the data. */
export function zoomed([lo, hi]: Domain, base: Domain, k: number, at: number): Domain {
  const size = Math.max(base[1] - base[0], 1e-9), f = Math.max((ZOOM.most * size) / (hi - lo), k);
  return clamped([at - (at - lo) * f, at + (hi - at) * f], base);
}

export function clamped([a, b]: Domain, base: Domain): Domain {
  const lo = Math.max(base[0], Math.min(a, b)), hi = Math.min(base[1], Math.max(a, b));
  return hi > lo ? [lo, hi] : base;
}
