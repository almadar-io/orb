## What this file is for
Lines: 1-35
This file defines SequenceBarRenderer, a horizontal row of numbered slots, used in games where the player places items into an ordered sequence. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent.

The function reads the slots array, per slot feedback, a playing flag and the current step, defaulting to minus one. named is a local function that returns an event name from one prop or, when empty, from a second prop that carries the older callback name, using ifEmpty. Two event names, dropEvent and removeEvent, are resolved with it. A Row scrolls horizontally, since the bar can be wider than the screen.

```mermaid
flowchart LR
A[slotDropEvent] --> C[dropEvent]
B[onSlotDrop] --> C
```

## One slot
Lines: 36-55
repeat runs the body for each index up to maxSlots, clamped to zero with maxOf. For each slot, item is the slot's object or null, obtained with getOrNull and a safe cast. Between slots an arrow text is drawn, colored primary once the step has reached that index.

TraitSlotRenderer, defined elsewhere, is called with a JsonObject built by buildMap, which gives a mutable map builder. It puts the slot number, size, locked, selected and draggable flags, the feedback text, the event names, and the equipped item when present. categoryColors and sourceTrait are added only if they exist, using let with the safe call operator. The remove event is blank for an empty slot, so there is nothing to remove.

## Forwarding events
Lines: 56-64
The trailing lambda handles events from the slot. While not playing, a drop event is forwarded to onEvent with the slot index and the item id read from the envelope, and a remove event is forwarded with the slot index. While playing, events are ignored, so the sequence cannot change mid run. The shell never decides what the sequence means, it only reports positions.

```mermaid
sequenceDiagram
participant Slot
participant Bar
participant Runtime
Slot->>Bar: drop event
Bar->>Runtime: onEvent slotNumber and itemId
```

The renderer registry of the shell maps the sequence bar pattern to this function.
