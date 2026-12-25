// One ordered bar list: named animals above the unidentified ones on one scale, with all strikes and damaging share as columns.
// Every bar carries its number, so there is no axis and no gridline, only the zero line the bars start from.
import * as d3 from "d3";
import { svgIn, type PanelBox, type State, type Ui } from "../../../kit/kit";
import { VARS, count, percent } from "../../../shared";
import type { Animal, Ranking } from "../../../metrics/ranking";

/** The id `ui.pick` toggles to open the remainder row. */
const OPEN = "others";

type Line =
  | { id: string; kind: "heading"; text: string; total: number }
  | { id: string; kind: "animal"; animal: Animal }
  | { id: string; kind: "more"; text: string };

const HEAD = 28, GAP = 14, FOOT = 8;           // column headings, space between the blocks, room under the list
const ROW = [18, 40] as const;                 // row height: fills the panel between these, also with the remainder open
const NUMBERS = 116;                           // the share column
const pen = document.createElement("canvas").getContext("2d")!;
const width = (text: string, weight = 400) => ((pen.font = `${weight} 13px "IBM Plex Sans"`), pen.measureText(text).width);

export function drawRanking(box: PanelBox, data: Ranking, state: State, ui: Ui) {
  const open = state.picked.has(OPEN);
  const animal = (a: Animal): Line => ({ id: a.name, kind: "animal", animal: a });
  const rest = data.others.length;
  const lines: Line[] = [
    { id: "h-named", kind: "heading", text: "Named animals", total: data.namedDamaging },
    ...data.named.map(animal),
    ...(rest ? [{ id: OPEN, kind: "more" as const, text: `${rest} other animal${rest > 1 ? "s" : ""}` }] : []),
    ...(open ? data.others.map(animal) : []),
    { id: "h-unidentified", kind: "heading", text: "Unidentified", total: data.unidentifiedDamaging },
    ...data.unidentified.map(animal),
  ];

  // Opening the remainder lowers the rows so that the unidentified block stays in sight; below the floor the panel scrolls.
  box.el.style.overflowY = "auto";
  box.el.style.scrollbarGutter = "stable";
  const W = box.el.clientWidth;
  const row = Math.max(ROW[0], Math.min(ROW[1], Math.floor((box.height - HEAD - GAP - FOOT) / lines.length)));
  let next = HEAD;
  const at = new Map(lines.map((l) => {
    if (l.id === "h-unidentified") next += GAP;
    const y = next;
    next += row;
    return [l.id, y] as const;
  }));
  const svg = svgIn(box, "Damaging strikes by animal").attr("width", W).attr("height", Math.max(box.height, next + FOOT));

  const all = [...data.named, ...data.others, ...data.unidentified];
  const left = 4;
  const x0 = Math.ceil(Math.max(...all.map((a) => width(a.name)), width("Named animals", 600))) + 28;
  const shareRight = W - 4, strikesRight = shareRight - NUMBERS, x1 = strikesRight - 96;
  const x = d3.scaleLinear([0, d3.max(all, (a) => a.damaging) || 1], [x0, x1]);
  svg.selectAll("line.zero").data([null]).join((enter) => enter.insert("line", ":first-child").attr("class", "zero"))
    .attr("x1", x0).attr("x2", x0).attr("y1", HEAD).attr("y2", next);

  // only rows added to the same list fade in late; another airport's list is shown whole (select() would hand the row the svg's datum)
  const drawn = !svg.selectAll("g.row").empty() && svg.attr("data-show") === state.show;
  svg.attr("data-show", state.show);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rows = svg.selectAll<SVGGElement, Line>("g.row").data(lines, (d) => d.id).join((enter) => {
    const g = enter.append("g").attr("class", "row").attr("transform", (d) => `translate(0,${at.get(d.id)})`);
    g.append("rect").attr("class", "band").style("fill", "var(--strong)").style("fill-opacity", 0);
    g.append("text").attr("class", "name").attr("x", left).attr("dy", ".35em").style("fill", "var(--head)");
    const bars = g.filter((d) => d.kind === "animal");
    bars.append("rect").attr("class", "bar");
    bars.append("text").attr("class", "damaging value").attr("dy", ".35em");
    for (const column of ["strikes", "share"]) bars.append("text").attr("class", column).attr("dy", ".35em").attr("text-anchor", "end").style("fill", "var(--head)");
    g.filter((d) => d.kind === "heading").append("text").attr("class", "total value").attr("dy", ".35em");
    g.filter((d) => d.kind === "more").append("path").attr("fill", "none").style("stroke", "var(--head)").attr("stroke-width", 1.5);
    // rows that appear later wait for the ones below to move out of their way
    if (drawn && !still) g.each(function () { this.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], 350); });
    return g;
  });
  rows.attr("transform", (d) => `translate(0,${at.get(d.id)})`);
  rows.select("rect.band").attr("width", W).attr("height", row).style("fill-opacity", 0);
  rows.select("text.name").attr("y", row / 2).classed("value", (d) => d.kind === "heading")
    .text((d) => (d.kind === "animal" ? d.animal.name : d.text));

  const bar = Math.min(20, Math.round(row * 0.6));
  rows.each(function (d) {
    const g = d3.select(this);
    if (d.kind === "heading") g.select("text.total").attr("x", x0 + 6).attr("y", row / 2).text(count(d.total));
    if (d.kind === "more") {
      const cx = left + width(d.text) + 8, cy = row / 2;
      g.select("path").attr("d", `M${cx},${cy + (open ? 2 : -2)}l4,${open ? -4 : 4}l4,${open ? 4 : -4}`);
    }
    if (d.kind !== "animal") return;
    const a = d.animal;
    // the unidentified bars are on the same scale but quieter: the named animals are the possible targets
    g.select("rect.bar").attr("x", x(0)).attr("y", (row - bar) / 2).attr("width", Math.max(0, x(a.damaging) - x(0))).attr("height", bar)
      .style("fill", a.identified ? VARS.named.color : VARS.unidentified.fill)
      .style("stroke", !a.identified && a.damaging ? VARS.unidentified.color : "none");
    g.select("text.damaging").attr("x", x(a.damaging) + 6).attr("y", row / 2).text(count(a.damaging))
      .style("font-weight", a.identified ? 600 : 400);
    g.select("text.strikes").attr("x", strikesRight).attr("y", row / 2).text(count(a.strikes));
    g.select("text.share").attr("x", shareRight).attr("y", row / 2).text(a.share === null ? "–" : percent(a.share));
  });

  rows.filter((d) => d.kind === "animal")
    .attr("role", "img")
    .attr("aria-label", (d) => {
      const a = (d as Extract<Line, { kind: "animal" }>).animal;
      return `${a.name}: ${a.damaging} damaging, ${a.strikes} strikes. Minor ${a.minor}, substantial ${a.substantial}, level not stated ${a.unstated}`;
    })
    .on("pointermove", function (event: PointerEvent, d) {
      const a = (d as Extract<Line, { kind: "animal" }>).animal;
      d3.select(this).select("rect.band").style("fill-opacity", 0.07);
      const size = a.identified ? [["Size", a.sizes.join(" / ")]] : [];
      ui.tip([
        ["Animal", "Minor", "Substantial", "Level not stated", ...size.map((s) => s[0])],
        [a.name, count(a.minor), count(a.substantial), count(a.unstated), ...size.map((s) => s[1])],
      ], event);
    })
    .on("pointerleave", function () {
      d3.select(this).select("rect.band").style("fill-opacity", 0);
      ui.tip(null);
    });

  rows.filter((d) => d.kind === "more")
    .attr("role", "button").attr("tabindex", 0).attr("aria-expanded", String(open))
    .on("click", () => ui.pick(OPEN))
    .on("keydown", (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      ui.pick(OPEN);
    })
    .on("pointerenter", function () { d3.select(this).select("rect.band").style("fill-opacity", 0.07); })
    .on("pointerleave", function () { d3.select(this).select("rect.band").style("fill-opacity", 0); });

  // Column headings stay at the top while the list scrolls.
  const head = svg.selectAll<SVGGElement, null>("g.head").data([null]).join((enter) => {
    const g = enter.append("g").attr("class", "head");
    g.append("rect").style("fill", "var(--surface)");
    return g;
  }).raise();
  head.select("rect").attr("width", W).attr("height", HEAD - 2);
  // the column that ranks says what it counts
  head.selectAll("text")
    .data([["Animal", left, "start"], ["Damaging strikes: any damage recorded", x0, "start"], ["All strikes", strikesRight, "end"], ["Damaging share", shareRight, "end"]] as const)
    .join("text").attr("class", "tick").attr("y", 16).attr("x", (d) => d[1]).attr("text-anchor", (d) => d[2]).text((d) => d[0]);
  const stick = () => head.attr("transform", `translate(0,${box.el.scrollTop})`);
  box.el.onscroll = stick;
  stick();
}
