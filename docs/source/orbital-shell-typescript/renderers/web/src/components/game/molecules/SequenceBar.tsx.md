## What this file is for
Lines: 1-49
This file defines SequenceBar, a row of TraitSlot components that forms the action sequence for the Sequencer tier, aimed at ages five to eight. Kids drag ActionTiles from the palette into these slots. The slot component and the SlotItemData type are defined in the sibling TraitSlot file.

SequenceBarProps has slots as an array of SlotItemData or undefined, so an empty slot is a hole, and maxSlots. It supports two paths for results: callbacks onSlotDrop and onSlotRemove, and declarative events slotDropEvent and slotRemoveEvent typed with EventEmit and payloads of slotNumber and itemId. Other fields are playing, currentStep (minus one means not playing), categoryColors, slotFeedback as an array of correct, wrong or null, size, two accessible labels supplied already translated, and className.

```mermaid
flowchart LR
A[SequenceBar] --> B[TraitSlot]
A --> C[useEventBus]
D[ActionTile] -.->|drops| B
```

## The component
Lines: 51-80
The function defaults playing to false, currentStep to minus one and size to lg. It takes emit from useEventBus by destructuring.

handleDrop and handleRemove are curried callbacks: each takes an index and returns the real handler. They are wrapped in useCallback with their dependencies. Each handler does nothing while playing, so the sequence cannot change during playback. Otherwise it emits the event on the bus under UI: and calls the callback if it exists, using optional call syntax. Both the bus and the callbacks are fired, so a caller can use either path.

## Rendering
Lines: 82-122
Array.from with a length of maxSlots pads the slots array, reading slots at each index, so the bar always shows the right number of cells. An HStack maps them. A Fragment with a key wraps each slot so an arrow can sit between slots. From the second slot on, an arrow character is shown, coloured primary when it is at or before the current step and muted otherwise.

Each TraitSlot gets a one-based number, the equipped item, size, labels, colours, the drop handler for its index, a remove handler only when a slot is filled, draggable when not playing and filled, selected when it is the current step, locked while playing and the feedback entry. The file ends with a displayName and a default export.

## How the crate uses it
Lines: 120-122
The bar keeps no state. A parent, presumably a .lolo organism, owns the slots array and reacts to the events, though the parent is defined elsewhere.
