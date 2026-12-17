// data.js — the DATA SEAM (shipping-patterns §2).
// One function fetches and parses the real CSV. It is the ONLY place data enters
// the app, and the only place load/parse errors are raised. Swap the dataset by
// dropping a fresh weather.csv with the same columns next to this file — nothing
// else changes.

const CSV_URL = "./data/weather.csv";

// Columns: date,precipitation,temp_max,temp_min,wind,weather
// date is kept as its ISO string (timezone-safe year/month in metrics.js);
// the measured numbers are coerced to Number.
function parseRow(d) {
  return {
    date: d.date,
    precipitation: +d.precipitation,
    temp_max: +d.temp_max,
    temp_min: +d.temp_min,
    wind: +d.wind,
    weather: d.weather
  };
}

export async function loadRows(url = CSV_URL) {
  let text;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText} for ${url}`);
    text = await res.text();
  } catch (e) {
    throw new Error(`Could not load the weather data (${url}): ${e.message}`);
  }
  let rows;
  try {
    rows = d3.csvParse(text, parseRow);
  } catch (e) {
    throw new Error(`Could not parse the weather data: ${e.message}`);
  }
  // reject an empty or malformed file here, not deep inside a chart
  const bad = rows.length && rows.some(r => !r.date || Number.isNaN(r.precipitation) || Number.isNaN(r.temp_max));
  if (bad) throw new Error("The weather data is missing required columns (date, precipitation, temp_max).");
  return rows;
}
