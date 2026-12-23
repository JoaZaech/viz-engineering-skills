# Benchmark

The example run this page describes, `examples/seattle-rides`, was removed in `47d9a17`; give `check.py` a path. Comparison of skill versions: [TEST_REPORT.md](TEST_REPORT.md).

The visualizations these skills produce **are** the benchmark. The full example run in
[`../examples/seattle-rides`](../examples/seattle-rides) — real NOAA data, two questions,
four contender designs each, an interactive and a linked prototype, a connected app — is the fixed visual reference. When a skill changes,
regenerate that output and it should still look and behave as well as the committed version.

The real judgement of a visualization is visual, so you make it by **opening the HTML in a
browser**. But a browser can't run in every CI or agent sandbox, so [`check.py`](check.py)
is a browser-free gate that catches the regressions you *can* catch from the source: it
reads the generated HTML as text (it does not render it) and fails on the faults the skills
themselves forbid.

## Run it

```bash
python benchmark/check.py                      # checks examples/seattle-rides (the reference)
python benchmark/check.py path/to/output_dir   # checks any regenerated output
```

Exit code `0` if every graded check passes, `1` otherwise, `2` when there is nothing to check (no `.html`/`.css` output at that path). Warnings never fail the run.

## What it checks

| Check | Rule | Where the skill says so |
|---|---|---|
| `tiny-text` | No text below **12px**, in `px` or in `rem` (counted at 16px, so Tailwind's `text-xs` = `.75rem` = 12px passes and `.7rem` fails; read from `font-size`, `font` and `--text-*` theme variables), in every `.html` and built `.css` file (axis ticks, captions and legends included) | viz-prototype step 3 craft; viz-integrate `views-and-linking.md` §6 |
| `d3-unpinned` | A chart page loads **D3 v7 from the pinned CDN** | viz-prototype step 3; viz-integrate ship step |
| `empty-chart` | A page that loads D3 actually **draws marks** (not an empty `<svg>`) | the "faults to catch" lists |
| `question-on-page` | No `Q<n>` or domain-question text printed on an **app / dashboard** page | viz-integrate "questions are design input, never page content" |
| `heading-is-question` *(warn)* | A heading that reads as a question on a product page | same |

The 12px floor matches the project's own design linter (impeccable: 12px hard floor, 14px+
for body). It's deliberately a *floor*, not a target — dense charts keep small axis text, just
not microscopic.

## Current result

The committed reference passes every check: **12 files · 6 chart pages · 0 failures · 0 warnings**.

## Limits (read before trusting it)

- **Not pixels.** It reads source, so it can't see overlap, clipping, colour contrast or whether
  the chart actually answers the question. Open the HTML for that, or wire a headless browser
  (Playwright/Puppeteer) for screenshot diffing — not installed here by default.
- **Heuristic on-page-text.** `question-on-page` strips `<script>` bodies first so a question
  inside JS doesn't count, then looks for `Q<n>`/`?`-headings. It can miss a question phrased
  as a plain topic, or flag a legitimate "?" heading — treat its warnings as prompts to look.

## Extending it

Add the example of a new domain as its own folder under `examples/`, then
`python benchmark/check.py examples/<name>`. To gate on every push, call the same command from
a CI step. Keep the checks objective and browser-free; anything that needs rendering belongs in
a separate visual-regression job.
