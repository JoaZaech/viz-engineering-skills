// app.js — the entry module. Loads the data through the seam, derives every number
// from metrics.js, renders the KPIs and both linked charts, owns the ONE shared
// month selection, wires the Month/Season toggle, the details-on-demand panel and
// the real local action (build + export the season plan), handles the real states
// (loading / empty / error / stale), and emits usage events.

import { loadRows } from "./data.js";
import {
  MONTHS, FULLMONTH, SPELL_CLASSES, SEASON_DEF,
  goodDaysByMonth, wetSpells, spellTable, seasonTable, seasonOf,
  yearsOf, latestDate, selfCheck
} from "./metrics.js";
import { drawGoodDays, drawWetSpells } from "./charts.js";

// ============================================================
// instrumentation (shipping-patterns §7): a tiny tracker
// ============================================================
const EVENTS_KEY = "season_planner_events";
function track(event, props = {}) {
  const rec = { event, props, t: new Date().toISOString() };
  try {
    const log = JSON.parse(localStorage.getItem(EVENTS_KEY) || "[]");
    log.push(rec);
    localStorage.setItem(EVENTS_KEY, JSON.stringify(log));
  } catch (_) { /* localStorage may be unavailable; console still carries it */ }
  console.log("[track]", event, props);
}

// ============================================================
// shared application state
// ============================================================
const state = {
  rows: null,
  years: [], maxGood: 31,
  goodTable: [], spells: [], monthTable: [], seasonRows: [], monthRows: [],
  selectedMonth: null,     // "Jan".."Dec" | null  — the ONE shared selection
  selectedSeason: null,    // set only while the Q2 view is in Season mode
  granularity: "month",    // "month" | "season"  (Q2 only)
  candidates: [],          // chosen season months, calendar order
  rule: "postpone-next-weekend",
  userSetRule: false
};

// ============================================================
// boot + states
// ============================================================
const body = document.body;
const errorBox = document.getElementById("errorBox");

function setState(s) { body.dataset.state = s; }

async function boot() {
  setState("loading");
  errorBox.hidden = true;
  showSkeletons();
  try {
    const rows = await loadRows();
    if (!rows || rows.length === 0) { showEmpty(); return; }
    state.rows = rows;
    selfCheck(rows);                       // console.assert guards against a bad CSV
    derive(rows);
    setState("ready");
    renderAll();
  } catch (err) {
    console.error(err);
    showError(err.message || String(err));
  }
}

function derive(rows) {
  state.years = yearsOf(rows);
  state.goodTable = goodDaysByMonth(rows);
  state.maxGood = d3.max(state.goodTable, d => d3.max(state.years, y => d.byYear[y]));
  state.spells = wetSpells(rows);
  state.monthTable = spellTable(state.spells);                 // [{month,mi,counts,n}]
  state.monthRows = state.monthTable.map(r => ({ key: r.month, mi: r.mi, n: r.n, counts: r.counts }));
  state.seasonRows = seasonTable(state.monthTable);            // [{key,n,counts}]
  state.latest = latestDate(rows);
}

function showSkeletons() {
  document.getElementById("chart-good").innerHTML = '<div class="skeleton"></div>';
  document.getElementById("chart-wet").innerHTML = '<div class="skeleton"></div>';
}
function showEmpty() {
  setState("empty");
  document.getElementById("main").innerHTML =
    '<div class="empty-state">No weather data to plan from. Drop a weather.csv into the data folder and reload.</div>';
}
function showError(msg) {
  setState("error");
  document.getElementById("errorMsg").textContent =
    "Could not load the season data. " + msg;
  errorBox.hidden = false;
}
document.getElementById("retry").addEventListener("click", boot);

// ============================================================
// render everything (re-run on every state change and on resize)
// ============================================================
function renderAll() {
  renderAsOf();
  renderKPIs();
  renderCharts();
  renderDetail();
  renderCaption();
  renderAction();
}

function renderAsOf() {
  document.getElementById("asof").textContent =
    state.latest ? `Data as of ${fmtDate(state.latest)} · 2012–${state.years[state.years.length - 1]} (NOAA / Seattle)` : "";
}

// ---- charts ----
function renderCharts() {
  drawGoodDays(document.getElementById("chart-good"), state.goodTable, {
    years: state.years, maxGood: state.maxGood,
    selectedMonth: state.selectedMonth, selectedSeason: state.selectedSeason,
    granularity: state.granularity, onSelectMonth: selectFromQ1
  });
  drawWetSpells(document.getElementById("chart-wet"),
    { monthRows: state.monthRows, seasonRows: state.seasonRows }, {
      selectedMonth: state.selectedMonth, selectedSeason: state.selectedSeason,
      granularity: state.granularity, onSelectMonth: selectMonth, onSelectSeason: selectSeason
    });
}

// ---- the ONE shared month selection ----
function selectMonth(month) {
  state.selectedMonth = (state.selectedMonth === month) ? null : month;
  // keep the season selection in step so the link survives a Month→Season toggle
  state.selectedSeason = state.selectedMonth ? seasonOf(MONTHS.indexOf(state.selectedMonth) + 1) : null;
  if (state.selectedMonth) track("month_selected", { month: state.selectedMonth });
  renderCharts(); renderDetail(); renderCaption();
}
function selectSeason(season) {
  state.selectedSeason = (state.selectedSeason === season) ? null : season;
  state.selectedMonth = null;   // a season can't pinpoint a month
  if (state.selectedSeason) track("month_selected", { season: state.selectedSeason });
  renderCharts(); renderDetail(); renderCaption();
}
function clearSelection() {
  if (state.selectedMonth === null && state.selectedSeason === null) return;
  state.selectedMonth = null; state.selectedSeason = null;
  renderCharts(); renderDetail(); renderCaption();
}

// Month / Season toggle
document.getElementById("btnMonth").addEventListener("click", () => setGranularity("month"));
document.getElementById("btnSeason").addEventListener("click", () => setGranularity("season"));
function setGranularity(g) {
  if (g === state.granularity) return;
  state.granularity = g;
  if (g === "season" && state.selectedMonth) {
    state.selectedSeason = seasonOf(MONTHS.indexOf(state.selectedMonth) + 1);
  }
  document.getElementById("btnMonth").setAttribute("aria-pressed", g === "month");
  document.getElementById("btnSeason").setAttribute("aria-pressed", g === "season");
  track("granularity_changed", { granularity: g });
  renderCharts(); renderDetail(); renderCaption();
}

// clear on Escape / empty-space click (marks call stopPropagation)
document.addEventListener("keydown", e => { if (e.key === "Escape") clearSelection(); });
document.getElementById("main").addEventListener("click", clearSelection);

// ============================================================
// KPIs (shipping-patterns §3 — each computed from metrics, neutral wording)
// ============================================================
function renderKPIs() {
  const el = document.getElementById("kpis");
  const gt = state.goodTable;
  const peak = gt.reduce((a, b) => (b.mean > a.mean ? b : a));
  const reliable = gt.filter(d => d.mean >= 20).map(d => d.month);
  const total = state.spells.length;
  const within2 = state.spells.filter(s => s.length <= 2).length;
  const longest = state.monthTable.reduce((a, b) =>
    ((b.counts["7+ days"] / b.n) > (a.counts["7+ days"] / a.n) ? b : a));
  const longPct = Math.round(longest.counts["7+ days"] / longest.n * 100);

  const kpis = [
    { label: "Peak month", value: peak.month, note: `${Math.round(peak.mean)} good days / year` },
    { label: "Reliable months (≥20 good days/yr)", value: monthRange(reliable) || "—", note: `${reliable.length} month${reliable.length === 1 ? "" : "s"} clear the bar` },
    { label: "Wet spells end fast", value: `${Math.round(within2 / total * 100)}%`, note: `over within 2 days (of ${total} spells)` },
    { label: "Longest-spell month", value: longest.month, note: `~${longPct}% last a week or more` }
  ];
  el.innerHTML = "";
  kpis.forEach(k => {
    const d = document.createElement("div");
    d.className = "kpi";
    d.innerHTML = `<span class="k-label">${k.label}</span><span class="k-value">${k.value}</span><span class="k-note">${k.note}</span>`;
    el.append(d);
  });
}

// ============================================================
// details-on-demand panel: the selected month's/season's spells, longest first
// ============================================================
function renderDetail() {
  const panel = document.getElementById("detail");
  const title = document.getElementById("t-detail");
  const spells = selectedSpells();
  const sel = activeLabel();
  if (!spells) {
    title.textContent = "Wet spells in the selected " + (state.granularity === "season" ? "season" : "month");
    panel.innerHTML = `<div class="empty">Click a ${state.granularity === "season" ? "season" : "month"} in either chart to list its wet spells, longest first.</div>`;
    return;
  }
  title.textContent = `${sel} — wet spells`;
  const sorted = spells.slice().sort((a, b) => b.length - a.length || b.mm - a.mm);
  const sub = `${spells.length} spell${spells.length === 1 ? "" : "s"}, 2012–${state.years[state.years.length - 1]} · longest first`;
  const items = sorted.map(s =>
    `<li><span class="dt">${fmtDate(s.start)}</span><span class="mt"><span class="len">${s.length} day${s.length === 1 ? "" : "s"}</span> · ${s.mm} mm</span></li>`
  ).join("");
  panel.innerHTML = `<p class="psub">${sub}</p><ul class="list">${items}</ul>`;
}

function selectedSpells() {
  if (state.granularity === "season") {
    if (!state.selectedSeason) return null;
    const mis = SEASON_DEF.find(s => s.name === state.selectedSeason).mis;
    return state.spells.filter(s => mis.includes(s.month));
  }
  if (!state.selectedMonth) return null;
  const mi = MONTHS.indexOf(state.selectedMonth) + 1;
  return state.spells.filter(s => s.month === mi);
}
function activeLabel() {
  if (state.granularity === "season") return state.selectedSeason;
  return state.selectedMonth ? FULLMONTH[state.selectedMonth] : null;
}

// ---- the quiet caption under Q2 ----
function renderCaption() {
  const el = document.getElementById("caption");
  if (state.granularity === "season") {
    if (!state.selectedSeason) { el.textContent = ""; return; }
    const r = state.seasonRows.find(s => s.key === state.selectedSeason);
    el.textContent = `${state.selectedSeason} — ${spellPhrase(r.counts, r.n)}`;
    return;
  }
  if (!state.selectedMonth) { el.textContent = ""; return; }
  const g = state.goodTable.find(r => r.month === state.selectedMonth);
  const s = state.monthTable.find(r => r.month === state.selectedMonth);
  el.textContent = `${FULLMONTH[state.selectedMonth]} — ${(+g.mean).toFixed(1)} good days/yr · ${spellPhrase(s.counts, s.n)}`;
}
function spellPhrase(counts, n) {
  let best = SPELL_CLASSES[0], bc = -1;
  SPELL_CLASSES.forEach(c => { if (counts[c] > bc) { bc = counts[c]; best = c; } });
  return {
    "1 day": "most wet spells over in a day",
    "2–3 days": "most wet spells over in 2–3 days",
    "4–6 days": "most wet spells last 4–6 days",
    "7+ days": "most wet spells last a week or more"
  }[best] + ` (of ${n})`;
}

// ============================================================
// the action: candidate months → rule → build + export the plan (§6)
// ============================================================
function renderAction() {
  renderCandidates();
  renderRuleSuggest();
  document.getElementById("build").disabled = state.candidates.length === 0;
}

function renderCandidates() {
  const box = document.getElementById("candidates");
  if (state.candidates.length === 0) {
    box.innerHTML = '<span class="empty-inline">No months chosen yet.</span>';
    return;
  }
  box.innerHTML = "";
  // keep calendar order
  state.candidates.sort((a, b) => MONTHS.indexOf(a) - MONTHS.indexOf(b));
  state.candidates.forEach(m => {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.innerHTML = `${m}<button aria-label="Remove ${m}" title="Remove">×</button>`;
    chip.querySelector("button").addEventListener("click", ev => {
      ev.stopPropagation();
      state.candidates = state.candidates.filter(x => x !== m);
      renderAction();
    });
    box.append(chip);
  });
}

// a Q1 month click both selects it AND offers it as a candidate: the selection is
// the read, the candidate list is the plan. We add on select so the flow is one move.
function addCandidate(month) {
  if (!state.candidates.includes(month)) {
    state.candidates.push(month);
    renderAction();
  }
}

// data-driven default rule suggestion (assumed thresholds)
function suggestedRule() {
  const months = state.candidates.length
    ? state.candidates.map(m => MONTHS.indexOf(m) + 1)
    : state.monthTable.map(r => r.mi);
  let n = 0, one = 0, seven = 0;
  state.monthTable.forEach(r => {
    if (months.includes(r.mi)) { n += r.n; one += r.counts["1 day"]; seven += r.counts["7+ days"]; }
  });
  if (!n) return "postpone-next-weekend";
  const s1 = one / n, s7 = seven / n;
  if (s1 >= 0.5) return "postpone-1-day";
  if (s7 >= 0.15) return "postpone-1-week";
  return "postpone-next-weekend";
}
const RULE_LABEL = {
  "postpone-1-day": "Postpone 1 day (ride Sunday)",
  "postpone-next-weekend": "Postpone to next weekend",
  "postpone-1-week": "Postpone 1 week"
};
function renderRuleSuggest() {
  const suggestion = suggestedRule();
  const sel = document.getElementById("rule");
  if (!state.userSetRule) { sel.value = suggestion; state.rule = suggestion; }
  const scope = state.candidates.length ? "your candidate months" : "all months";
  document.getElementById("ruleSuggest").textContent =
    `Suggested from ${scope}: ${RULE_LABEL[suggestion]}.`;
}
document.getElementById("rule").addEventListener("change", e => {
  state.rule = e.target.value;
  state.userSetRule = true;
  track("rule_set", { rule: state.rule });
});

// build season-plan.csv + trigger a browser download + record plan_built
document.getElementById("build").addEventListener("click", () => {
  if (state.candidates.length === 0) return;
  const order = state.candidates.slice().sort((a, b) => MONTHS.indexOf(a) - MONTHS.indexOf(b));
  const header = ["month", "mean_good_days_per_year", "pct_wet_spells_over_in_a_day", "pct_wet_spells_7plus_days", "postponement_rule"];
  const lines = [header.join(",")];
  order.forEach(m => {
    const g = state.goodTable.find(r => r.month === m);
    const s = state.monthTable.find(r => r.month === m);
    const pct1 = Math.round(s.counts["1 day"] / s.n * 100);
    const pct7 = Math.round(s.counts["7+ days"] / s.n * 100);
    lines.push([FULLMONTH[m], (+g.mean).toFixed(2), pct1, pct7, RULE_LABEL[state.rule]].join(","));
  });
  const csv = lines.join("\n") + "\n";
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "season-plan.csv";
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  track("plan_built", { months: order, rule: state.rule, count: order.length });
  document.getElementById("status").textContent =
    `Built season-plan.csv — ${order.length} month${order.length === 1 ? "" : "s"}, rule: ${RULE_LABEL[state.rule]}. Import it into the club calendar (see decisions.md).`;
});

// a Q1 month click is one move: select it (read) AND add it as a candidate (plan).
function selectFromQ1(month) {
  selectMonth(month);
  if (state.selectedMonth === month) addCandidate(month);
}

// ---- small helpers ----
function fmtDate(iso) {
  const p = iso.split("-");
  return `${MONTHS[+p[1] - 1]} ${+p[2]}, ${p[0]}`;
}
function monthRange(list) {
  if (!list.length) return "";
  const idx = list.map(m => MONTHS.indexOf(m)).sort((a, b) => a - b);
  const contiguous = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1);
  return contiguous && idx.length > 1
    ? `${MONTHS[idx[0]]}–${MONTHS[idx[idx.length - 1]]}`
    : idx.map(i => MONTHS[i]).join(", ");
}

// resize
let rt;
window.addEventListener("resize", () => {
  if (body.dataset.state !== "ready") return;
  clearTimeout(rt); rt = setTimeout(renderCharts, 120);
});

// go
track("app_opened", {});
boot();
