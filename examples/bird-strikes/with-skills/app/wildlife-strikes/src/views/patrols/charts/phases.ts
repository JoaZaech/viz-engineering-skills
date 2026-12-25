// Share of strikes by phase: one bar per phase in flight order; a chosen month adds a tick and two numbers per row.
// A row is a button: it makes the month charts count that phase alone. Every figure is printed, so there is no hover readout.
import * as d3 from "d3";
import { plot, svgIn, type PanelBox, type Ui } from "../../../kit/kit";
import { SELECTED, VARS, count, percent } from "../../../shared";
import { MONTHS, type Phase } from "../../../metrics/strikes";
import { button } from "./frame";

const LEFT = 12, RIGHT = 16;
/** A share that rounds to nothing but has strikes behind it must not read as none. */
export const share = (p: number) => (p > 0 && p < 0.005 ? "<1%" : percent(p));
/** Right edges of the number columns, from the plot's left edge: share, strikes, month share, month strikes. */
const COLUMNS = [145, 205, 292, 375];

export function drawPhases(box: PanelBox, data: Phase[], max: number, month: number | null, phase: string | null, ui: Ui) {
  const svg = svgIn(box, "Share of strikes by phase");
  const right = box.width - RIGHT, width = right - LEFT;
  const fit = Math.min(1.12, width / COLUMNS[3]);
  const [shareAt, strikesAt, mShareAt, mStrikesAt] = COLUMNS.map((c) => LEFT + c * fit);
  const narrow = fit < 0.95; // month headings break in two
  const top = narrow ? 40 : 30;
  const pitch = Math.min(88, (box.height - top - 28) / data.length);
  const bar = Math.max(6, Math.min(22, pitch - 30));
  const bottom = top + pitch * data.length;

  // every bar carries its own numbers, so the axis needs no gridlines through the text rows
  const x = ui.axis(svg, {
    id: "share", side: "bottom", zero: true, format: percent, ticks: 4,
    base: [0, max || 1], range: [LEFT, right], cross: [bottom, bottom],
  });

  const m = month === null ? "" : MONTHS[month - 1];
  const heads = [
    { id: "share", at: shareAt, lines: ["Share"], key: "bar" },
    { id: "strikes", at: strikesAt, lines: ["Strikes"], key: "" },
    ...(month === null ? [] : [
      { id: "mshare", at: mShareAt, lines: narrow ? [m, "share"] : [`${m} share`], key: "tick" },
      { id: "mstrikes", at: mStrikesAt, lines: narrow ? [m, "strikes"] : [`${m} strikes`], key: "" },
    ]),
  ];
  const head = svg.selectAll<SVGGElement, (typeof heads)[number]>("g.heading").data(heads, (d) => d.id).join((enter) => {
    const g = enter.append("g").attr("class", "heading");
    g.append("text").attr("class", "tick").attr("text-anchor", "end");
    g.append("rect").attr("class", "swatch");
    return g;
  });
  head.select("text").selectAll<SVGTSpanElement, string>("tspan").data((d) => d.lines.map(() => d)).join("tspan")
    .attr("x", (d) => d.at).attr("y", (d, i) => (narrow ? 12 : 14) + i * 14).text((d, i) => d.lines[i]);
  head.each(function (d) {
    // the swatch keys the mark: a piece of bar for the year, a piece of tick for the month
    const g = d3.select(this), text = g.select<SVGTextElement>("text").node()!;
    const end = d.at - Math.max(...[...text.querySelectorAll("tspan")].map((t) => t.getComputedTextLength())) - 5;
    const w = d.key === "bar" ? 12 : d.key === "tick" ? 3 : 0, h = d.key === "bar" ? 9 : 13;
    g.select("rect").attr("x", end - w).attr("y", 14 - h + (h - 9) / 2).attr("width", w).attr("height", d.key ? h : 0)
      .attr("fill", d.key === "tick" ? SELECTED : VARS.strikes.color);
  });

  const marks = plot(svg, "marks", [0, box.width], [0, box.height]);
  const row = marks.selectAll<SVGGElement, Phase>("g.phase").data(data, (d) => d.phase).join((enter) => {
    const g = enter.append("g").attr("class", "phase");
    g.append("rect").attr("class", "hit").attr("fill", "transparent").attr("rx", 4);
    g.append("text").attr("class", "name");
    g.append("rect").attr("class", "bar");
    g.append("line").attr("class", "gridline");
    for (const name of ["share", "strikes", "mshare", "mstrikes"]) g.append("text").attr("class", `value ${name}`).attr("text-anchor", "end");
    g.append("g").attr("class", "month");
    return g;
  });
  const line = (i: number) => top + pitch * i + 15, barTop = (i: number) => line(i) + 8;
  const most = d3.max(data, (d) => d.strikes) || 0;
  row.classed("on", (d) => d.phase === phase);
  row.select("rect.hit").attr("x", 1).attr("width", box.width - 2).attr("y", (_, i) => top + pitch * i + 1).attr("height", pitch - 2);
  row.select("text.name").attr("x", LEFT).attr("y", (_, i) => line(i)).style("fill", "var(--head)")
    .style("font-weight", (d) => (d.phase === phase ? 600 : 400)).text((d) => d.phase);
  row.select("rect.bar").attr("x", LEFT).attr("width", (d) => x(d.share) - x(0)).attr("y", (_, i) => barTop(i)).attr("height", bar)
    .attr("fill", (d) => (most && d.strikes === most ? VARS.peak.color : VARS.strikes.color));
  row.select("line.gridline").attr("x1", LEFT).attr("x2", LEFT).attr("y1", (_, i) => barTop(i)).attr("y2", (_, i) => barTop(i) + bar);
  row.select("text.share").attr("x", shareAt).attr("y", (_, i) => line(i)).text((d) => share(d.share));
  row.select("text.strikes").attr("x", strikesAt).attr("y", (_, i) => line(i)).text((d) => count(d.strikes));
  row.select("text.mshare").attr("x", mShareAt).attr("y", (_, i) => line(i)).text((d) => (month === null ? "" : d.monthShare === null ? "–" : share(d.monthShare)));
  row.select("text.mstrikes").attr("x", mStrikesAt).attr("y", (_, i) => line(i)).text((d) => (month === null ? "" : count(d.monthStrikes!)));

  // the chosen month's share: a tick across the year's bar, with a surface-colour edge
  row.each(function (d, i) {
    d3.select(this).select("g.month").selectAll<SVGLineElement, [string, number]>("line")
      .data(d.monthShare === null ? [] : [["var(--surface)", 5], ["accent", 3]] as [string, number][])
      .join("line")
      .attr("x1", x(d.monthShare ?? 0)).attr("x2", x(d.monthShare ?? 0)).attr("y1", barTop(i) - 4).attr("y2", barTop(i) + bar + 4)
      .attr("stroke", (l) => (l[0] === "accent" ? SELECTED : l[0])).attr("stroke-width", (l) => l[1]);
  });

  // a phase with no strike has nothing to show in the month charts, unless it is the one already chosen
  const usable = (d: Phase) => d.strikes > 0 || d.phase === phase;
  row.filter((d) => !usable(d)).attr("role", null).attr("tabindex", null).attr("aria-pressed", null).attr("aria-label", null).on("click keydown", null);
  button(row.filter(usable),
    (d) => `${d.phase}: ${count(d.strikes)} strikes, ${share(d.share)}. Show these by month`,
    (d) => d.phase === phase,
    (d) => ui.set({ picked: new Set(d.phase === phase ? [] : [d.phase]) }));
}
