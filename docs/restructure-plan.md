# Restructure plan

One pipeline with a pause-dial. Three presets: `viz-auto` (never pause),
default (pause once at the abstraction boundary), direct block calls /
"walk me through" (pause every block). Eight skills instead of nine
(idiom folds into encoding). Integrate narrowed to the Munzner-shaped
part. Level 4 named as a deferral.

## Steps

- [x] **1. Centralize the mode dial** — `interview.md` + `visualization-blocks.md` now carry one dial spec (never-pause / pause-once-at-abstraction (default) / pause-every-block). Level-4 deferral named.
- [x] **2. Merge `viz-idiom` into `viz-encoding`** — 9 skills → 8. References/assets moved, idiom phase appended as steps 8–13, `viz-idiom/` deleted, all refs fixed (`viz-prototype`, `viz-iterate`, `viz-auto`, `visualization-blocks.md`, `viz-effectiveness.md`, `views-and-linking.md`, `README.md`, `plugin.json`).
- [x] **3. Make the default a gate** — `viz-prototype` step 1 confirms user + tasks once before 5×N designs; `viz-auto` suppresses it.
- [x] **4. User-facing "you are here → next" blocks** — added to every block SKILL.md; suppressed in auto.
- [x] **5. Narrow `viz-integrate`** — connect → place → hand off; the three production-engineering steps collapsed into one "hand off to the build" step pointing at `shipping-patterns.md`. `viz-auto` brought in line.
- [x] **6. Leave the task→data back-edge alone** — no change.

Not touched: the `docs/` file contract, `viz-iterate`'s re-run-later-blocks logic.
Still pending (cosmetic): `examples/seattle-rides` reflects the old 9-skill/separate-idiom run — regenerate when convenient.
