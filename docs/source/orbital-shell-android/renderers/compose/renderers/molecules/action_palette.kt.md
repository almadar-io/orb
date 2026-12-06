## What this file is for
Lines: 1-28

This file renders the action palette molecule on Android: a labelled card holding a wrapping set of draggable action tiles. It is one of the molecule renderers in the Compose shell, each a composable taking props as JSON, a Modifier and an onEvent callback. The header comment calls the tier a grouped container styled by tokens only.

ActionPaletteRenderer carries two annotations. OptIn names the experimental layout API that FlowRow belongs to, which makes the use of an unstable API explicit at the call site. Composable marks it as UI. The function reads the used action ids into a set with mapNotNull and almadarScalar, a helper defined elsewhere, reads whether duplicates are allowed (defaulting to true), and reads the actions as JSON objects.

## The card and the tiles
Lines: 29-54

The theme palette and a corner shape come from composition locals and helpers. The outer Column fills the width, draws a card background with the container shape, adds a border from the geometry token, pads by a spacing token and sets the accessibility label. Spacing and corner values come from named tokens rather than numbers, which is what styled by tokens only means here.

A label is drawn with AlmadarText. Then FlowRow lays tiles left to right and wraps to the next line, a layout that a plain Row does not do. For each action, the code builds a JsonObject by adding maps with plus: the action, a size, and a disabled flag that is true when duplicates are not allowed and the action id is already used. listOfNotNull adds the category colors and the source trait only when present, so absent props do not become null entries. The object is passed to ActionTileRenderer, defined in action_tile.kt.

```mermaid
flowchart LR
A[ActionPaletteRenderer] --> B[FlowRow]
B --> C[ActionTileRenderer]
```

The palette is a thin composer: it holds no state and sends no events of its own, since each tile starts a drag instead. The pattern registry, defined elsewhere, maps the pattern name to this function.
