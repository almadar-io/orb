## What this file is for
Lines: 1-32
This file is the Dioxus renderer for the stat-card pattern, which its doc comment ties to StatCard.tsx on the web. It sits among the organisms of the Dioxus renderer in the Rust shell. A stat card shows one or more metrics, with a label, a value, an optional trend, an icon, a sparkline and an action.

The imports bring in several helpers from the renderer module: array_value, cn, dom_passthrough, format_display_value, format_grouped_number, object_value, pattern_spec under the short name pattern, plain_text and typography_spec. StatCardRenderer is a unit struct with an associated NAME.

Three helpers follow. number_of turns an Int or Number Value into an f64 option. skeleton_bar builds a box spec for a loading placeholder. with_props takes a mutable vector of fields and extends it with the DOM passthrough attributes of the props, so id and aria attributes carry through.

```mermaid
flowchart LR
A[StatCardRenderer] --> B[box_spec]
B --> C[pattern]
B --> D[typography_spec]
B --> E[with_props]
```

## Classes, metrics and the grid
Lines: 34-149
The render method computes class names with cn. The surface is surface-content unless the surface prop turns it off. It reads the metrics array, the loading flag and an optional error message. box_spec is a closure that builds a box spec from a class and children, adding the passthrough attributes.

When there is more than one metric, the card becomes a grid of tiles. While loading, each tile is a pulsing skeleton of two bars. Otherwise each tile shows an overline label and an h4 value, with the value formatted by format_display_value using the metric's format or number as the default. The result is returned early with the grid class. Early return keeps each state's code apart.

## Single metric states
Lines: 151-211
For a single card the label comes from the first metric, or the label or title prop, or a translated default. The chain of and_then, filter, or_else and unwrap_or_else shows how Option fallbacks are layered. An error message renders a vertical stack with the label and an error line, and loading renders three skeleton bars. Both return early.

## Trend, value and layout pieces
Lines: 213-329
The trend is the manual prop, or else it is computed from the previous and current values as a percentage. The inner closure uses the question mark operator on Option and handles a previous value of zero so there is no division by zero. The direction is the prop or is derived from the sign with a match using guards. An invertTrend flag flips which direction is good, and the colour and icon names come from matches.

The displayed value is the first metric's value, the value prop or zero. An array value contributes its first non-null item or its length. A numeric value is formatted with its format, and anything else is shown as plain text. The column holds the label, the value, an optional trend row with an icon and a percentage from format_grouped_number, and a subtitle shown only when the trend is absent or zero. is_none_or on Option expresses that in one call.

```mermaid
flowchart LR
A[trend prop] --> C[calculated_trend]
B[previous and current] --> C
C --> D[direction]
D --> E[icon and colour]
```

## Side column, action and crate use
Lines: 331-417
The side column holds an optional icon in a coloured box and a sparkline spec when sparklineData has more than one point. The main row is an hstack of the text column and the side column, spread between start and end. An optional action becomes a ghost button with an arrow in its label, an event and an empty payload made with object_value of a turbofish type, which names the key type for an empty array.

The final line renders the box spec through the registry. The DioxusPatternRenderer trait impl names the pattern stat-card and wraps all of this. The registry in the crate looks it up by name, and the box, icon, sparkline and button patterns are defined elsewhere.
