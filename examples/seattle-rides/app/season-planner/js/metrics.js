// metrics.js — the SINGLE definition of every derived attribute.
// Both the charts (charts.js) and the KPIs (app.js) import from here.
// Nothing else in the app redefines a metric. (shipping-patterns §3, metrics-as-code.)
//
// Domain definitions come from docs/domain-situation.md:
//   good riding day = no measured rain (0 mm) AND daytime high >= 10 °C
//   wet day         = any measured rain (> 0 mm)
//   dry but cold    = dry but high < 10 °C
//   wet spell       = a run of consecutive wet days; it belongs to its START month.

export const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
export const FULLMONTH = { Jan:"January", Feb:"February", Mar:"March", Apr:"April",
  May:"May", Jun:"June", Jul:"July", Aug:"August", Sep:"September", Oct:"October",
  Nov:"November", Dec:"December" };

export const SPELL_CLASSES = ["1 day", "2–3 days", "4–6 days", "7+ days"];

// Winter Dec–Feb, Spring Mar–May, Summer Jun–Aug, Autumn Sep–Nov
export const SEASON_DEF = [
  { name: "Winter", mis: [12, 1, 2] },
  { name: "Spring", mis: [3, 4, 5] },
  { name: "Summer", mis: [6, 7, 8] },
  { name: "Autumn", mis: [9, 10, 11] }
];
export const SEASON_NAMES = SEASON_DEF.map(s => s.name);

// --- row helpers (date kept as an ISO string so year/month are timezone-safe) ---
const yearOf  = row => +row.date.slice(0, 4);
const monthOf = row => +row.date.slice(5, 7);   // 1..12

// --- a day's classification ---
export function isGoodDay(row) {
  return row.precipitation === 0 && row.temp_max >= 10;
}
export function dayClass(row) {
  if (row.precipitation > 0) return "wet";
  return row.temp_max >= 10 ? "good" : "cold";
}

// --- the length class a spell falls in ---
export function spellLengthClass(len) {
  if (len === 1) return "1 day";
  if (len <= 3) return "2–3 days";
  if (len <= 6) return "4–6 days";
  return "7+ days";
}

// --- which season a month (1..12) belongs to ---
export function seasonOf(month) {
  const s = SEASON_DEF.find(d => d.mis.includes(month));
  return s ? s.name : null;
}

// --- distinct years present, ascending ---
export function yearsOf(rows) {
  return Array.from(new Set(rows.map(yearOf))).sort((a, b) => a - b);
}

// --- Q1: good days per month, broken down by year, with the 4-year mean ---
// returns [{ month:"Jan", mi:1, byYear:{2012:n,…}, mean }]  (one row per calendar month)
export function goodDaysByMonth(rows) {
  const years = yearsOf(rows);
  return MONTHS.map((month, i) => {
    const mi = i + 1;
    const byYear = {};
    years.forEach(y => { byYear[y] = 0; });
    rows.forEach(r => {
      if (monthOf(r) === mi && isGoodDay(r)) byYear[yearOf(r)]++;
    });
    const vals = years.map(y => byYear[y]);
    const mean = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    return { month, mi, byYear, mean: Math.round(mean * 100) / 100 };
  });
}

// --- Q2: run-length-encode consecutive wet days into spells ---
// returns [{ start:"2012-01-02", year, month, length, mm }] sorted by start date.
// A spell belongs to the month of its START day (data abstraction I7).
export function wetSpells(rows) {
  const sorted = rows.slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const spells = [];
  let cur = null;
  sorted.forEach(r => {
    if (r.precipitation > 0) {
      if (!cur) cur = { start: r.date, year: yearOf(r), month: monthOf(r), length: 0, mm: 0 };
      cur.length++;
      cur.mm += r.precipitation;
    } else if (cur) {
      spells.push(finishSpell(cur));
      cur = null;
    }
  });
  if (cur) spells.push(finishSpell(cur));
  return spells;
}
function finishSpell(s) {
  s.mm = Math.round(s.mm * 10) / 10;   // tidy floating point
  s.cls = spellLengthClass(s.length);
  return s;
}

// --- Q2: per-month spell-length class counts ---
// returns [{ month:"Jan", mi:1, counts:{"1 day":n,…}, n }]
export function spellTable(spells) {
  return MONTHS.map((month, i) => {
    const mi = i + 1;
    const counts = {};
    SPELL_CLASSES.forEach(c => { counts[c] = 0; });
    let n = 0;
    spells.forEach(s => {
      if (s.month === mi) { counts[s.cls]++; n++; }
    });
    return { month, mi, counts, n };
  });
}

// --- Q2 aggregate-on-demand: season rows, counts SUMMED, shares recomputed ---
// (never a mean of monthly shares). returns [{ key:"Winter", n, counts:{…} }]
export function seasonTable(spellRows) {
  return SEASON_DEF.map(s => {
    const counts = {};
    SPELL_CLASSES.forEach(c => { counts[c] = 0; });
    let n = 0;
    spellRows.forEach(r => {
      if (s.mis.includes(r.mi)) {
        SPELL_CLASSES.forEach(c => { counts[c] += r.counts[c]; });
        n += r.n;
      }
    });
    return { key: s.name, n, counts };
  });
}

// --- the data's "as of" latest date, for the stale-state banner ---
export function latestDate(rows) {
  return rows.reduce((mx, r) => (r.date > mx ? r.date : mx), rows[0] ? rows[0].date : "");
}

// --- self-check: a bad CSV is caught at load time (shipping-patterns §3) ---
// Jul's mean good days ≈ 28.25 and the 2012–2015 data holds exactly 204 wet spells.
export function selfCheck(rows) {
  const gd = goodDaysByMonth(rows);
  const jul = gd.find(d => d.month === "Jul");
  const spells = wetSpells(rows);
  const julOK = jul && Math.abs(jul.mean - 28.25) < 0.01;
  const spellsOK = spells.length === 204;
  console.assert(julOK, `metrics self-check: Jul mean good days ${jul && jul.mean} ≠ 28.25 — check the CSV`);
  console.assert(spellsOK, `metrics self-check: total wet spells ${spells.length} ≠ 204 — check the CSV`);
  return { julOK, spellsOK, julMean: jul && jul.mean, totalSpells: spells.length };
}
