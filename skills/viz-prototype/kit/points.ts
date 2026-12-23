// Many small marks: the pointer takes the nearest one, the arrow keys walk through them, a click selects.
import * as d3 from "d3";
import type { Ui } from "./kit";

export interface PointSpec<T> {
  items: T[];                        // in reading order, only what is shown
  id: (d: T) => string;
  at: (d: T) => [number, number];    // the drawn position
  text: (d: T) => string | string[][]; // the hover: one name, or a table with its heading row
  plot: [x0: number, y0: number, x1: number, y1: number];
  choose?: (id: string) => void;     // what a click does; ui.select unless given, e.g. ui.pick
}
const REACH = 18; // px around the pointer

/** Lays one transparent surface over the marks of a plot and handles hover, click and keyboard for all of them. */
export function points<T>(marks: d3.Selection<SVGGElement, any, any, any>, { items, id, at, text, plot: [x0, y0, x1, y1], choose }: PointSpec<T>, selected: string | null, ui: Ui) {
  const seen = items.filter((d) => { const [x, y] = at(d); return x >= x0 && x <= x1 && y >= y0 && y <= y1; });
  const find = (e: MouseEvent) => {
    const [px, py] = d3.pointer(e, marks.node());
    const far = (d: T) => Math.hypot(at(d)[0] - px, at(d)[1] - py);
    const d = d3.least(seen, far);
    return d && far(d) <= REACH ? d : null;
  };
  const surface = marks.selectAll<SVGRectElement, null>("rect.k-points").data([null]).join("rect").attr("class", "k-points").attr("fill", "transparent")
    .attr("x", x0).attr("y", y0).attr("width", Math.max(0, x1 - x0)).attr("height", Math.max(0, y1 - y0)).raise()
    .attr("tabindex", 0).attr("role", "listbox").attr("aria-label", `${seen.length} items, arrow keys to walk through them, Enter to select`);
  const tell = (d: T) => {
    const box = marks.node()!.ownerSVGElement!.getBoundingClientRect(), [x, y] = at(d);
    ui.echo(id(d));
    ui.tip(text(d), { clientX: box.left + x, clientY: box.top + y });
  };
  let current = seen.findIndex((d) => id(d) === selected);
  surface.on("pointermove", (e: PointerEvent) => {
    const d = find(e);
    surface.style("cursor", d ? "pointer" : "default");
    ui.echo(d ? id(d) : null);
    ui.tip(d && text(d), e);
  }).on("pointerleave blur", () => { ui.echo(null); ui.tip(null); })
    .on("click", (e: MouseEvent) => { const d = find(e); if (d) (choose ?? ui.select)(id(d)); })
    .on("keydown", (e: KeyboardEvent) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step && seen.length) { current = Math.max(0, Math.min(seen.length - 1, current + step)); tell(seen[current]); }
      else if (e.key === "Enter" && seen[current]) (choose ?? ui.select)(id(seen[current]));
      else return;
      e.preventDefault();
    });
}
