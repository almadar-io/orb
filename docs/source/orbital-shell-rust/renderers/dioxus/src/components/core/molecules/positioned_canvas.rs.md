## What this file is for
Lines: 1-35
This file renders the positioned-canvas pattern, a plane where items sit at x and y positions, can be selected and, when editable, dragged. The doc comment says it is the native version of the web positioned item plane. The items in this file are shaped like restaurant tables, with statuses such as seated and ordered.

PositionedCanvasRenderer has a NAME constant. CanvasProps carries props, view and registry. Drag is a Clone and PartialEq struct holding the item id, the pointer offset inside the item and a moved flag. BOX is a class string with no background, rounding or shadow.

```mermaid
flowchart LR
A[PositionedCanvasRenderer] --> B[Canvas component]
B --> C[item nodes]
B --> D[drag signal]
C --> E[emit]
```

## Lookup helpers
Lines: 36-111
status_classes, status_badge and shape_classes are functions that match a string and return an Option of static data: a class string, a variant and label pair, or a class with a width and height. Returning None for unknown values lets the caller notice an undeclared status instead of guessing a default. The type &'static str is a string slice valid for the whole program.

status_icon returns Option<Value>. Its match uses return None inside the underscore arm, which leaves the function early. typography builds a spec with optional color, weight and class. emit is imported under an alias with use crate::renderer::emit_event as emit, and id_payload makes an object with an id or Null.

## The Canvas setup
Lines: 112-148
Canvas reads width, height, selected id, editable, and the select and move event names. Two signals are created: drag holds an Option<Drag> and dragging holds the id being dragged. The None::<Drag> form is a turbofish that names the type of the empty value. shared_root_attrs_with_defaults supplies role group and a translated aria-label unless the props override them. A fixed pixel size style is made for the plane.

## Building each item
Lines: 149-271
A for loop walks the items. let else skips an item with no id after logging with tracing::error, so a bad item is reported and not drawn silently. For each item the code reads label, position, capacity, party size, server name, status and shape, and logs again when the status or shape is not declared.

The class string is assembled from a slice of parts, with extra pieces when selected or dragging. The caption is a match on a tuple with a guard, showing party over capacity only when seated. Several optional specs use filter, map and then. The toggle closure picks the next selection: clicking the selected item clears it, otherwise it selects this one. It is cloned for key and pointer handlers because each handler needs its own copy. render is a closure that turns a spec into an Element, and it is passed to map by reference.

## Pointer events and the tree
Lines: 272-360
Each item div handles the click by stopping propagation so the plane does not clear the selection. Enter and space toggle it. Pointer down starts a drag only if editable, and stores the offset from element_coordinates. Pointer move computes new x and y, clamps them with min and max so the item stays inside the plane, marks the drag as moved, and emits the move event with id, x and y. Pointer up ends the drag and toggles only if the item did not move, which is how a click is told apart from a drag.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Dragging : pointer down
Dragging --> Dragging : pointer move
Dragging --> Idle : pointer up
```

The outer plane clears the selection when clicked. The impl of DioxusPatternRenderer names the pattern positioned-canvas, and the registry maps it to this renderer.
