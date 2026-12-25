// Strikes by month and year: a numbered heat table whose column headers are the month labels of both charts.
import * as d3 from "d3";
import { svgIn, type PanelBox, type Ui } from "../../../kit/kit";
import { SELECTED, count } from "../../../shared";
import { MONTHS, MONTHS_LONG, type Cell } from "../model/strikes";
import { button, monthBand, monthId, LEFT } from "./frame";
import { cellText, strikesRamp } from "./ramp";

const HEAD = 24;
const when = (c: Cell) => `${MONTHS_LONG[c.month - 1]} ${c.year}${c.cutOff === null ? "" : `, to ${c.cutOff} ${MONTHS[c.month - 1]}`}`;

export function drawYears(box: PanelBox, data: { years: number[]; cells: Cell[]; max: number }, selected: number | null, ui: Ui) {
  const svg = svgIn(box, "Strikes by month and year");
  const top = HEAD + 3, bottom = box.height - 4;
  const x = monthBand(box.width), step = x.step();
  const y = d3.scaleBand<number>().domain(data.years).range([top, bottom]);
  const color = strikesRamp(data.max);
  const height = Math.max(1, y.step() - 1.5);

  svg.selectAll<SVGTextElement, number>("text.year").data(data.years, (d) => d).join("text").attr("class", "tick year")
    .attr("x", LEFT - 10).attr("y", (d) => y(d)! + height / 2).attr("dy", ".35em").attr("text-anchor", "end").text(String);

  const column = svg.selectAll<SVGGElement, number>("g.col").data(d3.range(1, 13), (d) => d).join((enter) => {
    const g = enter.append("g").attr("class", "col");
    g.append("rect").attr("class", "band").attr("fill", "transparent");
    const head = g.append("g").attr("class", "head");
    head.append("rect").attr("fill", "transparent");
    head.append("text").attr("text-anchor", "middle").attr("dy", ".35em");
    return g;
  }).attr("data-item", monthId);
  column.select("rect.band").attr("x", (m) => x(m)!).attr("width", step).attr("y", 0).attr("height", box.height);

  const head = column.select<SVGGElement>("g.head").datum((m) => m);
  head.select("rect").attr("x", (m) => x(m)!).attr("width", step).attr("y", 0).attr("height", HEAD);
  head.select("text").attr("x", (m) => x(m)! + step / 2).attr("y", HEAD / 2)
    .style("fill", "var(--head)").style("font-weight", (m) => (m === selected ? 600 : 400)).text((m) => MONTHS[m - 1]);
  button(head, (m) => MONTHS_LONG[m - 1], (m) => m === selected, (m) => ui.select(String(m)));
  head.on("pointerenter", (_, m) => ui.echo(monthId(m))).on("pointerleave", () => ui.echo(null));

  const cell = column.selectAll<SVGGElement, Cell>("g.cell").data((m) => data.cells.filter((c) => c.month === m), (c) => c.year).join((enter) => {
    const g = enter.append("g").attr("class", "cell");
    g.append("rect");
    g.append("text").attr("text-anchor", "middle").attr("dy", ".35em");
    return g;
  });
  cell.select("rect").attr("x", (c) => x(c.month)! + 2).attr("width", Math.max(1, step - 4))
    .attr("y", (c) => y(c.year)!).attr("height", height).attr("fill", (c) => color(c.strikes));
  cell.select("text").attr("x", (c) => x(c.month)! + step / 2).attr("y", (c) => y(c.year)! + height / 2)
    .style("fill", (c) => cellText(color(c.strikes))).text((c) => (c.strikes ? count(c.strikes) : ""));
  cell.on("pointermove", (e: PointerEvent, c) => {
    ui.echo(monthId(c.month));
    ui.tip([["Month", "Strikes"], [when(c), count(c.strikes)]], e);
  }).on("pointerleave", () => { ui.echo(null); ui.tip(null); });

  // the chosen month: an outline outside the cells, one surface pixel away from them
  svg.selectAll<SVGRectElement, number>("rect.chosen").data(selected === null ? [] : [selected]).join("rect").attr("class", "chosen")
    .attr("x", (m) => x(m)!).attr("width", step).attr("y", top - 2).attr("height", y.step() * data.years.length + 2.5)
    .attr("fill", "none").attr("stroke", SELECTED).attr("stroke-width", 2).attr("pointer-events", "none").raise();
}
