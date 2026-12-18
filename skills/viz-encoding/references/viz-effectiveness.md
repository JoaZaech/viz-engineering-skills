# Effectiveness of Visual Encodings

The [effectiveness principle](marks-channels.md#5-expressiveness-and-effectiveness-principles) says the most important attribute gets the most effective channel. This file explains **what makes a channel effective** and how to check an encoding against it, following Munzner (*Visualization Analysis and Design*, 2014, ch. 5).

Munzner measures channel effectiveness with five criteria:

| Criterion | Question it answers | Covered in |
|---|---|---|
| **Accuracy** | How close is the perceived value to the real value? | [perceptual-principles.md §2 Stevens' power law](perceptual-principles.md#2-stevens-power-law) |
| **Discriminability** | How many different values can the viewer tell apart? | [§1 below](#1-discriminability) |
| **Separability** | Can two channels on the same mark be read independently? | [§2 below](#2-separability) |
| **Popout** | Does one item stand out immediately, without searching? | [§3 below](#3-preattentive-processing-and-popout) |
| **Grouping** | Which marks does the eye see as belonging together? | [perceptual-principles.md §1 Gestalt principles](perceptual-principles.md#1-gestalt-principles) |

Underneath all five: perception is **relative**, not absolute ([Weber's law](perceptual-principles.md#3-webers-law)). The [channel ranking](marks-channels.md#4-channel-effectiveness-ranking) is the combined result of these criteria.

## Contents

1. [Discriminability](#1-discriminability): how many distinguishable steps a channel has
2. [Separability](#2-separability): separable vs. integral channel pairs
3. [Preattentive processing and popout](#3-preattentive-processing-and-popout): what is seen before it is understood
4. [Effectiveness checklist](#4-effectiveness-checklist): apply to every encoding
5. [Rules of thumb](#5-rules-of-thumb): Munzner's ch. 6 defaults, each broken only with a written justification

> **Read this PNG with your Read tool as you use this file.** The tables and text below transcribe its content, but open the figure too: the separability continuum it shows is easy to misread from words alone.

Visual summary:
- [example_seperability.png](../assets/example_seperability.png): channel pairs from fully separable to major interference

---

## 1. Discriminability

**Definition:** a channel is discriminable when the viewer can perceive the differences between the values it shows. Every channel has a limited number of **bins** (distinguishable steps); the [Weber JND](perceptual-principles.md#3-webers-law) sets how fine those steps can be.

**Rule:** the number of distinct values in the attribute must fit the number of bins the channel supports. If it does not, the encoding stops being effective, even if the channel ranks well.

Typical questions per channel:

| Channel | Discriminability question | Practical limit (rule of thumb) |
|---|---|---|
| **Position** | Can viewers see small positional differences? | Very many steps; best channel for fine differences |
| **Length** | Can viewers see a small difference between two bars? | Many steps if aligned to a common baseline |
| **Color hue** | Can viewers tell red from orange? | On small separated marks (points, lines, bars), 6–12 hues **counting the background, the greys and the highlight**, so about 6–8 are left for categories. Contiguous regions (map regions, stacked areas, heatmap cells) carry more, since neighbours are compared directly |
| **Color luminance / saturation** | Can viewers tell neighbouring shades apart? | Depends on mark size. Small separated marks: 2 steps safe, 3–4 at most. Contiguous regions: many, about 7 classes on a map and about 10 levels in a heatmap. Use **one** of the two channels: they are not separable from each other, or from transparency |
| **Size (area)** | Can viewers see differences in circle size? | Few steps; differences are also underestimated ([Stevens](perceptual-principles.md#2-stevens-power-law)) |
| **Shape** | Can viewers tell the symbols apart? | A handful of clearly different symbols |
| **Line width** | Can viewers tell line thicknesses apart? | Only a few steps |

**When the attribute has more values than the channel has bins:**
- **Switch channel** to a more discriminable one (e.g. from hue to position or to a label).
- **Group or bin** the values (e.g. merge rare categories into "Other", put quantities into ranges). Binning rounds every value to its bin, so **accuracy is lost**: say so in the design rationale.
- **Remove** values the [task](../../viz-task-abstract/SKILL.md) does not need.

## 2. Separability

**Definition:** when two channels encode two attributes on the same mark, they can interfere. Channel pairs lie on a **continuum from separable to integral**:

- **Separable:** the viewer can read each channel on its own, and selectively attend to one while ignoring the other.
- **Integral:** the viewer perceives the two channels as **one combined property** and cannot easily pull them apart.

| Channel pair | Position on continuum | What the viewer actually sees |
|---|---|---|
| **Position + hue** | Fully separable | Where it is and what colour it is, independently |
| **Size + hue** | Some interference | Mostly separable, but hue is harder to judge on small marks: small marks need high saturation, large areas low saturation |
| **Width + height** | Some / significant interference | One combined property: the **area** or **aspect ratio** of the shape, not two values |
| **Red + green** (two colour components) | Major interference | One combined property: a single **hue**, not two values |

![Separability continuum: position + hue fully separable, size + hue some interference, width + height some/significant interference, red + green major interference](../assets/example_seperability.png)

**Rules:**
- To show **two independent attributes** on one mark, choose a **separable** pair (position plus anything is the safest).
- Use an **integral** pair only when the viewer should perceive the **combination** as one thing (e.g. width × height read as area when area is the value of interest).
- Never assume two channels can be decoded separately just because they are technically different channels: check the pair against this continuum.

## 3. Preattentive processing and popout

**Preattentive processing:** some visual properties are detected **immediately**, at the sensory level rather than the cognitive level, before conscious attention. They are *seen* rather than *understood*, and require no serial search.

### Popout

**Definition:** a distinct item **pops out** when it differs from all surrounding items in one preattentive channel, e.g. one red dot among blue dots, or one tilted line among vertical ones.

Properties:
- **Speed is independent of the number of items.** Finding the red dot among 10 or 1,000 blue dots takes about the same time. This is the test for preattentive processing.
- **Works on one channel at a time.** Many channels support popout (hue, shape, size, tilt, curvature, motion), but not all equally strongly, and some features do not pop out at all (e.g. a pair of parallel lines among non-parallel ones).
- **Combining channels weakens it.** A target defined by a *conjunction* of two channels (e.g. "the red circle" among red squares and blue circles) usually requires serial search: speed then depends on the number of items. With three or more channels, popout is effectively impossible.

**Rules:**
- Use popout to **direct attention** to the item or region the [task](../../viz-task-abstract/SKILL.md) is about (an outlier, the selected item, the current value).
- Make the target differ in **exactly one channel**, and keep that channel constant for all other marks.
- **Reserve** the popout channel: if hue already encodes a category, use a different channel to highlight (or desaturate everything else).
- Pop out **one thing**, or very few. If everything is highlighted, nothing pops out.

## 4. Effectiveness checklist

Apply after the [expressiveness check](marks-channels.md#expressiveness-principle) and for every attribute → channel decision:

1. **Rank:** is the most important attribute on the most effective channel for its type? ([ranking](marks-channels.md#4-channel-effectiveness-ranking))
2. **Accuracy:** if values must be compared precisely, is the channel position or length, aligned to a common baseline? ([Stevens](perceptual-principles.md#2-stevens-power-law), [Weber](perceptual-principles.md#3-webers-law))
3. **Discriminability:** does the number of distinct values fit the channel's bins? If not, switch channel, bin (and note the lost accuracy) or filter. ([§1](#1-discriminability))
4. **Separability:** are any two attributes on the same mark encoded with an integral pair? If so, change one to a separable channel. ([§2](#2-separability))
5. **Popout:** does the item the task needs to find differ from the rest in exactly one channel? ([§3](#3-preattentive-processing-and-popout))
6. **Grouping:** do the visual groups match the groups in the data, with no accidental or conflicting grouping? ([Gestalt](perceptual-principles.md#1-gestalt-principles))
7. **Rules of thumb:** does the design hold the defaults in [§5](#5-rules-of-thumb): planar 2D, a layout only where structure matters, time shown with space? A design that breaks one keeps a written justification in its rationale, or is dropped.

Record which criterion drove each channel choice in the design rationale. To test whether the encoding actually reads as intended, continue with the `viz-prototype` and `viz-iterate` skills.

## 5. Rules of thumb

Munzner's ch. 6 defaults. Each one is a default, not a ban: a design that breaks it states why in its rationale, in terms of the task.

- **No unjustified 3D.** The strongest channels are positions in the image plane. Depth ranks low. Occlusion hides marks. Perspective distorts every size channel, and text tilted out of the plane is illegible. 3D earns its place only when the task is the **shape of genuinely 3D spatial data** (a volume, a terrain, an anatomy). For abstract data, facet into 2D instead: a 3D bar chart becomes small multiples, and a 3D scatter becomes a SPLOM or a scatter with hue.
- **No unjustified 2D layout.** A network or document set whose task is reading names or text is better served by a sorted **list or table** than by a node-link layout, which has lower information density and makes labels hard to find. Use the layout when the task is about topology: paths, clusters, hubs.
- **Scales tell the truth.** The mark's extent stays proportional to the value it encodes (Tufte's lie factor ≈ 1). A length or area mark (bar, column, filled area) runs from a **zero baseline**, so twice the value is twice the mark; position marks that encode *change* (lines, dots) may start off zero, but then they read as change, not magnitude. Keep **one quantitative scale per axis**: dual y-axes with independent ranges can tell opposite stories from the same data. Each atlas entry's Breaks-when line carries the per-chart form of this.
- **Eyes beat memory.** Comparing things side by side by moving the eyes is easy; comparing what is visible with the memory of an earlier frame is hard. Show time with space (**small multiples**, a line per series) rather than time with time (animation, a bar-chart race). Animation is right for a transition between two states and for choreographed storytelling. It is the wrong tool for many states that change everywhere at once.
- **Resolution over immersion.** Pixels are the scarcest resource: spend them on data density, not on VR, stereo or decorative perspective.
- **Overview first, zoom and filter, details on demand.** The overview is itself a design problem: it summarises the whole dataset, and the idioms (viz-encoding step 5) add the zoom, filter and details.
- **Responsiveness is required.** Feedback on hover within 0.1 s, a response to a click within 1 s, and a progress indicator for anything near 10 s. viz-encoding's idioms and `viz-integrate` hold builds to this.
- **Maximize data-ink, within reason.** Most ink should show data (Tufte's data-ink ratio): make non-data ink recessive — faint or absent borders and backgrounds, grid lines greyed or replaced by direct labels, no redundant legends. But **useful junk** is real: embellishment that aids recall or engagement (Bateman 2010) earns its keep, so remove what distracts and keep what helps the reader remember, rather than stripping to the bone by reflex.
- **Function first, form next.** Settle the encoding for the task before styling it; good styling cannot rescue a wrong encoding. Then apply the design basics: proximity for what belongs together, one strong alignment line, repetition for consistency, and contrast that is either none or clear (two near-identical colours or sizes read as a mistake).
