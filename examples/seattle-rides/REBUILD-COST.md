# Rebuild cost — full-pipeline rerun, 2026-12-10

Token/cost record for the from-zero regeneration of this example (every block re-run, all figures recomputed from `data.csv`, prototypes and the app rebuilt). Requested by the user.

## What was measured

The reliable figures are the **subagent token counts** the harness reported on each background build's completion (its `usage` field). Three build agents ran **in parallel** and did the bulk of the work. The main orchestrating session (reading docs, deriving the data, writing the six analysis docs, briefing and verifying) is **not exposed as a token count** by this harness, so it is estimated and labelled as such — it is not billing-exact.

## Measured spend — the three build agents (precise)

| Build (background agent) | Tokens | Tool uses | Wall-clock | What it produced |
|---|---:|---:|---:|---|
| **Prototypes** (block 6) | **197,026** | 51 | ~16.5 min | 10 D3 designs (2 questions × 5), 2 `decisions.md`, `build.py` run, `compare.html` — **the most costly** |
| App / integrate (block 7) | 133,246 | 25 | ~8.0 min | the finished Ride Planner app (`index.html` + `decisions.md`) |
| Encoding sketches (block 3) | 117,985 | 14 | ~7.7 min | `docs/encoding-sketches.html` (6 static sketches) |
| **Subagent total** | **448,257** | 90 | ~16.5 min (parallel) | — |

## Most costly component

**The prototype build (197 k tokens, 51 tool uses, ~16.5 min)** — roughly 44 % of the measured subagent spend, and more than the app and sketches builds individually. Why it dominated:
- It produced the most code: **ten** near-finished, self-contained D3 designs, versus one app or six small sketches.
- It iterated: three real bugs were found by its own headless checks and fixed (a `NaN` from `d.year` on spell objects, a missing `mulberry32` helper, clipped axis labels in the small grid cards), each needing a re-verify.
- It ran the most verification: ~12 Playwright loads (every design × both questions, before and after `build.py` inlined the feedback pill) plus the `build.py` run itself.

The app build was next (it has interaction and three screens but is a single artifact), and the sketches build was cheapest (six static, non-interactive images).

## Orchestration + analysis (main session) — estimate only

Not metered by the harness. This covered: reading the existing docs and four skill definitions, two Python derivations of the data, and writing the six analysis docs (domain, data, task, encoding, colors update, idioms) plus this file and the README edits. Rough order of magnitude: **~150–250 k tokens**, i.e. smaller than the build phase and dominated by the injected skill instructions and doc reads/writes. Treat this as an estimate, not a measurement.

## Total

- **Measured (builds):** 448,257 tokens.
- **Estimated grand total (builds + orchestration):** ~0.6–0.7 M tokens, the larger half of it in the three parallel D3 builds and the single biggest slice in the prototype build.

## Method note

Per-build figures are copied verbatim from each agent's completion `usage` (`subagent_tokens`, `tool_uses`, `duration_ms`). The harness does not surface a running token meter for the main session, so no exact total is available; the orchestration figure is a judgement estimate and is flagged as such wherever it appears. Parallel wall-clock means the three builds overlapped — total tokens add up, but elapsed time does not.
