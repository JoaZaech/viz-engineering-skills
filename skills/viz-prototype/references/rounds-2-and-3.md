# Rounds 2 and 3 in detail (viz-prototype steps 7 and 8)

The full procedure behind steps 7 and 8 of [SKILL.md](../SKILL.md). The summary there says when each round runs and what it must leave behind.

## 7. Round 2 — make the chosen design interactive (idiom round)

Run when the task needs interaction or the user asks to drill down. Once a question has a chosen design (step 6 of SKILL.md), build **one** runnable prototype of it that implements the interaction idioms for its task, so the user reacts to real behaviour the same way they reacted to the static pictures.

- **Decide the idioms first, for the design actually chosen** (section 8 of `decisions.md`, which can differ from `docs/encoding.md`'s own pick). If `docs/idioms.md` covers this task *for that design*, read it; if it is missing, or was written for a different design, run `viz-encoding`'s idiom phase (steps 8–13) for the chosen design now, attended (autonomous only if the user handed it over: write `docs/idioms.md`, every judgement call **assumed**). If the idiom phase finds the task needs **no** idiom — the still image answers it — record that in section 9 and skip round 2 for this question; don't add interaction a task doesn't need.
- **Build `prototypes/<folder>/interactive.html`:** the chosen design as the base, with exactly the idioms `docs/idioms.md` names and no more — select/drill-down, filter, details-on-demand, focus+context. The dimension the user selects or filters on is the one `docs/shared-encoding.md` flags as linkable. Same craft as step 3 (self-contained, D3 v7 pinned, real inlined data, colours from `docs/colors.md`, 12px+ text, no clipped marks or labels, screenshot and check). Tooltips and controls follow [interaction-craft.md](../../viz-encoding/references/interaction-craft.md): the default state answers at a glance, hover is one line, the rest is a drill, and each control gets the widget its attribute calls for (gesture on the chart first). This page is one design, not the full set, so it has a plain `<header>` and no `1`–`N` nav; keep the `?thumb`/feedback hooks (`header`, feedback pill) so `build.py` can inline the pill.
- **Record** in section 9 of `decisions.md`: one row per idiom built (`| P<n> | idiom → what it does | source |`), and the idiom's own weakness — every added behaviour still names what it does badly, the way an encoding names its weakness.
- **Reaction:** `build.py` inlines the feedback pill into `interactive.html` too, which writes its own `feedback-interactive.md` (it never touches the static page's ratings). Ask the user to try the drill-down (and say what they would change about the labels and controls) and rate how close the behaviour is to what they wanted; write their verdict into section 9 and revise the same page each round, as in step 5. Stop when the interaction lands.

## 8. Round 3 — link the chosen designs across questions (link round)

Run when two or more questions will sit together — a dashboard, or the user wants q1 and q2 connected. Build **one** linked prototype across the chosen winners, so the user sees the coordination before `viz-integrate` wires real software around it.

- **Precondition:** the questions share the encoding contract `docs/shared-encoding.md`. If two views disagree on a shared attribute, fix the contract first rather than patching one chart — late reconciliation is exactly what the contract exists to prevent.
- **Decide the coordination** from each task's facet step in `docs/idioms.md`: a shared selection (brush or click one, the others filter), linked highlighting (the same items light up everywhere), or shared navigation (zoom one, the others follow) — on the contract's linkable dimension.
- **Build `prototypes/link.html`** (top level, suite-wide, not inside a question folder): one self-contained D3 page like the rest, plain HTML, no framework. The chosen winners are laid out together as cards, coordinated by one shared selection on the linkable dimension, with colours and shared encodings taken from the contract so the eye connects the views. Same craft as step 3 (D3 v7 pinned, real inlined data, 12px+ text, screenshot and check); keep the `header` and feedback hooks so `build.py` can inline the pill. This is a throwaway of the *coordination*, not the shipped dashboard — no live data, no real states, no deploy, no app; `viz-integrate` builds the real app from the chosen designs.
- **Record** in section 10 of each linked question's `decisions.md`: the questions linked, the shared dimension, how the views coordinate, and the feedback. The hub gets its **Linked** entry from `build.py` once `link.html` exists.
- **Reaction** as before, then hand the reacted-to linking to `viz-integrate` to productionize.

---
