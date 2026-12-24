// One axis for every chart: ticks, gridlines, zero line, and on request the gestures that rescale it.
import * as d3 from "d3";
import { clamped, stretched, zoomed, type Domain } from "./rules";

export interface AxisSpec {
  id: string;              // axes with the same id share one scale, across panels too
  side: "left" | "bottom";
  base: Domain;            // the full range, from the data; milliseconds for time
  range: [number, number]; // pixels along the axis
  cross: [number, number]; // pixels the gridlines run across: x from-to for left, y from-to for bottom
  zero?: boolean;          // bars and areas: zero stays put while the axis is stretched
  time?: boolean;
  format?: (v: number) => string;
  ticks?: number;
  key?: string;            // only when one chart draws the same id twice
  zoom?: boolean;          // the task needs a closer look here (dense marks, a long series); never for lengths from zero
}
export type Scale = d3.ScaleContinuousNumeric<number, number>;
export type Svg = d3.Selection<SVGSVGElement, unknown, null, undefined>;

export interface Ranges {
  get: (id: string) => Domain | undefined;
  /** `follow`: the change follows the pointer, so it is drawn at once. Otherwise the marks travel. */
  set: (id: string, d: Domain | null, zero: boolean, follow?: boolean) => void;
  tip: (text: string | null, at?: MouseEvent) => void;
  drawn: (axis: SVGGElement, id: string) => void;
}

const plain = (v: number) => d3.format(",~r")(Number(v.toPrecision(12))).replace("-", "−");
const calendar = (v: number) => {
  const d = new Date(v);
  return d3.utcFormat(d.getUTCDate() > 1 ? "%-d %b" : d.getUTCMonth() ? "%b" : "%Y")(d);
};

/** The one <svg> of a panel. */
export const svgIn = (box: { el: HTMLElement; width: number; height: number }, label: string): Svg =>
  d3.select(box.el).selectAll<SVGSVGElement, null>("svg").data([null]).join("svg")
    .attr("width", box.width).attr("height", box.height).attr("role", "group").attr("aria-label", label) as unknown as Svg;

let clips = 0;
/** A group for the marks, cut off at the plot's edges, so a stretched axis never pushes marks over the labels. */
export function plot(svg: Svg, name: string, [x0, x1]: [number, number], [y0, y1]: [number, number]) {
  // clip names are the document's: one per svg, so two panels, or one chart shown twice, never share a cut
  const node = svg.node() as Element & { kitClip?: number };
  const id = `k-clip-${(node.kitClip ??= ++clips)}-${name}`;
  svg.selectAll(`#${id}`).data([null]).join("clipPath").attr("id", id).selectAll("rect").data([null]).join("rect")
    .attr("x", x0).attr("y", y0).attr("width", Math.max(0, x1 - x0)).attr("height", Math.max(0, y1 - y0));
  return svg.selectAll<SVGGElement, null>(`g.${name}`).data([null]).join("g").attr("class", name).attr("clip-path", `url(#${id})`);
}

export function drawAxis(svg: Svg, a: AxisSpec, ranges: Ranges): Scale {
  const left = a.side === "left", length = Math.abs(a.range[1] - a.range[0]);
  const n = Math.max(2, Math.min(a.ticks ?? 5, Math.floor(length / (left ? 24 : a.time ? 56 : 36)))); // labels need room
  const make = () => (a.time ? d3.scaleUtc() : d3.scaleLinear()) as unknown as Scale;
  const full = make().domain(a.base).range(a.range);
  if (!a.time) {
    // Round ends, except next to zero: a value of −1 must not open an empty half below the axis.
    const [lo, hi] = a.base, size = hi - lo;
    full.nice(Math.max(n, 5)); // the range must not widen just because few labels fit
    const [nlo, nhi] = full.domain().map(Number);
    full.domain([lo < 0 && -lo < 0.04 * size ? lo : nlo, hi > 0 && hi < 0.04 * size ? hi : nhi]);
  }
  const base = full.domain().map(Number) as Domain;
  const domain = (a.zoom && ranges.get(a.id)) || base;
  const scale = make().domain(domain).range(a.range);
  const ticks = scale.ticks(n).map(Number);
  const format = a.format ?? (a.time ? calendar : plain);

  const name = `k-axis-${a.id}-${a.key ?? a.side}`;
  const g = svg.selectAll<SVGGElement, null>(`g.${name}`).data([null])
    .join((enter) => enter.insert("g", ":first-child").attr("class", `k-axis ${name}`));
  ranges.drawn(g.node()!, a.id);
  const at = (v: number) => (left ? `translate(0,${scale(v)})` : `translate(${scale(v)},0)`);
  const [c0, c1] = a.cross;
  const tick = g.selectAll<SVGGElement, number>("g.tick").data(ticks, String).join((enter) => {
    const t = enter.append("g").attr("class", "tick");
    t.append("line");
    t.append("text");
    return t;
  }).attr("transform", at);
  const lines = tick.select("line").attr("class", (v) => (a.zero && v === 0 ? "zero" : "gridline"));
  // Whole years are named in the middle of their year. Otherwise the first tick carries the year, unless the next one is a year.
  const years = !!a.time && ticks.every((v) => calendar(v).length === 4);
  const text = tick.select("text").text((v, i) => (a.time && !a.format && !years && i === 0 && calendar(v).length !== 4 && !(ticks.length > 1 && calendar(ticks[1]).length === 4) ? `${calendar(v)} ${d3.utcFormat("%Y")(new Date(v))}` : format(v)));
  if (left) {
    lines.attr("x1", c0).attr("x2", c1);
    text.attr("x", c0 - 10).attr("dy", ".35em").attr("text-anchor", "end");
  } else {
    lines.attr("y1", c0).attr("y2", c1);
    const middle = (v: number) => (years ? (scale(d3.utcMonth.offset(new Date(v), 6)) as number) - scale(v) : 0);
    text.attr("y", c1 + 18).attr("text-anchor", "middle").attr("x", middle)
      .attr("display", (v) => (scale(v) + middle(v) > Math.max(...a.range) ? "none" : null));
  }

  if (!a.zoom) return scale;

  // The strip under the tick labels takes the gestures. It is one node for good, so a drag survives each redraw.
  const [r0, r1] = [Math.min(...a.range), Math.max(...a.range)];
  const box = left ? { x: c0 - 46, y: r0, width: 44, height: r1 - r0 } : { x: r0, y: c1 + 3, width: r1 - r0, height: 24 };
  const strip = g.selectAll<SVGRectElement, null>("rect.strip").data([null]).join("rect").attr("class", `strip ${left ? "v" : "h"}`)
    .attr("rx", 4).attr("tabindex", 0).attr("role", "slider").attr("aria-label", "Axis scale")
    .attr("aria-valuemin", base[0]).attr("aria-valuemax", base[1]).attr("aria-valuenow", domain[1])
    .attr("aria-valuetext", `${format(domain[0])} to ${format(domain[1])}`);
  for (const [k, v] of Object.entries(box)) strip.attr(k, v);
  const grip = g.selectAll<SVGPathElement, null>("path.grip").data([null]).join("path").attr("class", "grip");
  grip.attr("d", "M-3,-3L0,-6L3,-3M0,-6V6M-3,3L0,6L3,3")
    .attr("transform", left ? `translate(${c0 - 5},${r0 + 8})` : `translate(${a.range[1] + (a.range[1] > a.range[0] ? 26 : -26)},${c1 + 14}) rotate(90)`);
  const brush = g.selectAll<SVGRectElement, null>("rect.brush").data([null]).join("rect").attr("class", "brush").attr("width", 0);

  const zero = !!a.zero, still = scale(0);
  const pos = (e: MouseEvent) => d3.pointer(e, svg.node())[left ? 1 : 0];
  const zoom = (k: number, px: number) =>
    ranges.set(a.id, zero ? stretched(domain, base, k, 0) : zoomed(domain, base, k, Number(scale.invert(px))), zero, true);
  strip.on("pointerdown", (e: PointerEvent) => {
    e.preventDefault();
    const from = pos(e), node = strip.node()!;
    node.setPointerCapture(e.pointerId);
    const reach = Math.abs(from - still) < 12 ? (from < still ? -12 : 12) : from - still;
    strip.on("pointermove", (m: PointerEvent) => {
      const to = pos(m);
      if (zero) {
        const now = to - still;
        if (now * reach > 0 && Math.abs(now) > 4) ranges.set(a.id, stretched(domain, base, reach / now, 0), true, true);
      } else {
        const [p, q] = [Math.max(r0, Math.min(from, to)), Math.min(r1, Math.max(from, to))];
        if (left) brush.attr("x", c0).attr("width", c1 - c0).attr("y", p).attr("height", Math.max(0, q - p));
        else brush.attr("y", c0).attr("height", c1 - c0).attr("x", p).attr("width", Math.max(0, q - p));
      }
    }).on("pointerup pointercancel", (u: PointerEvent) => {
      strip.on("pointermove", hint).on("pointerup pointercancel", null);
      brush.attr("width", 0);
      const to = pos(u);
      if (!zero && u.type === "pointerup" && Math.abs(to - from) > 8)
        ranges.set(a.id, clamped([Number(scale.invert(from)), Number(scale.invert(to))], base), false);
    });
  });
  const hint = (e: PointerEvent) => ranges.tip(zero ? "Rescale" : "Zoom", e);
  if (!strip.on("pointermove")) strip.on("pointermove", hint);
  strip.on("pointerleave", () => ranges.tip(null))
    .on("dblclick", () => ranges.set(a.id, null, zero))
    .on("wheel", (e: WheelEvent) => { e.preventDefault(); zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004), pos(e)); }, { passive: false })
    .on("keydown", (e: KeyboardEvent) => {
      const k = { ArrowUp: 0.8, ArrowRight: 0.8, ArrowDown: 1.25, ArrowLeft: 1.25 }[e.key];
      if (k) zoom(k, (r0 + r1) / 2);
      else if (e.key === "Home") ranges.set(a.id, null, zero);
      else return;
      e.preventDefault();
    });
  return scale;
}
