# The nested model

What each block of [visualization-blocks.md](visualization-blocks.md) decides (Munzner). Contents: [validation](#validating-a-block) · [1 domain](#1-domain-situation) · [2 abstraction](#2-datatask-abstraction) · [3 encoding and idiom](#3-visual-encodinginteraction-idiom) · [4 algorithm](#4-algorithm). The nesting as a picture: [levels-of-viz-design.png](../assets/levels-of-viz-design.png).

## Validating a block

- **Immediate:** check the decision as soon as it is made.
- **Downstream:** needs the inner blocks built. `viz-benchmark` runs the test tasks on the built page with simulated readers; `viz-integrate` validates the domain fit, carrying the idioms back to the persona's moment of use, the decision that follows and the application they work in.

## 1. Domain situation

**Decides:** who the visualization is for and what they need: stakeholders, their questions and tasks, their data, its conventions and how it can be transformed or used.

## 2. Data/task abstraction

**Decides:** how domain questions and data translate into abstract, domain-independent terms. Domain tasks sometimes map directly to abstract ones (compare, summarize); check that each abstract task suits the domain situation. Data and tasks inform each other: a task can need a derived attribute, and the data limits which tasks are possible.

References: [data-types.md](../../viz-data-abstract/references/data-types.md) (What?), [task-types.md](../../viz-task-abstract/references/task-types.md) (Why?).

## 3. Visual encoding/interaction idiom

**Decides:** the idiom: **visual encoding** (what users see) and **interaction** (how they manipulate it), as one design; encoding without idioms is half a block. Each question is designed from its own task, so a later question is never a copy of an earlier one.

References: [marks-channels.md](../../viz-encoding/references/marks-channels.md), [handling-complexity.md](../../viz-encoding/references/handling-complexity.md) (manipulate, facet, reduce).

## 4. Algorithm

**Decides:** how the visualization is computed: aggregations, bins, scale domains, layouts, derived metrics, their correctness, and at large N the aggregation and rendering strategy. Block 3 decides what is drawn; this block decides how it is computed, in code the view imports. Its hand-off is code (`src/model/`), not a doc; `viz-prototype` owns it.
