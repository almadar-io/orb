## What this file is for
Lines: 1-53

This file defines PositionedCanvas, a fixed-size plane on which items sit at x and y pixel coordinates and can be selected or dragged. The status names in the file, such as seated and awaiting-bill, show it was written for a table layout, but the code reads generic item rows. It sits in the web renderer's molecules folder and composes Typography, Badge, Box and Icon atoms.

Two union types, CanvasItemStatus and CanvasItemShape, list the allowed strings. CanvasItemRow describes the fields the canvas reads: label, x, y, capacity, and optional partySize, serverName, status and shape. PositionedCanvasProps extends A11yProps, and its items prop has the type readonly array of EntityWith of CanvasItemRow, a core type that adds an entity id to a row shape. onSelect and onMove are direct callbacks, and selectEvent and moveEvent name events to emit through the event bus.

DragState is a private interface holding the pointer id, the grab offset inside the item, and a moved flag.

```mermaid
flowchart LR
A[PositionedCanvasProps] --> B[CanvasItemRow]
A --> C[selectEvent]
A --> D[moveEvent]
B --> E[CanvasItemStatus]
B --> F[CanvasItemShape]
```

## Lookup tables and helpers
Lines: 54-93

STATUS_CLASSES maps each status to border and background classes, and STATUS_BADGE maps each to a badge variant and a translation key. Both are Record types keyed by the status union, so a new status will not compile until every table handles it.

getShapeClasses is a switch over the shape union with no default. Since every case returns, TypeScript knows the function returns a string for all union members, an exhaustive match. getStatusIcon returns a React node for three statuses and null for the others through the default branch.

## Component state and pointer handlers
Lines: 94-202

The component destructures defaults of 800 by 600, no selection, and not editable. A ref holds the container element and another holds the DragState. The ref is used for the drag because pointer moves are frequent and must not cause renders, while draggingId is real state because it changes styling. itemsProp is narrowed with Array.isArray to an array of EntityRow or an empty array.

handlePointerDown stops when not editable, measures the item's rectangle and stores the grab offset, calls setPointerCapture so later pointer events go to this element, and sets draggingId. The item id is cast with as string because EntityRow values are loosely typed.

handlePointerMove checks that the pointer id matches, converts the pointer position into container coordinates minus the grab offset, and clamps with Math.max and Math.min so the item stays inside the plane. It marks the drag as moved, then calls onMove and emits a UI: event with id, x and y.

toggleSelect picks null when the item is already selected, then calls onSelect and emits selectEvent. handlePointerUp releases the capture, clears the drag, and treats a pointer up with no movement as a click, so a tap selects. handleContainerClick deselects when the click target is the container itself.

```mermaid
sequenceDiagram
Box->>handlePointerDown: onPointerDown
Box->>handlePointerMove: onPointerMove
Box->>handlePointerUp: onPointerUp
handlePointerUp->>toggleSelect: not moved
```

## Rendering the items
Lines: 203-302

The outer Box is a scrolling viewport with role group. The inner Box is the plane with the fixed width and height in the style, which is why items positioned absolutely inside it keep their coordinates even on small screens. The comment explains that a phone pans inside the larger logical canvas.

Each item is read from the row with casts such as as number, with defaults for status and shape through the nullish operator. The Box gets classes from the three tables, a left and top from x and y, and touchAction none so the browser does not scroll during a drag. When the canvas is selectable, a conditional object spread adds role button, tabIndex, aria-pressed and a key handler for Enter and space. Spreading an empty object otherwise adds nothing.

Inside, it shows an icon, the label, a capacity text that shows party size over capacity for seated items, a screen-reader-only status text, the server name when seated, and a badge when selected.

How the canvas is used by other files is defined elsewhere. Here it is a controlled component: the parent owns selection and positions, and the canvas reports changes through callbacks or event bus events.
