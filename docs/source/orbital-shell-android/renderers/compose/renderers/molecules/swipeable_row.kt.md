## What this file is for
Lines: 1-24
This file defines SwipeableRowRenderer, a molecule-tier Compose renderer for a list row that can be dragged sideways to reveal action buttons on the left or right. It uses detectHorizontalDragGestures and pointerInput from Compose and LocalDensity to convert density-independent units to pixels. The import of the drag detector appears twice, once in the header block and again after the tier comment, which Kotlin allows.

The function has the common renderer signature of props, modifier and onEvent.

## Reading actions and state
Lines: 25-50
The palette comes from a composition local. itemData is the row's data object, obtained with a safe cast. The left and right actions are arrays filtered with mapNotNull to keep only JSON objects. The reveal width is the threshold prop, default 80, turned into dp and then into pixels with LocalDensity. maxLeft and maxRight are the pixel limits, zero when a side has no actions.

The offset is local state held with remember and mutableStateOf, so the row's position survives recomposition. payloadOf is a lambda that merges each action's eventPayload with the row data under a row key. trayButton is a composable lambda, typed as a function from an action and a Modifier to Unit, that draws an AlmadarButton. Pressing it resets the offset to zero and, when the action has an event, calls onEvent with an envelope built from the button's payload.

```mermaid
flowchart LR
A[leftActions] --> C[trayButton]
B[rightActions] --> C
C --> D[onEvent]
```

## Gesture and layout
Lines: 51-98
A Box holds the revealed trays and the movable row. The left tray shows only while offset is positive, the right only while it is negative, each aligned to its edge. The movable Surface is shifted with an offset modifier that reads the state, and carries a verification container tag when the row has an id. Its pointerInput block, keyed on maxLeft and maxRight, runs detectHorizontalDragGestures: each drag consumes the change and adds the delta to the offset, clamped between minus maxRight and maxLeft. When the drag ends, the offset snaps to a fully open side if it passed half of the reveal width, or back to zero.

Inside the Surface, children render in a weighted Column through RenderChild, and ghost buttons for every action appear at the end as an always visible alternative to swiping.

```mermaid
stateDiagram-v2
Closed --> LeftOpen : drag right past half
Closed --> RightOpen : drag left past half
LeftOpen --> Closed : release or tap
RightOpen --> Closed : release or tap
```

## How the crate uses it
Lines: 98-98
The shell resolves this renderer by pattern name. Helpers like AlmadarButton, RenderChild, eventEnvelope and VerificationIds are defined elsewhere in the package.
