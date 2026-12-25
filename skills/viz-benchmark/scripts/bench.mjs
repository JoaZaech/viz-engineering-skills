#!/usr/bin/env node
// Benchmark a question's model: every value against a second implementation, the time it takes, and how that grows with the rows.
//
//   node bench.mjs <spec.ts|spec.mjs> <out.json>
//
// The spec exports rows, model and reference, optionally grow and cases (example: ../references/formats.md).
// A .ts spec is loaded through the project's own vite, so run it where that is installed. Exit 0: written; 2: could not run.
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";

const MAX_ORDER = 1.3; // time ~ rows^order: 1 is linear, n log n stays under this, quadratic is 2
const MEASURABLE = 5; // ms: below this the order is timer noise

let server;
async function load(spec) {
  const file = resolve(spec);
  if (!file.endsWith(".ts")) return import(pathToFileURL(file));
  const home = dirname(createRequire(file).resolve("vite/package.json"));
  const { createServer } = await import(pathToFileURL(join(home, "dist/node/index.js")));
  server = await createServer({ configFile: false, logLevel: "error", appType: "custom", server: { middlewareMode: true, hmr: false, ws: false, watch: null } });
  return server.ssrLoadModule(file);
}

// the first place two results differ, or null
function differs(a, b, path = "result") {
  if (typeof a === "number" && typeof b === "number")
    return Object.is(a, b) || (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))) ? null : [path, a, b];
  if (a instanceof Map || a instanceof Set) a = [...a];
  if (b instanceof Map || b instanceof Set) b = [...b];
  if (a && b && typeof a === "object" && typeof b === "object" && !(a instanceof Date) && Array.isArray(a) === Array.isArray(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const d = differs(a[k], b[k], `${path}.${k}`);
      if (d) return d;
    }
    return null;
  }
  return isDeepStrictEqual(a, b) ? null : [path, a, b];
}

function shuffled(rows) { // seeded, so two runs see the same order
  const out = [...rows];
  for (let i = out.length - 1, s = 1; i > 0; i--) {
    s = (s * 48271) % 2147483647;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function time(fn, rows) { // median of five after one warm-up; a call over a second is timed once
  const once = () => { const input = structuredClone(rows), t = performance.now(); fn(input); return performance.now() - t; };
  const first = once();
  return first > 1000 ? first : Array.from({ length: 5 }, once).sort((a, b) => a - b)[2];
}

const show = (v) => String(JSON.stringify(v, (_, x) => (typeof x === "number" && !Number.isFinite(x) ? String(x) : x))).slice(0, 60);

async function main(spec, out) {
  const { rows, model, reference, cases = {}, grow = (r, k) => Array.from({ length: k }, () => structuredClone(r)).flat() } = await load(spec);
  if (!rows?.length || !model || !reference) throw new Error("the spec must export rows, model and reference");
  // the user's own limits are in test.json's "budgets"; out is <benchmark>/probes/<n>/model.json
  const test = resolve(dirname(out), "../../test.json");
  const mine = existsSync(test) ? JSON.parse(readFileSync(test, "utf8")).budgets ?? {} : {};
  const limit = mine.compute_ms ?? 100; // a filter or a drag recomputes this
  const k = mine.data_factor ?? 10;     // how much the data may grow; 1: scaling doesn't matter
  const inputs = { real: rows, shuffled: shuffled(rows), "every other": rows.filter((_, i) => i % 2 === 0), one: rows.slice(0, 1), no: [], ...cases };
  const grown = k > 1 ? [grow(rows, k), grow(rows, 10 * k)] : null;
  const checks = [], measured = {}, leads = [];
  const check = (part, where, what, ok, detail = "") => checks.push({ part, where, check: what, ok: Boolean(ok), detail });

  for (const [name, fn] of Object.entries(model)) {
    if (!reference[name]) throw new Error(`reference has no '${name}'`);
    let broken = false;
    for (const [label, input] of Object.entries(inputs)) {
      const want = reference[name](structuredClone(input)); // a reference that throws is a broken spec, not a finding
      const given = structuredClone(input);
      let detail = "";
      try {
        const d = differs(fn(given), want);
        if (d) detail = `${d[0]}: model ${show(d[1])}, reference ${show(d[2])}`;
        else if (differs(given, input)) detail = "it changes the rows it is given";
      } catch (e) {
        detail = `it throws: ${e.message}`;
        if (label === "real") broken = true;
      }
      check("Algorithm", name, `right on ${label} rows`, !detail, detail);
    }
    if (broken) continue;
    try {
      const now = time(fn, rows);
      measured[name] = { rows: rows.length, ms: now };
      check("Speed", name, `recomputes within ${limit} ms`, now <= limit, `${now.toFixed(1)} ms for ${rows.length} rows`);
      if (!grown) continue;
      const big = time(fn, grown[0]);
      check("Scaling", name, `recomputes within ${limit} ms at ${k}x the rows`, big <= limit, `${big.toFixed(1)} ms for ${grown[0].length} rows`);
      let huge;
      try {
        huge = time(fn, grown[1]);
      } catch (e) { // past the size the user cares about: worth knowing, not a fault
        leads.push(`${name}: throws on ${grown[1].length} rows, ten times the size that counts (${e.message})`);
        continue;
      }
      const order = Math.log10(huge / big);
      Object.assign(measured[name], { grown: big, more: huge, order });
      check("Scaling", name, "time grows no faster than about the rows", huge < MEASURABLE || order <= MAX_ORDER,
        `${big.toFixed(1)} ms at ${k}x, ${huge.toFixed(1)} ms at ${10 * k}x: order ${order.toFixed(1)}`);
    } catch (e) {
      check("Scaling", name, "runs on larger data", false, `it throws: ${e.message}`);
    }
  }
  if (!checks.length) throw new Error("model is empty");

  mkdirSync(dirname(resolve(out)), { recursive: true });
  writeFileSync(out, JSON.stringify({ checks, leads, measured }, null, 1));
  for (const c of checks) if (!c.ok) console.log(`FAIL ${c.part.padEnd(9)} ${c.where}: ${c.check}. ${c.detail}`);
  for (const l of leads) console.log(`LEAD ${l}`);
  console.log(`${checks.filter((c) => c.ok).length} of ${checks.length} checks passed; ${out}`);
}

if (process.argv.length !== 4) {
  console.error("usage: node bench.mjs <spec.ts|spec.mjs> <out.json>");
  process.exit(2);
}
try {
  await main(...process.argv.slice(2));
  await server?.close();
} catch (e) {
  console.error(`bench.mjs: ${e.message}`);
  await server?.close();
  process.exit(2);
}
