# Several questions (viz-prototype)

Read the one section you need: [Build several at once](#build-several-at-once) · [Link the prototypes](#link-the-prototypes).

## Build several at once

Only when the user asks for several questions together: one subagent per question, in parallel, after the missing blocks are run and the shared choices of [step 1](../SKILL.md#1-run-only-the-blocks-that-are-missing) are fixed.

Brief each as a peer with:

- its question and folder name;
- a context block of four lines you write from the docs: the persona and their moment of use; the real need behind the question; the conclusion the chart must let them reach; what happens next (the user reacts in chat and shapes it with `viz-iterate`);
- the paths of the outer block docs, its own `docs/visualization/encoding/q<n>.md` and the data;
- the shared choices and the shared-encoding contract;
- [step 2](../SKILL.md#2-build-the-one-combined-prototype) to follow, starting with **read the blocks first**. The docs are the source of truth, so it reads them itself.

A subagent writes only inside its `prototypes/<folder>/`, never `docs/visualization/`, the kit, the hub or `compare.html`. If subagents can't be launched, build each question in turn yourself. When all have finished, check each folder against step 2 on its probe output and default screenshot, run `build.py` once, and tell the user which subagent built which question.

## Link the prototypes

One `prototypes/link.html`: the settled prototypes as cards, coordinated by one shared selection on the linkable dimension (a brush or filter in one refines the others), colours and reading rules from `docs/visualization/shared-encoding.md` (fix the contract first if two views disagree on a shared attribute). It is a throwaway of the *coordination* only: no live data, states, deploy or app.

1. In each linked question, move the `page()` call from `src/main.ts` to `src/view.ts`, and have `main.ts` call `mount()`:

   ```ts
   let ui: Ui; // spec.draw passes this to the charts
   export const mount = (host?: Host) => (ui = page(spec, host));
   ```

2. Write `prototypes/link/app.html` and `link/src/main.ts`: one box with a set height per card, each filled by `mount({ into: box, onState })` ([kit README, In an app](../kit/README.md#in-an-app)). Keep the shared value in one variable: `onState` acts only when its value differs from the stored one, stores it and calls `ui.set` on the other cards (without that test the cards call each other forever). A card draws panels alone, so a control or legend the link needs is the link page's own. The folder has no `decisions.md`, so it is not listed as a question.
3. In `prototypes/`: `Q=link npx vite build && mv link/dist/link/app.html link.html && rm -r link/dist`, then rerun `build.py` (the hub gains **Linked**).
4. Same craft as a prototype page: data through the seam, 11–18px type, no headline or caption, screenshot and check.
5. Record in section 8 of each linked question's `decisions.md`: the questions linked, the shared dimension, how the views coordinate.
