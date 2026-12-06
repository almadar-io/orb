## What this file is for
Lines: 1-38

This file renders an empty state on Android: an icon in a rounded badge, a title, a description and an optional action button. Other renderers call it when they have no rows, so it is one of the most reused molecules in the Compose shell. It takes props as JSON, a Modifier and an onEvent callback.

EmptyStateRenderer reads the variant (default), and derives two booleans: destructive, from a flag or the error variant, and success. The look defaults to icon-only. The icon name is passed through a when that renames a few generic names, check, error and warning, to the glyph names of the icon set; any other name is used as is. The title comes from the title prop, or the message prop, or the text No items, using string defaults nested one inside the other. The description and the action label and event are read as strings.

The tone name and the badge fill color follow the same ordering: destructive first, then success, then muted. The fill is a tinted copy of the error or success color, or the muted color.

```mermaid
flowchart LR
A[variant and destructive] --> B[tone]
A --> C[badge fill]
D[icon name] --> E[glyph name]
```

## The layout
Lines: 39-55

A centered Column fills the width, with vertical padding and an accessibility label. The icon is drawn only when an icon name exists and the look is not text-only. It sits in a Box with a rounded background and padding, and the glyph is larger for the illustrated and mascot looks. The title is drawn in h5 text, in a color that follows the tone, and centered. The description is muted and optional.

The button is drawn only when both an action label and an action event are present, so a label alone never makes a dead button. It sends the event with the base props, and uses the danger variant when destructive.

```mermaid
sequenceDiagram
User->>AlmadarButton: tap action
AlmadarButton->>onEvent: actionEvent
```

The pattern registry, defined elsewhere, maps the pattern name to this function. The chart, data grid and agent feed renderers in this folder call it directly.
