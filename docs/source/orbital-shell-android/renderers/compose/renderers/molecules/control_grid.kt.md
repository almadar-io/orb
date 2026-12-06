## What this file is for
Lines: 1-64

This file renders a game control grid on Android: either a four-way direction pad or a set of action buttons, laid out horizontally, vertically or as a diamond. Each button reports when it is pressed and when it is released. It is a molecule renderer in the Compose shell with props as JSON, a Modifier and an onEvent callback.

ControlGridRenderer reads the size, a disabled flag and whether the kind is dpad. A mutableStateListOf named held tracks which buttons are down; it is an observable list, so changes recompose readers. The announce lambda sends the action event with the id and a pressed flag, and for a dpad also sends the direction event with a direction field.

pressable is a lambda typed as a composable function taking an id, extra prop values, press and release event names and a Modifier. It wraps a ControlButtonRenderer, defined elsewhere, in a Box with a pointerInput handler. The handler uses awaitEachGesture, and inside it awaitFirstDown on the Initial pass, which sees the touch before children can consume it. If not disabled and not already held it adds the id and announces pressed. Then waitForUpOrCancellation waits for release or cancel, removes the id and announces released. The held check means a press is reported once and a release only if the press was seen.

```mermaid
stateDiagram-v2
Idle --> Held : first down announce pressed
Held --> Idle : up or cancel announce released
```

## The direction pad
Lines: 65-103

For a dpad the sizes of the pad and gaps come from a when on the size name, and the cell side is the pad width minus two gaps divided by three. The directionEvents, directionReleaseEvents and directionAssets objects are read from the JSON; glyph and name maps give each direction an arrow text and a label. The arrow text uses a variation selector so it draws as text.

A local composable lambda direction draws one button, but only when the author declared an event for that direction or declared none at all; otherwise a blank spacer keeps the grid shape. A 3 by 3 layout of Rows puts up above, left and right on the middle row around a hub Box, and down below, using blank cells at the corners.

## Action buttons
Lines: 104-134

For the action layout, the buttons come from the buttons array, or from three defaults, jump, attack and dodge, when the array is missing. The action lambda copies label, icon and asset fields into the value map. A when on the layout name has four branches: a diamond of four, a diamond of other counts chunked into rows of three, a vertical column and a default horizontal row.

```mermaid
flowchart LR
A[kind dpad] --> B[direction cells]
C[buttons] --> D[layout when]
B --> E[pressable]
D --> E
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
