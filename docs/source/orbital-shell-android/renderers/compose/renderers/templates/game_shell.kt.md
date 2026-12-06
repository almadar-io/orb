## What this file is for
Lines: 1-22
This file defines GameShellRenderer, a templates-tier Compose renderer that frames a game: the game view fills the screen, with a title bar and HUD at the top, controls at the bottom left, add-ons at the bottom right and an overlay in the centre. It has the usual props, Modifier and onEvent signature. The showTopBar flag defaults to true.

## Slots
Lines: 23-32
slot is a composable lambda taking a key and a Modifier. It reads the named node from the props and uses when with a subject: an object is rendered with RenderChild, an array is rendered as a spaced Column of children, and anything else does nothing. hasHud is true when the hud node is an object or an array; the is checks in a lambda give a Boolean.

```mermaid
flowchart LR
A[props key] --> B[object]
A --> C[array]
A --> D[nothing]
```

## Layering the shell
Lines: 33-59
The outer Box fills the screen with the background colour and an accessibility label. Layers are drawn in order, later ones on top, as in a Compose Box. First the children, which hold the game itself, fill the whole area. Then, if there is a top bar or a HUD, a Row at the top start holds a panel with the app name, default Game, and the HUD slot with a weight of one.

The controls slot is aligned to the bottom start, the add-ons slot to the bottom end, and the overlay slot to the centre. The overlay is drawn inside CompositionLocalProvider with LocalAlmadarGameOverlay provided as true, so everything in the overlay knows it is on top of a game. Composition locals pass values to descendants without parameters.

```mermaid
stateDiagram-v2
Playing --> Overlay : overlay node present
Overlay --> Playing : overlay removed
```

The shell resolves this renderer by pattern name. AlmadarPanel and RenderChild are defined elsewhere in the package.
