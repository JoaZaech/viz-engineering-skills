// Strikes per year by month: one named column per calendar month, the busiest in the darker slate.
import * as d3 from "d3";
import { plot, svgIn, type PanelBox, type Ui } from "../../../kit/kit";
import { SELECTED, VARS, count, perYear } from "../../../shared";
import { MONTHS, MONTHS_LONG, type Month } from "../../../metrics/strikes";
import { button, monthBand, monthId, LEFT, RIGHT } from "./frame";

export function drawMonths(box: PanelBox, data: Month[], selected: number | null, ui: Ui) {
  const svg = svgIn(box, "Strikes per year by month");
  const top = 22, bottom = box.height - 24; // the month names stand under the columns
  const most = d3.max(data, (d) => d.perYear) || 0;
  const x = monthBand(box.width), step = x.step();
  const y = ui.axis(svg, {
    id: "rate", side: "left", zero: true,
    base: [0, d3.max(data, (d) => d.perYear) || 1], range: [bottom, top], cross: [LEFT, box.width - RIGHT],
  });
  const marks = plot(svg, "marks", [LEFT, box.width - RIGHT], [0, box.height]);
  const g = marks.selectAll<SVGGElement, Month>("g.month").data(data, (d) => d.month).join((enter) => {
    const g = enter.append("g").attr("class", "month");
    g.append("rect").attr("class", "hit").attr("fill", "transparent");
    g.append("g").append("rect").attr("class", "bar");
    g.append("text").attr("class", "value").attr("text-anchor", "middle");
    g.append("text").attr("class", "name").attr("text-anchor", "middle");
    return g;
  }).attr("data-item", (d) => monthId(d.month));

  g.select("rect.hit").attr("x", (d) => x(d.month)!).attr("width", step).attr("y", 0).attr("height", box.height);
  g.select("rect.bar")
    .attr("x", (d) => x(d.month)! + step * 0.18).attr("width", step * 0.64)
    .attr("y", (d) => y(d.perYear)).attr("height", (d) => y(0) - y(d.perYear))
    .attr("fill", (d) => (d.month === selected ? SELECTED : most && d.perYear === most ? VARS.peak.color : VARS.strikes.color));
  g.select("text.value").attr("x", (d) => x(d.month)! + step / 2).attr("y", (d) => y(d.perYear) - 6).text((d) => perYear(d.perYear));
  g.select("text.name").attr("x", (d) => x(d.month)! + step / 2).attr("y", bottom + 17).style("fill", "var(--head)")
    .style("font-weight", (d) => (d.month === selected ? 600 : 400)).text((d) => MONTHS[d.month - 1]);

  button(g, (d) => `${MONTHS_LONG[d.month - 1]}: ${perYear(d.perYear)} strikes per year`, (d) => d.month === selected, (d) => ui.select(String(d.month)));
  g.on("pointermove", (e: PointerEvent, d) => {
    ui.echo(monthId(d.month));
    ui.tip([["Month", "Per year", "Strikes", "Years"], [MONTHS_LONG[d.month - 1], perYear(d.perYear), count(d.strikes), String(d.years)]], e);
  }).on("pointerleave", () => { ui.echo(null); ui.tip(null); });
}
