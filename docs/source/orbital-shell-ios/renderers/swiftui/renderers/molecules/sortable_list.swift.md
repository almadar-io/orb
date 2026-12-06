## What this file is for
Lines: 1-35
This file renders the sortable list molecule, a list whose rows the user can drag to reorder or nudge with up and down buttons. It sits in the iOS shell's SwiftUI renderers in the molecules tier.

SortableListMoleculeView is a struct conforming to View. Its State array order holds the current rows, seeded by a custom init from AtomKit.rows, a helper defined elsewhere. The move function reorders the local array. A guard checks that both indices exist and differ, then it removes the item at the old position and inserts it at the new one. The payload function builds an event payload from the optional reorderPayload dictionary plus fromIndex, toIndex and the item. The emit function sends the reorderEvent with that payload when the event is set.

## The list
Lines: 37-70
The body uses SwiftUI's List with a ForEach over the order indices. Each row is an HStack. The row content uses the renderItem template when it is a dictionary or array, bound to the row with AtomRowTemplate.bind and drawn with AtomSlot. Otherwise AtomRowFields draws the row's fields. Two nudge buttons for up and down follow. A verification container id comes from the row key.

The onMove modifier receives the dragged indices and a destination. SwiftUI's destination is a position in the list before removal, so when it is after the source the code subtracts one to get the final index. It then reads the item, moves it locally and emits the event. The environment editMode is set to a constant active, which shows the drag handles at all times. The list uses the plain style, a minimum height derived from the row height and count, and an onChange handler that resets order when the items prop changes.

```mermaid
flowchart LR
A[Drag onMove] --> C[move]
B[Nudge button] --> C
C --> D[emit reorderEvent]
```

## The nudge button
Lines: 72-90
The nudge function builds a ghost icon button. It is disabled when the target index is not a valid index. Its closure moves the row locally and then sends the event with the payload when an event name is set. The local move happens first, so the list feels immediate while the runtime is told afterward.

```mermaid
sequenceDiagram
participant U as User
participant V as SortableList
participant R as Runtime
U->>V: drag row
V->>V: move in order array
V->>R: reorderEvent with from and to
```

## The public renderer
Lines: 93-100
SortableListRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The registry defined elsewhere in the shell calls it.
