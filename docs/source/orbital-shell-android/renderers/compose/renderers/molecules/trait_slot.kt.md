## What this file is for
Lines: 1-34
This file defines TraitSlotRenderer, a molecule-tier Compose renderer for an inventory style slot that can hold an equipped item, accept a drop, show a lock, and show a tooltip describing the item's state machine. It has the usual renderer signature of props, Modifier and onEvent. The large import list supplies drawing, geometry, gesture and popup types.

## Reading props and choosing colours
Lines: 35-67
The function reads the root object, the equippedItem, the slot number, the locked flag, a size name and a feedback value. A local function named takes an event prop name and a callback prop name and returns the first non-empty one, so both clickEvent and onClick styles work. Click, remove and drop events are resolved that way.

The category colours come from a categoryColors map indexed by the item's category, with safe casts and takeIf to ignore empty strings. The fill and edge colours fall back to the card and border colours of the theme. dragOver and tipOpen are remember state. A slot is droppable only when it is unlocked and has a drop event. Side, icon side and icon text variant are chosen by when expressions on the size. The edge colour and ring colour depend on dragOver, feedback of correct or wrong, and selected, using a chain of if expressions.

```mermaid
flowchart LR
A[props] --> B[equippedItem]
A --> C[event names]
A --> D[feedback]
B --> E[fill and edge]
D --> E
```

## The slot modifier chain
Lines: 68-97
A Modifier named bare is built by chaining calls, each returning a new immutable modifier. It sets the size, a scale that grows 10 percent while dragging over, alpha 0.5 when locked, a background and a drawBehind block that draws a rounded stroke, dashed when the slot is empty, plus an outer ring when a ring colour exists.

When droppable, almadarDropTarget parses the dropped text with Json.parseToJsonElement inside try and catch for SerializationException, an example of Kotlin exception handling, and sends the drop event with the slot number and item id. A drag source is added when draggable is set. A pointerInput with detectTapGestures toggles the tooltip on long press and sends the click event on tap when not locked.

```mermaid
sequenceDiagram
User->>Slot: tap
Slot->>onEvent: clickEvent with slotNumber
User->>Slot: long press
Slot->>Slot: toggle tooltip
```

## Content, badges and tooltip
Lines: 98-165
Inside the Box, a locked slot shows a lock symbol and optional label. An item with an icon URL shows ImageRenderer, otherwise an emoji, and an empty slot shows a plus. A red remove badge sits at the top right when the item and a remove event exist, and sends the event with the slot number. The slot number appears in a small circle bottom left.

While tipOpen is true and showTooltip is not turned off, a Popup shows the item's name, description and a state machine viewer. The machine is the item's stateMachine object or a default of idle, active and done with two transitions, built with almadarJson and rendered by AlmadarTraitStateViewer. The shell resolves this renderer by pattern name, and helpers like almadarDropTarget and almadarCssColor are defined elsewhere.
