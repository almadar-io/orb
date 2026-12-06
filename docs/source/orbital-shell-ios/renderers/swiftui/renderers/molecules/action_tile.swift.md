## What this file is for
Lines: 1-17
This file draws one action tile on iOS, the unit that the action palette repeats. It sits in the molecules folder of the SwiftUI renderers; the comment says a molecule is a grouped container styled by tokens only. ActionTileMoleculeView is a struct that conforms to View, with the props as an AnyCodable value and an onEvent closure, both defined elsewhere in the shell.

The computed property action reads the action dictionary from the props and falls back to null. The method category looks up a color named by key inside categoryColors for the action's category and converts it through AtomKit.cssColor. It returns an optional Color, nil when the prop is empty, so callers can fall back with the nil-coalescing operator.

## Size helpers
Lines: 18-44
Three private methods map a size string to design values with a switch statement: padding returns a tuple of horizontal and vertical spacing from theme tokens, and iconVariant and labelVariant return typography variant names. The default case covers medium. A tuple with labels, h and v, lets one function return two related numbers.

The payload property encodes the action as JSON text. The expression uses try with a question mark to turn an error into nil, flatMap to continue only when encoding worked, and nil-coalescing for an empty string. This string is what a drag carries.

```mermaid
flowchart LR
A[size] --> B[padding]
A --> C[iconVariant]
A --> D[labelVariant]
E[action] --> F[payload]
```

## The body and the renderer
Lines: 46-84
The body reads the size and the disabled flag and builds a VStack with either an image from the action's icon URL, drawn through ImageRenderer, or an emoji icon with a default sparkle character, and then the name. Modifiers add padding, a background that is muted when disabled or the category color or card color, a clip to the container shape and an overlay border with the heavy border width. Disabled tiles are faded, and accessibility combines the children and labels the tile with the action name.

The tile is stored in a local constant. If the tile is disabled, it is returned as is; otherwise the draggable modifier attaches the JSON payload, so a drop target elsewhere can receive it. ActionTileRenderer is a ViewBuilder function that returns AnyView and has the same signature as every renderer in this folder, which lets a registry elsewhere call it by pattern name. The palette file builds action-tile nodes that reach this renderer.

```mermaid
sequenceDiagram
participant P as ActionPalette
participant R as ActionTileRenderer
participant T as TileView
P->>R: action-tile node
R->>T: props
T->>P: AnyView
```
