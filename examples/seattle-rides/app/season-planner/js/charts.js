// charts.js — the two chart draw functions, reused from the chosen prototypes
// (q1-good-days design-1 "range dot plot" and q2-wet-spells design-1
// "100% stacked spell-length bars"), plus the link.html cross-view layout
// contract. D3 owns the SVG; each function takes a container el + data + options
// (shipping-patterns §4, framework handoff). Encodings and colours are kept
// exactly; colours come once from docs/colors.md.

import { MONTHS, SPELL_CLASSES, SEASON_NAMES, seasonOf } from "./metrics.js";

// colours — copied verbatim from docs/colors.md, never picked here
const COLORS = {
  bg: "#FAFAF9", text: "#1C1C1A", muted: "#6B6B66", grid: "#E6E5E1",
  neutral: "#5B6770", context: "#D3D3CE", select: "#1C1C1A", ref: "#6B6B66", missing: "#EFEFEC",
  good: "#E69F00", cold: "#C9CED6", wet: "#0072B2"
};
const SPELL_BLUES = ["#C6DBEF", "#6BAED6", "#2171B5", "#08306B"];
const spellClass = d3.scaleOrdinal().domain(SPELL_CLASSES).range(SPELL_BLUES);

// Shared horizontal month layout contract (docs/shared-encoding.md): both charts
// use the SAME left/right margin and the SAME band scale, so the 12 month bands
// line up vertically between the two charts.
const M = { l: 56, r: 112 };
const PAD = 0.22;
function monthScale(innerW) {
  return d3.scaleBand().domain(MONTHS).range([0, innerW]).padding(PAD);
}

// ---- one shared tooltip ----
let tip;
function ensureTip() {
  if (!tip) tip = d3.select("body").append("div").attr("class", "tooltip");
  return tip;
}
function showTip(html, ev) {
  const t = ensureTip().html(html).style("opacity", 1);
  moveTip(ev);
  return t;
}
function moveTip(ev) {
  const pad = 14, r = ensureTip().node().getBoundingClientRect();
  let x = ev.clientX + pad, y = ev.clientY + pad;
  if (x + r.width > innerWidth - 8) x = ev.clientX - r.width - pad;
  if (y + r.height > innerHeight - 8) y = ev.clientY - r.height - pad;
  ensureTip().style("left", x + "px").style("top", y + "px");
}
function hideTip() { if (tip) tip.style("opacity", 0); }

// ============================================================
// Q1 — Range dot plot: good riding days per month, with the year spread
// drawGoodDays(el, goodTable, { years, maxGood, selectedMonth, selectedSeason,
//                               granularity, onSelectMonth })
// ============================================================
export function drawGoodDays(el, goodTable, opts = {}) {
  const { years, maxGood, selectedMonth = null, selectedSeason = null,
          granularity = "month", onSelectMonth = () => {} } = opts;
  el.innerHTML = "";
  const W = Math.max(el.clientWidth, 60), H = Math.max(el.clientHeight, 60);
  const m = { t: 22, r: M.r, b: 34, l: M.l };
  const iw = Math.max(W - m.l - m.r, 10), ih = Math.max(H - m.t - m.b, 10);
  const svg = d3.select(el).append("svg").attr("width", W).attr("height", H)
    .attr("role", "img").attr("aria-label", "Good riding days per month, 2012–2015, with the year-to-year spread");
  const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

  const x = monthScale(iw);
  const y = d3.scaleLinear().domain([0, maxGood]).nice().range([ih, 0]);

  // a month is highlighted when it (or its season) is the current selection
  const anySel = selectedMonth !== null || selectedSeason !== null;
  const isHighlit = month =>
    (granularity === "month" && month === selectedMonth) ||
    (granularity === "season" && selectedSeason !== null && seasonOf(MONTHS.indexOf(month) + 1) === selectedSeason);
  const faded = month => anySel && !isHighlit(month);

  // gridlines
  g.append("g").attr("class", "gridl").call(d3.axisLeft(y).ticks(6).tickSize(-iw).tickFormat(""));
  g.select(".gridl .domain").remove();

  // full-height month click targets + selection band (below the marks)
  selectionBand(g, x, ih, MONTHS, isHighlit, (ev, month) => { ev.stopPropagation(); onSelectMonth(month); });

  const bw = x.bandwidth();
  const span = Math.min(bw * 0.7, 26);
  const step = years.length > 1 ? span / (years.length - 1) : 0;
  const pr = 4;

  goodTable.forEach(d => {
    const cx = x(d.month) + bw / 2;
    const dim = faded(d.month);
    const vals = years.map(yr => d.byYear[yr]);
    const lo = d3.min(vals), hi = d3.max(vals);
    g.append("line").attr("pointer-events", "none")
      .attr("x1", cx).attr("x2", cx).attr("y1", y(lo)).attr("y2", y(hi))
      .attr("stroke", dim ? COLORS.context : COLORS.good)
      .attr("stroke-width", 1.4).attr("opacity", dim ? 0.9 : 0.55);
    years.forEach((yr, yi) => {
      g.append("circle")
        .attr("cx", cx + (yi - (years.length - 1) / 2) * step)
        .attr("cy", y(d.byYear[yr])).attr("r", pr)
        .attr("fill", dim ? COLORS.context : COLORS.good)
        .attr("stroke", "#fff").attr("stroke-width", 1).style("cursor", "pointer")
        .on("mousemove", ev => showTip(`<b>${d.month} ${yr}</b> · ${d.byYear[yr]} good days`, ev))
        .on("mouseleave", hideTip)
        .on("click", ev => { ev.stopPropagation(); onSelectMonth(d.month); });
    });
    g.append("line").attr("pointer-events", "none")
      .attr("x1", cx - bw * 0.42).attr("x2", cx + bw * 0.42)
      .attr("y1", y(d.mean)).attr("y2", y(d.mean))
      .attr("stroke", dim ? COLORS.context : COLORS.ref).attr("stroke-width", 2.4);
    g.append("text").attr("pointer-events", "none")
      .attr("x", cx + bw * 0.42 + 4).attr("y", y(d.mean)).attr("dy", "0.34em")
      .attr("fill", dim ? COLORS.context : COLORS.muted).attr("font-size", 12)
      .text(d.mean);
  });

  // axes
  g.append("g").attr("class", "ax").attr("transform", `translate(0,${ih})`)
    .call(d3.axisBottom(x).tickSize(0).tickPadding(7));
  g.append("g").attr("class", "ax").call(d3.axisLeft(y).ticks(6).tickSize(0).tickPadding(6));
  g.append("text").attr("class", "axlbl").attr("transform", "rotate(-90)")
    .attr("x", -ih / 2).attr("y", -42).attr("text-anchor", "middle").text("good days per month");

  // inline key
  const key = svg.append("g").attr("transform", `translate(${m.l + 2},${m.t + 2})`).attr("pointer-events", "none");
  key.append("circle").attr("cx", 5).attr("cy", -4).attr("r", 4).attr("fill", COLORS.good).attr("stroke", "#fff");
  const k1 = key.append("text").attr("x", 16).attr("y", 0).attr("font-size", 12).attr("fill", COLORS.muted).text("one year");
  const off = 16 + (k1.node().getComputedTextLength() || 50) + 18;
  const k2 = key.append("g").attr("transform", `translate(${off},0)`);
  k2.append("line").attr("x1", 0).attr("x2", 11).attr("y1", -4).attr("y2", -4).attr("stroke", COLORS.ref).attr("stroke-width", 2.4);
  k2.append("text").attr("x", 16).attr("y", 0).attr("font-size", 12).attr("fill", COLORS.muted).text("4-year mean");
}

// ============================================================
// Q2 — 100% stacked spell-length bars, with Month · Season granularity
// drawWetSpells(el, { monthRows, seasonRows }, { selectedMonth, selectedSeason,
//               granularity, onSelectMonth, onSelectSeason })
// ============================================================
export function drawWetSpells(el, tables, opts = {}) {
  const { selectedMonth = null, selectedSeason = null, granularity = "month",
          onSelectMonth = () => {}, onSelectSeason = () => {} } = opts;
  const bySeason = granularity === "season";
  const src = bySeason ? tables.seasonRows : tables.monthRows;
  const domain = bySeason ? SEASON_NAMES : MONTHS;

  // shares = class count / n (recomputed here, never a mean of monthly shares)
  const rows = src.map(r => {
    const o = { key: r.key, n: r.n, counts: r.counts };
    SPELL_CLASSES.forEach(c => { o[c] = r.n ? r.counts[c] / r.n : 0; });
    return o;
  });

  el.innerHTML = "";
  const W = Math.max(el.clientWidth, 60), H = Math.max(el.clientHeight, 60);
  const m = { t: 24, r: M.r, b: 34, l: M.l };
  const iw = Math.max(W - m.l - m.r, 10), ih = Math.max(H - m.t - m.b, 10);
  const svg = d3.select(el).append("svg").attr("width", W).attr("height", H)
    .attr("role", "img").attr("aria-label", "Share of wet spells by length class, per " + (bySeason ? "season" : "month"));
  const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

  const x = bySeason
    ? d3.scaleBand().domain(domain).range([0, iw]).padding(0.34)
    : monthScale(iw);
  const y = d3.scaleLinear().domain([0, 1]).range([ih, 0]);
  const stack = d3.stack().keys(SPELL_CLASSES)(rows);

  // which category is the active selection (for the fade + outline)
  const activeKey = bySeason ? selectedSeason
    : selectedMonth;
  const anySel = activeKey !== null && domain.includes(activeKey);
  const faded = key => anySel && key !== activeKey;

  // gridlines at 0/25/50/75/100%
  g.selectAll(".gridline").data(y.ticks(4)).join("line")
    .attr("class", "gridline").attr("x1", 0).attr("x2", iw).attr("y1", d => y(d)).attr("y2", d => y(d));

  // month/season click targets + selection band (below the bars)
  selectionBand(g, x, ih, domain,
    key => key === activeKey,
    (ev, key) => { ev.stopPropagation(); bySeason ? onSelectSeason(key) : onSelectMonth(key); });

  const layer = g.selectAll(".layer").data(stack).join("g");
  layer.selectAll("rect").data(d => d.map(p => ({ p, key: d.key }))).join("rect")
    .attr("x", d => x(d.p.data.key)).attr("width", x.bandwidth())
    .attr("y", d => y(d.p[1])).attr("height", d => Math.max(y(d.p[0]) - y(d.p[1]), 0))
    .attr("fill", d => faded(d.p.data.key) ? COLORS.context : spellClass(d.key))
    .style("cursor", "pointer")
    .on("mouseenter", (ev, d) => {
      const cnt = d.p.data.counts[d.key];
      showTip(`<b>${d.p.data.key}</b> · ${d.key}<br>${cnt} spell${cnt === 1 ? "" : "s"} · ${Math.round((d.p[1] - d.p[0]) * 100)}% of ${d.p.data.n}`, ev);
    })
    .on("mousemove", moveTip).on("mouseleave", hideTip)
    .on("click", (ev, d) => { ev.stopPropagation(); bySeason ? onSelectSeason(d.p.data.key) : onSelectMonth(d.p.data.key); });

  // n above each bar
  g.selectAll(".ntext").data(rows).join("text").attr("class", "ntext").attr("pointer-events", "none")
    .attr("x", d => x(d.key) + x.bandwidth() / 2).attr("y", y(1) - 7)
    .attr("text-anchor", "middle").attr("font-size", 12)
    .attr("fill", d => faded(d.key) ? COLORS.context : COLORS.muted)
    .text(d => "n=" + d.n);

  // axes
  g.append("g").attr("class", "ax").attr("transform", `translate(0,${ih})`)
    .call(d3.axisBottom(x).tickSize(0).tickPadding(8));
  g.append("g").attr("class", "ax")
    .call(d3.axisLeft(y).ticks(4).tickFormat(d3.format(".0%")).tickSize(0).tickPadding(6));

  // direct class labels to the right of the last bar
  const last = rows[rows.length - 1];
  let cum = 0;
  const labelData = SPELL_CLASSES.map(c => { const share = last[c]; const mid = cum + share / 2; cum += share; return { c, mid }; });
  const lx = x(last.key) + x.bandwidth() + 10;
  const lg = g.selectAll(".dlab").data(labelData).join("g").attr("class", "dlab").attr("pointer-events", "none")
    .attr("transform", d => `translate(${lx},${y(d.mid)})`);
  lg.append("rect").attr("x", 0).attr("y", -6).attr("width", 11).attr("height", 11).attr("rx", 2).attr("fill", d => spellClass(d.c));
  lg.append("text").attr("x", 15).attr("y", 0).attr("dominant-baseline", "middle")
    .attr("font-size", 12).attr("font-weight", 500).attr("fill", COLORS.text).text(d => d.c);
}

// shared selection band: transparent full-height hit targets per category + a dark
// outline/wash behind the selected one. Identical geometry in both charts.
function selectionBand(g, x, ih, domain, isSelected, onClick) {
  const step = x.step(), bw = x.bandwidth(), gap = (step - bw) / 2;
  g.append("g").selectAll("rect.hit").data(domain).join("rect")
    .attr("class", "hit")
    .attr("x", k => x(k) - gap).attr("width", step)
    .attr("y", 0).attr("height", ih).attr("fill", "transparent")
    .style("cursor", "pointer")
    .on("click", onClick);
  const sel = domain.find(isSelected);
  if (sel != null) {
    g.append("rect").attr("pointer-events", "none")
      .attr("x", x(sel) - gap).attr("width", step).attr("y", 0).attr("height", ih)
      .attr("fill", COLORS.select).attr("fill-opacity", 0.05)
      .attr("stroke", COLORS.select).attr("stroke-width", 1.5).attr("rx", 3);
  }
}

export { COLORS, spellClass };
