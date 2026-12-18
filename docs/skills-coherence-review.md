<!-- Produced 2026-12-18 by a read-only subagent during a viz-auto run on examples/seattle-rides, then saved unedited below this note. Line references point at the skills as of commit ae65166; re-check before acting. -->

# Coherence review: viz-engineering-skills suite

Scope: `skills/*/SKILL.md` (8 skills), their `references/` and templates, `skills/viz-prototype/scripts/{build.py,feedback.js}`, `README.md`, `benchmark/`, `examples/seattle-rides/README.md`. Read-only; nothing under the repo was edited.
Yardstick: skill-creator guidance (description triggers, progressive disclosure, references that exist, testable "done when", no contradictions).
Method: every relative link and anchor in every `.md` was machine-checked (script in scratchpad: `linkcheck.py`). Every "step N / section N / rule N" cross-reference was checked by hand against the target. `build.py` and `feedback.js` were read, **not run**. The `feedback.js` finding (F6) comes from code reading only.

Caveat: `examples/seattle-rides/` is mid-regeneration by another agent. In git HEAD it holds only `README.md` and `data.csv` (the old example was deleted in 04bd517). The missing-file links below are transient. The `viz-idiom` link is not.

**What checks out.** All relative links and `#anchors` resolve, except the example README. The numbers viz-auto cites match their targets:
- viz-prototype steps 1–4 (blocks, designs, build, assemble), 5–6 (react, outcome), 7 (round 2) and 8 (round 3);
- decisions.md sections 6 (Open), 7 (Feedback), 8 (Outcome), 9–10 (rounds);
- viz-integrate steps 1–6 and "rule 3" (the "Best for" fallback);
- viz-integrate decisions sections 0–10.

Block doc names agree across producers and consumers. Every pinned CDN URL named in the atlas has a vendored copy, except the map and LineUp files that `vendor/README.md` documents as network-only. Frontmatter `name` matches the directory for all skills.

---

## A. Blockers and likely-wrong: autonomous run (viz-auto)

**F1. likely-wrong.** `viz-auto/SKILL.md:35` says "Run `viz-integrate` steps 1–6". Step 6 (`viz-integrate/SKILL.md:117-121`) is "Let the user react": walk the user through the flow, ask per-flow questions, revise, "stop when right". viz-auto has no override for it. A literal agent stalls or invents a user turn.
→ Say "steps 1–5, plus the upstream-fit check of step 6 (line 121); the walk-through is replaced by the hand-back".

**F2. likely-wrong.** viz-auto never says where the project root is. Docs are written to `docs/`, `prototypes/`, `app/<name>/` relative to cwd (`viz-auto:11,13`). The only question it may ask is "which dataset" (`:13`). The dataset in `examples/<name>/data.csv` with cwd at the repo root would put `docs/` in the repo root, not beside the data. `viz-data-abstract:15` only says "search the working directory". `visualization-blocks.md:54` shows `project/` with no rule for what that is.
→ Add one rule: "project root = the dataset's folder unless cwd already has `docs/`/`prototypes/`; `cd` there first and state it".

**F3. likely-wrong.** viz-auto hand-back (`viz-auto:46`) says the assumed calls "are all in `docs/questions-for-user.md`". Nothing writes the prototype-level and app-level assumptions there:
- `interview.md:32` writes that file only from the block skills;
- the chosen-design **assumed** rows go to prototype `decisions.md` §6/§8 (`viz-auto:23`) and app `decisions.md` Open (`viz-auto:37`);
- item 3 calls these "O rows", but they are P/A rows.
→ Either append those items to `questions-for-user.md` in viz-auto steps 2 and 4, or reword the hand-back to "block docs' O rows + every `decisions.md` section 6/Open".

**F4. likely-wrong.** Tooling is assumed but not preflighted or given a fallback.
- Headless screenshots are mandatory (`viz-prototype:78`, `viz-auto:39`, `app-stack.md:52`). No tool or command is named and no fallback is stated; `viz-encoding:84` says "if one is available".
- Python `markdown` is checked only at `viz-prototype:90`, but is needed earlier by `build.py --vendor` (F13).
- Node and npm with network are needed for `npm create vite`, `npm i d3`, and shadcn. `app-stack.md:13` says "install by shadcn's current Vite guide, since its steps change", but `shadcn init` is interactive and the guide needs a fetch. No Node version or offline fallback is given.
- The README Requirements section (`README.md:94-97`) lists Python and `markdown` only: no Node, npm or browser.
→ Add a "Preflight" block to viz-auto: check `python3 -c 'import markdown'`, `node -v`, `npm -v` and a browser command. Name a concrete screenshot command (e.g. `chrome --headless --screenshot`). If missing, proceed, mark "not visually checked" **assumed**, and say so in the hand-back. Give shadcn non-interactive flags or "skip shadcn, plain Tailwind" as the fallback.

**F5. likely-wrong.** Build-vs-buy is decided after the app is built, and viz-auto does not say it always builds.
- `viz-integrate:90` (step 3) builds the app. `:98` (step 4) decides build vs buy, and says "buy → hand the tool the specs, and stop".
- viz-auto's Done-when (`viz-auto:39`) demands `dist/index.html`.
→ State in viz-auto "autonomous = always build the default app; record 'buy' only as a note in `decisions.md`". In viz-integrate, move the build-vs-buy decision to before step 3 or say step 3 always runs.

**F6. likely-wrong.** The feedback pill collides across rounds (from code reading).
- `feedback.js:14-15` derives `dir` and the localStorage KEY from the page's parent folder, so `q1/interactive.html` and `q1/index.html` share the key `viz-feedback:q1` and the file `q1/feedback.md`.
- The interactive page has one design (`D2` fallback, key "1"). `feedback.js:53` deletes any stored entry whose `name` differs from the current page's design name.
- Opening `interactive.html` after rating `index.html` purges those ratings, and the next click rewrites `feedback.md` without them.
- `prototypes/link.html` gets `dir = "prototypes"`.
- `viz-prototype:115,124` assume round 2/3 verdicts are written by hand into §9/§10 and say nothing about this clobbering.
→ Key the store by page file (`dir + "/" + basename`) and write `feedback-interactive.md` or a `Round`/`Page` column. Or have the pill omit the rating UI on non-`index.html` pages.

## B. Contract mismatches and stale cross-references

**F7. likely-wrong (hub contradiction).** `viz-prototype:92` tells the agent to "create or update the hub `prototypes/index.html`". It specifies the pill nav and says "keep the list of questions in one array at the top of the script". `build.py:480` (`main`) overwrites `prototypes/index.html` on every run, and its docstring (`build.py:1-12`) says "never hand-write it". `visualization-blocks.md:73` also says "generated hub". `viz-prototype:124` ("Add the **Linked** entry to the hub") is stale too, because `build.py` adds it when `link.html` exists.
→ Replace line 92 with "`build.py` writes the hub; don't edit it". Move the nav and URL-hash spec into build.py's docstring.

**F8. likely-wrong (hardcoded project name).** `build.py:459` hardcodes `<title>Seattle Weekend Riders — prototypes</title>` in the generic hub generator. Every project's hub is titled for the example.
→ Derive the title from the first `decisions.md` or the dataset folder name.

**F9. likely-wrong (feedback vocabulary and row format drift).**
- The pill is 1–5 stars + Delete + tags (`feedback.js:2`; `decisions-template.md:15` has `| Round | Design | Closeness | Status | Issues |`). But `viz-iterate:11` says "★ Closest and Keep designs … Drop designs", `README.md:66` says "★ Closest · Keep · Drop · tags", and `viz-integrate:37` says "the ★ Closest design".
- The example row in `viz-iterate:9` is `| 1 | 4 Years | drop | Hard to read: "unreadable" (club meeting) |`, four columns with a "drop" status. `build.py:300-307` (`feedback_of`) reads column 2 as closeness and column 3 as `deleted`, so that row parses "drop" as a star value.
→ Use "highest-starred / deleted" everywhere. Fix the iterate example to `| 1 | 4 | 4 Years | 1/5 | deleted | Hard to read: "unreadable" (club meeting) |`.

**F10. likely-wrong (Status line format).** `build.py:304` needs a table cell `| **Status** | round N …`. The skills say only "a **Status** line carries the current round" (`viz-prototype:100`, `viz-iterate:9`, `decisions-template.md:5`). The template never shows the exact cell. A `**Status:** round 2` line silently falls back to the max feedback round.
→ Put the literal header table (`| | |` / `| **Status** | round 1. … |`) in `decisions-template.md`. Also state the required heading form `## N. Name` (build.py's `sections()` splits on `## `, `block()` matches the "N." prefix).

**F11. likely-wrong (upstream-fit check has no home).** Four skills say "Record the answers in the doc":
- `viz-data-abstract:64`
- `viz-task-abstract:65`
- `viz-encoding:185`
- `viz-integrate:121`

Only `viz-prototype/references/decisions-template.md:12` has a place for the four answers. The domain, data, task, encoding, idioms and app-decisions templates have none.
→ Add a "Upstream-fit" section to those templates.

**F12. likely-wrong ("Changes" log is a ghost).** `interview.md:29` says to log "O3 → D5" "in Changes", and `viz-prototype:33` says "a Changes row". No template has a Changes section. `viz-iterate:26` now says "overwrite in place; git holds earlier versions", and `viz-task-abstract:55` says "edit in place".
→ Delete the Changes references or add a Changes table to the templates. Pick one; the overwrite rule says delete. Also `viz-iterate:26` assumes the project is a git repo (never checked).

**F13. nit→likely.** `build.py:16` does a top-level `import markdown`. `build.py --vendor docs/encoding-sketches.html` (`viz-encoding:84`; `viz-prototype:71`) needs only file I/O but dies without `markdown`. The dependency check lives at `viz-prototype:90`, after both uses.
→ Import `markdown` lazily inside `main()`/`inline()`.

**F14. likely-wrong (idiom phase is anchored to the wrong "chosen design").**
- `viz-encoding:145` (step 8) takes "the task's chosen design from step 5", and `idioms-template.md:12` copies it "from docs/encoding.md".
- In the prototype flow the user picks a winner among up to 5 designs, which can differ from the step-5 recommendation. `viz-prototype:112` says "If `docs/idioms.md` covers this task, read it" with no check that the idioms were decided for the design actually chosen in §8.
→ In step 7, require "idioms decided for the chosen design (§8)". If it differs from `encoding.md`'s pick, re-run steps 8–13 for it. In step 8, say "the chosen design: step 5's, or `decisions.md` §8's when one exists".

**F15. likely-wrong (encoding phase vs. prototype phase handoff).** `viz-encoding:133` ends the encoding phase with "continue in this skill with step 8". `viz-prototype:31` forbids running the idiom phase before the static designs. `viz-encoding:187` says "Next: run viz-prototype". `viz-encoding:185` (the upstream-fit check) sits after step 13, so a run of steps 1–7 only never reaches it.
→ In step 7 add "(when called by `viz-prototype`/`viz-auto`, stop here and run the upstream-fit check)". Put a copy of the check at the end of step 7.

**F16. likely-wrong ("You are here → next" prints in non-auto chains).** Every block skill's closing note exempts only "full-auto mode" (`viz-domain:62`, `viz-data-abstract:66`, `viz-task-abstract:67`, `viz-encoding:187`). In `viz-prototype`'s default mode these skills run as subroutines (`viz-prototype:33`), yet "Next: run viz-data-abstract" would still be printed mid-chain.
→ Condition the note on "called directly by the user"; or "when a calling skill runs you, don't print this".

**F17. likely-wrong (multi-question encoding).** `viz-prototype:29` says a missing encoding doc means "run `viz-encoding` for the main task" (singular). `viz-auto:17` needs a folder per primary task. `viz-encoding:18` says "when the user names a task, only that one: list the others as not yet encoded". Which skill encodes primaries 2–3 before the subagents launch is unstated. The term "suite pass" (`viz-prototype:31,43`) is defined nowhere. `viz-encoding` calls it "the shared encoding contract".
→ In viz-prototype step 1: "for a multi-question project run `viz-encoding` for every primary task and write `shared-encoding.md` first". Replace "suite pass" with the real section name.

**F18. likely-wrong (integrate vs. idioms "none").** `viz-encoding:141` says the default per task is "no idiom" and that an idiom must earn its place. `viz-prototype:112` says "don't add interaction a task doesn't need". But `viz-integrate:10,67` and `views-and-linking.md:65` ("granularity switch on every view with a time axis", linked views, drill-down) add drill-down and linking regardless of `docs/idioms.md`.
→ In viz-integrate step 3, scope links and drill-down to what `idioms.md` names. Anything extra needs a decision row explaining why.

**F19. nit (README and benchmark stale vs. current suite).**
- `examples/seattle-rides/README.md:23` links `skills/viz-idiom` (the skill was merged into `viz-encoding` in 11760f0) and lists it as its own block.
- `README.md:96` says prototype pages load D3 from a CDN and so need internet. `build.py` vendors D3 inline; only the web font stays remote.
- `benchmark/README.md:5,39` claims a committed reference "8 files · 4 chart pages · app". HEAD has no example output, so `check.py` exits 2 ("no .html output").
- `benchmark/check.py` `FONT_PX` only sees `px`; Tailwind `text-xs` (rem) in the app bundle escapes the 12px gate.
→ Update when the regeneration lands: drop the `viz-idiom` row, fold idioms into the encoding row, and rewrite the README Requirements.

**F20. nit (five vs contender set).**
- `viz-prototype:4` says "five by default".
- `viz-prototype:10` says "(five by default, see step 2)". Step 2 (`:51`) has no default; it says "as many contenders as honest, up to five".
- `viz-prototype:22` says "5×N designs".
- `viz-iterate:24` says "5 alternatives".
- `visualization-blocks.md:67` says "the 5 static designs".
- `examples/…/README.md:24` and `benchmark/README.md:5` say "five".
- `build.py:257` hard-codes 5 columns, and `:482` allows 1–9 designs.

Separately, `viz-encoding:80` always demands three alternatives, and `viz-prototype:29,55` makes them "designs 1–3". That makes encoding's three a floor under a contender-only rule.
→ One wording everywhere ("1–5 contenders") and let encoding's alternatives be candidates, not guaranteed designs. Set `build.py`'s grid to `--n` columns.

**F21. nit (drifted duplicates).**
- The persona-literacy list in `viz-prototype:53` omits parallel coordinates; `viz-encoding:41` includes it.
- `viz-prototype:113` says `#thumb`; it is `?thumb` (`:74`, `feedback.js:8`).
- `visualization-blocks.md:32` Where-am-I row for `viz-encoding` omits `shared-encoding.md`; the tree at `:54-80` omits `docs/questions-for-user.md`.
- `interview.md:3` lists the four block skills only; `viz-integrate`/`viz-iterate` also cite it.
- `chart-atlas.md:10-11` still say "task target (step 4)" where step 1 now uses it first.
- `interview.md:11` says domain/task run **attended** in the default mode; `viz-prototype:22,33` run them autonomously with one confirm round. These are not quite the same.
- `app/<name>` vs `app/<short-name>` (`viz-integrate:113`), `prototypes/<short-name>` vs `<question>` (`visualization-blocks.md:66`): the folder naming rule is never defined.

## C. Triggering, length and progressive disclosure

**F22. likely-wrong (description overlap).**
- `viz-prototype` desc (`:4`) claims "drill down … connect several charts into a dashboard … unsure which chart, encoding or interaction fits".
- `viz-integrate` claims "dashboard, KPIs … several charts linked".
- `viz-encoding` claims "which chart, mark, colour or channel fits … drill-down, linked views".
- `viz-auto` claims "finished dashboard or app".

"Build me a dashboard for data.csv" matches four skills. In the user's global skill list there are also `data-abstraction` (writes the same `docs/data-abstraction.md`) and `dataviz` (triggers on any chart), which compete with `viz-data-abstract` and `viz-encoding`.
→ Give each description a one-line "not for: X, use Y". Narrow `viz-prototype` to "throwaway options and prototypes to react to", leaving dashboards to `viz-integrate`. Consider renaming the data skill's trigger phrases.

**F23. nit (descriptions too long).** `viz-prototype` is 137 words, `viz-integrate` 138 and `viz-encoding` 131, against a ~100-word target. They carry mechanics (three rounds, `decisions.md`) that belong in the body.

**F24. likely-wrong (SKILL.md bodies bury the key instruction).**
- Bytes: `viz-prototype` is 34 KB in 131 lines (longest line 1948 chars at `:43`, the subagent paragraph); `viz-encoding` is 37 KB (`:80`, 1773 chars; step 6 colour is ~2.5 KB of one step); `viz-integrate` is 21 KB.
- Under the 500-line ideal but ~5.5k words each, loaded on every trigger.
- Candidates to move into `references/`:
  - viz-prototype step 3 craft rules (`:73-78`);
  - the hub spec (`:92`, obsolete anyway, F7);
  - rounds 2–3 (`:108-125`);
  - viz-encoding step 6 colour definition (`:94-125`).
→ Keep each SKILL.md to the step list and "Done when" lines; link to the details.

**F25. nit (no evals).** `skills/viz-prototype/evals/` is an empty untracked directory. No skill has test prompts or trigger evals. `benchmark/check.py` only lints generated HTML. Nothing exercises the contracts in F9–F10 (feedback row → `build.py`).
→ Add a cheap contract test: a sample `decisions.md` + `feedback.md` run through `build.py`, plus a link/anchor check (the scratchpad `linkcheck.py` is a start).

## D. Where a fresh agent would guess

**F26. likely-wrong (hand-off of "primary question").** `viz-auto:17` ("the question behind each primary task") conflicts with `viz-prototype:41` ("one folder per question", "the one main task the designs answer"). Two primaries from one question, or a primary spanning two questions, are undefined. The folder name (`q1-good-days` in old history) and the `Q<n>:` H1 that `build.py` uses for the hub id are not specified.
→ Define: one folder per domain question that owns at least one primary task, named `q<n>-<slug>`, H1 `Prototype decisions: Q<n>: …`.

**F27. nit (iterate is attended-only and says so implicitly).** `viz-iterate:17` "show the list before you change anything" has no autonomous branch beyond "go ahead as assumed". Fine for a user-triggered skill, but `viz-auto:49` points the user at it, so document it.

**F28. nit (time-axis assumption in integrate).** `viz-integrate`'s views, drill-down and fault pass (`views-and-linking.md:65`; fault pass at `:82` and `app-stack.md:52`, "zoomed into one period / one month at daily granularity") assume a time axis. For non-temporal datasets a literal agent has no valid check.
→ Say "if the data has a time axis".

---

## Priority order for fixes
1. F1, F2, F3, F5 (autonomous run gets stuck or states something false).
2. F6, F7, F8, F9, F10 (script/skill contract bugs).
3. F11, F12, F14, F15, F16, F17, F18 (templates and phase handoffs).
4. F4, F13 (tooling and preflight).
5. The rest: wording and docs drift (F19–F28).
