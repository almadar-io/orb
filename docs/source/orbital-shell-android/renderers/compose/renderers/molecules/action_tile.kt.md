## What this file is for
Lines: 1-31

This file renders one action tile for the action palette on Android: an icon or emoji above a name, in a bordered box that can be dragged. It is a molecule renderer in the Compose shell. Like its siblings it receives props as JsonElement, a Modifier and an onEvent callback, and the tier comment says it is styled by tokens only.

ActionTileRenderer reads the action object from the props with a safe cast, then the size and the disabled flag, the theme palette and the container shape. The category colors come from a chain of safe casts: the categoryColors object, then the entry for the action's category name. A safe cast with as? yields null instead of throwing, and the question-mark call chain passes the null along.

## Colors, sizes and drag payload
Lines: 32-40

The optional background and border strings are turned into colors with almadarCssColor, using takeIf to ignore empty strings and the palette as the fallback. The destructuring declaration on a pair, with a when over the size name, picks horizontal and vertical padding tokens: small, large, or a default. Two more when expressions choose text variants for the icon and the label. The icon URL comes from assetUrl, and the drag payload is the action object turned into a string.

## The tile layout
Lines: 41-59

A Column applies a chain of modifiers: alpha 0.4 when disabled, a background that is muted when disabled, a heavy border, and almadarDragSource carrying the payload only when not disabled. Choosing between two Modifier values with if keeps the chain readable and means a disabled tile cannot start a drag. Padding and an accessibility label follow.

Inside, an icon URL draws an ImageRenderer with a fixed token size, and otherwise an emoji text is drawn, defaulting to a star glyph. Then the name is drawn in medium weight.

```mermaid
flowchart LR
A[action props] --> B[colors and size]
B --> C[Column]
C --> D[icon or emoji]
C --> E[name text]
C --> F[drag source]
```

ActionPaletteRenderer in action_palette.kt builds the props for each tile and calls this function. Drop handling lives elsewhere.
