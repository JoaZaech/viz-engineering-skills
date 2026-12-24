# Shared encoding contract: <project>

The few reading rules that hold across questions, so a reader who moves between the views, or sees them linked later, reads a shared attribute the same way. It holds only the attributes that appear in more than one question, and only how each one reads: the axis it sits on, its direction, its unit and scale. Each question's chart, composition, idioms and layout are its own, decided in its own `docs/visualization/encoding/q<n>.md` from its own task. Colour lives once in `docs/visualization/colors.md`, and this file points to it. Source is **doc**, **assumed** or **user**, as elsewhere.

| | |
|---|---|
| **Status** | <draft / confirmed by user> |

## Shared attributes

Every attribute used by more than one question, with how it reads wherever a view shows it. A view that shows it on another channel, because its task calls for that, records a View override.

| Attribute | Name on the page | Type | Questions | When on an axis | Direction | Unit and scale | Source |
|---|---|---|---|---|---|---|---|
| <time> | <none, or a short noun phrase> | ordinal / quantitative | Q1, Q2 | x | left→right, oldest→newest | <calendar months; shared domain only for views that will sit side by side> | assumed |

The builders write this table, the shared controls and the colours once into `prototypes/shared.ts`, which every page imports.

Colour for any shared categorical, ordinal or quantitative attribute: see `docs/visualization/colors.md`.

## Shared controls

The options of each standard control ([interaction-craft.md](interaction-craft.md#controls)), so a control means the same on every page. A question uses the ones its own task needs, usually none, with exactly these options. Leave out rows no question could use.

| Control | Options | Default | Source |
|---|---|---|---|
| Period | <2021 · 2022 · … · All> | <All> | assumed |
| Interval | <Month · Year> | <Year> | assumed |

## Linkable dimensions

The attributes a selection, brush or filter could travel on when the views are linked later (the link step of `viz-prototype`, then `viz-integrate`). This list is input to that link step; each question's own idioms are decided from its own task, and the link step adds the coordination.

| Dimension | Role when linked | Carries from → to | Source |
|---|---|---|---|
| <time> | shared selection / brush | overview → detail | assumed |

## View overrides

A view that deliberately departs from a shared reading rule, so the next agent doesn't "fix" it.

| View | Rule | What differs | Why |
|---|---|---|---|

## Assumptions

| # | About | Question | Best guess used |
|---|---|---|---|

## Related

Each question's combination in [encoding/](encoding/); colour in [colors.md](colors.md).
