## What this file is for
Lines: 1-30
This file draws the trait slot molecule for the iOS shell's SwiftUI renderers: a square slot that can be empty, locked or hold an equipped item, with click, remove and drop events and a tooltip that shows the item's state machine. The tier comment marks it as a molecule styled only by theme tokens.

TraitSlotMoleculeView is a View struct with props, onEvent and the theme from the environment. Two State values hold local flags: dragOver and tipOpen. State is SwiftUI's mutable storage that re-renders the view when changed.

Computed properties read the data. item uses guard to return the equippedItem only when it is a dictionary, otherwise nil. slotNumber and locked read ints and bools. named takes an event key and a callback key and returns the declared event name or the callback name, so both spellings work. category looks up an optional colour from categoryColors for the item's category and converts it with AtomKit.cssColor, which is defined elsewhere.

## Sizes, events and drops
Lines: 32-85
side, iconSide and iconVariant are switches on the size string returning a point size or a typography variant. Each switch has a default branch, which Swift requires for strings.

click returns early with guard when the slot is locked, then sends the click event with the slot number. remove sends the remove event. droppable is true only when unlocked and a drop event exists. accept takes a dropped string, converts it to UTF-8 data, and decodes it as AnyCodable with try and a question mark inside one guard condition list. On success it sends the drop event with the slot number and the item id and returns true.

payload encodes the equipped item into JSON text for dragging, again with try and a question mark so that an error becomes an empty string. ring picks an outline colour: accent while a drag is over, success or error for feedback, primary when selected.

```mermaid
stateDiagram-v2
[*] --> Empty
Empty --> Equipped : drop accepted
Equipped --> Empty : remove
Empty --> Locked : locked prop
```

## Content, state machine and tooltip
Lines: 87-139
content is a ViewBuilder with three branches: a lock emoji and optional label when locked, an image or emoji icon for an item, and a plus sign for an empty slot. The unicode escapes in strings use the backslash u curly brace form.

machine returns the item's own stateMachine when it is a dictionary, and otherwise builds a default dictionary with idle, active and done states and two transitions. Swift infers the dictionary and array literals as AnyCodable values because that type is expressible by literals, a feature of the language that lets custom types be written as literals.

tooltip is a computed property returning some View. It stacks the item name, an optional description and, when a machine exists, a TraitStateViewerView in compact size, then adds padding, a minimum width, a background, a clip, a border and a popover shadow.

```mermaid
flowchart LR
A[item] --> B[content]
A --> C[machine]
C --> D[tooltip]
```

## The slot and its overlays
Lines: 141-209
slot builds the square. It computes a border colour by nested conditionals: drag target, correct, wrong, a category border, or the theme border. An empty slot gets a dashed stroke, using a StrokeStyle with a dash array. Modifiers add background, clip, stroke overlay, a ring overlay when ring returns a colour, reduced opacity when locked, and a scale effect during a drag.

body wraps the slot in overlays: the slot number at the bottom left, a red remove mark at the top right when removable, and the tooltip at the top when tipOpen is true. Then come a content shape, a tap gesture that calls click, a long press that toggles the tooltip, and dropDestination for String values. Its closure calls accept on the first dropped item, and isTargeted sets dragOver when the slot is droppable. When draggable is set and an item exists, the final branch adds draggable with the JSON payload. The helpers atomAction, atomId and atomClip are defined elsewhere.

```mermaid
sequenceDiagram
participant User
participant Slot
participant Runtime
User->>Slot: drop item
Slot->>Slot: accept
Slot->>Runtime: drop event with slot and item id
```

## How the rest of the crate uses it
Lines: 212-219
TraitSlotRenderer is a ViewBuilder function that returns AnyView. Erasing the type lets a registry defined elsewhere keep every renderer under one signature of props, optional modifier and onEvent.
