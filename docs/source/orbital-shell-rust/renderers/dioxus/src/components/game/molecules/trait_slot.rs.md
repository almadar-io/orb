## What this file is for
Lines: 1-56
This file renders the trait-slot pattern: a square slot that can hold an equipped item, be locked, be clicked, receive a dragged item, and show a tooltip with the item's state machine. It is part of the game molecules of the Dioxus renderer.

DRAG_MIME is a constant naming the drag and drop data type used between slots. TraitSlotRenderer is a unit struct. SlotProps derives Props, Clone and PartialEq, which is what Dioxus needs for a component whose props it can compare to decide on re-rendering. The fields are mostly Option values for labels and callback event names, plus the pre-rendered icon_content and tooltip_frame as Element values and an optional EventSink used to send events out.

slot_payload builds a Value object with slotNumber and, when present, itemId. It shows how an Option is unpacked with if let and how a map is turned into a Value with into.

## The Slot component state and cloning
Lines: 57-97
Slot is a Dioxus function component, marked allow non_snake_case because component names are capitalized. It uses use_signal for two reactive booleans, over and hovered. Calling the signal as a function reads it, and calling set writes it, which triggers a re-render.

The body then clones many fields out of props into locals. This is needed because the event handlers below are move closures: a move closure takes ownership of what it uses, so each handler needs its own copy. The sink is copied, not cloned, so the type behind it must be Copy. A locked slot is never draggable, and accepts_drop is true when any drop event or callback name is set.

```mermaid
flowchart LR
A[SlotProps] --> B[Slot]
B --> C[over signal]
B --> D[hovered signal]
B --> E[rsx markup]
```

## Mouse and drag handlers
Lines: 98-177
The slot button carries the handlers. onclick does nothing when locked, otherwise it calls the sink with the click event name and a slot payload, and the click callback name with a null value. The sink is called with a tuple of event name and Value, so events leave the renderer as data and the kernel decides what happens.

ondragstart stops the drag if the slot is not draggable. Otherwise it writes the item's JSON into the data transfer under DRAG_MIME. The set_data call returns a Result, so the error branch logs through tracing and cancels the drag instead of ignoring it. ondragover only calls prevent_default, which marks the slot as a valid drop target, when the transfer carries that MIME type. ondrop parses the JSON back into a Value with serde_json, requires an id, and uses let else to return early on any failure. It then sends up to three events: the drop event with the slot number and item id, the drop callback with the item, and a sequence drop callback with the index and item.

```mermaid
sequenceDiagram
participant U as User
participant S as Slot
participant K as EventSink
U->>S: drag item
S->>S: set_data
U->>S: drop on slot
S->>K: drop event and payload
```

## Slot contents, remove button, tooltip
Lines: 178-227
The spread of root_attrs ends the button attributes. The button body is an if chain: a lock emoji and optional lock label when locked, the icon content when an item is present, or a plus sign when empty.

A remove button appears only when an item is present, the slot is not locked and one of the three remove names is set. Its click sends the remove event, the plain callback and a sequence callback with an index. A number badge shows the slot number. The tooltip shows when show_tooltip, hovered and an item are all true, and holds the name, description, the states joined by arrows, and one line per transition.

## Reading props into a slot
Lines: 229-335
render_slot is crate-visible. It reads slotNumber and the equippedItem object, then pulls out id, name and description. Aria-label is added to the root attributes from the item name or empty label when the props have none. Category colors are looked up by the item's category through a chain of as_object and get calls.

Size, locked, selected and feedback choose the pixel size, border color and ring, and a format! call builds the inline style string. The icon is either an atlas-image spec rendered through the registry, scaled to sixty percent of the size, or an emoji span. The tooltip frame is drawn by fill_parent from the asset_panel module, defined elsewhere. The item is serialized to drag_json, the state machine's states and transitions are read through helpers from orbital_core, and every event name is read with get_string and filtered to drop empty strings.

## The renderer and its users
Lines: 336-366
The final rsx builds Slot with all the collected props, passing view.sink so the slot can emit events. TraitSlotRenderer implements DioxusPatternRenderer with the name trait-slot and a render that reads the slot number and calls render_slot.

Because render_slot is public within the crate, other renderers that show many slots, such as a sequence of slots, can call it with their own event slot number. The registry is what finds TraitSlotRenderer by its pattern name.
