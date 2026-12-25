# Data abstraction: <dataset name>

Terms are defined in the `viz-data-abstract` skill's data-types.md. Use only those values. **Source** is always `D` (inferred from the data by the profiling script) or `M` (stated in the metadata/documentation); `D+M` when both agree.

| | |
|---|---|
| **File(s)** | `<path>` (one line per file) |
| **Metadata** | <README, codebook, schema, URL; or none> |
| **Status** | <confirmed by user / draft: n assumptions, the O rows below> |

## 1. Dataset

| | |
|---|---|
| **Dataset type(s)** | Possible: <every type the data can be read as, each one of table / multidimensional table / network / tree / field / geometry / cluster / set / list; e.g. table (trips); network (stations)>. **Visualized: <type>**: <why, tied to the stakeholders' questions> |
| **Transformation** | <how the raw data becomes the visualized type, e.g. aggregate trips into station-to-station edges weighted by trip count; or none> |
| **Availability** | <static / dynamic (streaming, regularly updated: cadence)>: <why> |
| **Size** | <n> items × <n> attributes raw; <n> items × <n> attributes kept; <file size on disk> → <size as loaded in the browser, after filtering/aggregation and in the format shipped (CSV / JSON / Parquet, gzipped?)> |

## 2. Items and structure

One row per file (or per item type after transformation).

| File | Item: one row/record is | Count | Key | Uniqueness checked? | Links to |
|---|---|---|---|---|---|
| `<file>` | <item, e.g. one trip (row) / station (node) / grid cell / region (geometry)> | <n> | `<attribute>` (<simple / compound / implicit>) | <yes: 0 duplicates / yes: n duplicates (see I1) / no: reason> | `<file>.<attr>` → `<file>.<attr>` (<1:1 / 1:n / n:m>; <n> unmatched) |

| | |
|---|---|
| **Unambiguous key?** | <yes / no>: <unique by meaning (an ID), or only in this snapshot> |
| **Not a key** | `<attribute>`: <reason, e.g. 3 duplicates> |
| **Links** | <source → target, directed / undirected, or none> |
| **Positions** | <coordinate attributes, CRS, or none> |
| **Grid** | <grid type, dimensions, spacing, or none> |
| **Clusters / sets / lists** | <grouping, membership, or none> |
| **Hierarchy (tree)** | <levels, or none> |

## 3. Attributes (kept)

One row per attribute you keep, raw and derived. Attribute type is exactly one value; put nuance in Meaning. Ordering direction is `—` for categorical.

| Attribute | Attribute type | Ordering direction | Unit | Meaning | Source | Data type | Data model | Confidence |
|---|---|---|---|---|---|---|---|---|
| `<attribute>` | <categorical / ordinal / quantitative> | <— / sequential / diverging / cyclic> | <unit, format or reference system / —> | <meaning, nuance, why this type> | <D / M / D+M> | <attribute / attribute (key) / link / position / grid> | <int / float / string / bool / date string> | <clear / confirmed (D1) / assumed (O1)> |

## 4. Derived attributes

| Attribute | Formula / procedure | Uses (raw) | Base | Aggregate check | Why (question it serves) |
|---|---|---|---|---|---|
| `<duration>` | <`end_time - start_time`, in minutes; then aggregated per hour of day (mean)> | `<end_time>`, `<start_time>` | <raw / per <base attribute> / share of <whole> / — (not a count or sum): why, from the question> | <n per group (min); spread within groups vs between; ranking at <other bin>: same / changes> / — (not an aggregate)> | <question> |

## 5. Dropped attributes

| Attribute | Attribute type | Reason (one) |
|---|---|---|
| `<attribute>` | <categorical / ordinal / quantitative> | <constant / redundant with `<x>` (1:1 code/label) / not needed for any question / >95 % missing / personal data> |

## 6. Data issues

Findings from the profiling checklist. Every check gets a row, even if nothing was found; add a row (I7, I8, …) for any other finding. Handling is one of **filter**, **impute**, **flag**, **keep and show**.

| # | Check | Finding (counts) | Handling | Why |
|---|---|---|---|---|
| I1 | Duplicates in the key | <n duplicate keys / none> | <filter / flag / …> | <reason> |
| I2 | Implausible or impossible values | <e.g. 41 trips with duration < 0; 12 lat outside range> | <…> | <reason> |
| I3 | Missing values: encoding and count | <encoded as empty / NA / -99 / 0; n per attribute> | <…> | <reason> |
| I4 | Inconsistent units or number formats | <e.g. decimal comma vs point; m and km mixed; mixed date formats / none> | <…> | <reason> |
| I5 | Orphan links / unmatched joins | <n ids without match / none / n.a.> | <…> | <reason> |
| I6 | Labels vs measurements, and drift over time | <e.g. 44 rows marked "empty" with bikes docked, all before 2024-04; label counts per year jump from 5 to 52 / none> | <…> | <reason> |

## 7. Decisions

| # | About | Question | Answer | Consequence |
|---|---|---|---|---|
| D1 | `<attribute>` | <question> | <answer> | <consequence> |

## 8. Assumptions

What neither the data, the documentation nor the user has answered yet. Each has a best guess, which this abstraction currently uses; when answered, it moves to Decisions.

| # | About | Question | Best guess used | Who could answer |
|---|---|---|---|---|
| O1 | `<attribute>` | <question> | <guess> | <data owner / docs URL> |

## Upstream-fit

The check from [visualization-blocks.md](../../viz-domain/references/visualization-blocks.md#the-upstream-fit-check), one line each, run before the doc was written. Mark an answer **assumed** when nobody confirmed the block it rests on.

| Outer block | Still served? | Evidence |
|---|---|---|
| Domain: the question and its real need | yes / no | <…> |
| Persona: readable in their moment of use | yes / no | <…> |

## 9. Summary

| Group | Count | Attributes |
|---|---|---|
| Categorical | <n> | `<attribute>` |
| Ordinal | <n> | `<attribute>` |
| Quantitative | <n> | `<attribute>` |
| Ordered: sequential | <n> | `<attribute>` |
| Ordered: diverging | <n> | `<attribute>` |
| Ordered: cyclic | <n> | `<attribute>` |
| Derived | <n> | `<attribute>` |
| Dropped | <n> | `<attribute>` |
| Links | <n> | `<source>` → `<target>` |
| Positions | <n> | (`<lon>`, `<lat>`) <CRS> |
| Grids | <n> | <grid> |
| Hierarchies | <n> | `<a>` → `<b>` → `<c>` |

## Related

From [domain-situation.md](domain-situation.md). Pairs with [task-abstraction.md](task-abstraction.md); feeds one [encoding/q<n>.md](encoding/) per question.
