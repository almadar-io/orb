## What this file is for
Lines: 1-41
This file defines useDraggable, a generic drag source hook that wraps the HTML5 Drag and Drop API. It returns props to spread onto a draggable element and tells whether the element is being dragged. It is the source half of a pair; useDropZone, in the next file, is the target half. This one is separate from the canvas hook that uses dnd-kit.

It starts with use client and imports React hooks and the EventPayload type from core. DraggablePayload is an interface with a kind, a union of pattern, behavior, tree-node and event-wire, and data typed EventPayload. This makes the payload a discriminated union keyed by kind. UseDraggableOptions has the payload and a disabled flag. UseDraggableResult has a dragProps object, whose members are the draggable attribute, drag start and end handlers typed with React.DragEvent, and an aria-grabbed flag, and an isDragging boolean.

```mermaid
classDiagram
UseDraggableResult --> DraggablePayload : carries
UseDraggableOptions --> DraggablePayload : payload
```

## The MIME constant
Lines: 43-46
ALMADAR_DND_MIME is the string application/x-almadar-dnd, used as the dataTransfer type for all Almadar drag operations. The drop zone hook imports it, so both sides agree on one key, and so a foreign drag, such as a file, is ignored.

## The hook
Lines: 48-87
useDraggable destructures its options with disabled defaulting to false. State holds isDragging. handleDragStart is a useCallback: when disabled it prevents the drag, otherwise it serialises the payload with JSON.stringify into the dataTransfer under the MIME type, sets effectAllowed to copy, and sets the flag. HTML5 drag data can only be strings, which is why JSON is used. handleDragEnd clears the flag; the line void e marks the argument as intentionally unused. dragProps is built with useMemo so the object is stable between renders when nothing changed. The hook returns dragProps and isDragging.

```mermaid
sequenceDiagram
participant E as Element
participant H as useDraggable
participant D as dataTransfer
E->>H: dragstart
H->>D: setData MIME payload JSON
```

The hooks barrel re-exports the hook, the MIME constant and the types.
