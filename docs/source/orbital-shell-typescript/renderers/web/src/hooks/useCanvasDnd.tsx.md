## What this file is for
Lines: 1-56
This file provides drag and drop primitives for the AVL canvas, where a user drags patterns and behaviors from a palette onto an orbital's canvas. It shares its sensors and collision waterfall with the list drag hook, imported from useAlmadarDndCollision, but its drop semantics differ: a drop is a tree insert resolved from the cursor position, not a list reorder. It uses the pointer sensor so it works inside React Flow nodes, where native HTML5 drag and drop was swallowed by pan and zoom handlers.

The long header documents the event contract: a pattern drop emits UI:PATTERN_DROP, a behavior drop emits UI:BEHAVIOR_DROP, and a pattern instance drop emits UI:PATTERN_MOVE. A consumer can supply an onDrop callback that returns true to suppress the default emit. The imports bring in a role guard from core, React, dnd-kit pieces, the event bus hook and a logger. CanvasDragKindContext is a context holding the kind being dragged, and useCanvasDragKind reads it, so the dragged kind is context, not a bus event.

## Types
Lines: 57-131
CanvasDragKind is a union of three literals and the intersection string and empty object, a TypeScript idiom that keeps autocompletion for the literals while still allowing any other string. CanvasDragPayload pairs a kind with an EventPayload. CanvasContainerNode is a type alias, not an interface, with a comment that this makes it assignable to EventPayload, because interfaces lack the implicit index signature. CanvasResolvedDrop holds a parent path, an index and an optional container address. CanvasDropTarget has a level, a container node and an optional resolvePath function that maps a cursor to a position. CanvasDropEvent bundles payload, target, cursor and resolved.

```mermaid
classDiagram
CanvasDropEvent --> CanvasDragPayload : payload
CanvasDropEvent --> CanvasDropTarget : target
CanvasDropEvent --> CanvasResolvedDrop : resolved
```

## Source and target hooks
Lines: 133-215
useCanvasDraggable wraps dnd-kit's useDraggable with a payload under a data key. Its result type is built with Omit and ReturnType to narrow the role attribute to a declared ARIA role, and the code splits role from the other attributes by rest destructuring and keeps it only when isAriaRole accepts it. The style sets a cursor, half opacity while dragging and touchAction none. The comment explains that the source gets no transform, because the drag overlay follows the cursor, and a second moving element would be hit by elementFromPoint instead of the target. useCanvasDroppable wraps useDroppable, storing the target and the accepted kinds, defaulting to pattern and behavior.

## Turning a drop into a bus event
Lines: 217-299
CanvasDndProviderProps declares children, an onDrop override and a renderOverlay function. dropBusEvent shapes one drop into an event name and payload, or null. It builds an at object from the resolved position, then branches on the payload kind. Each branch reads a field from the payload's data, checks with typeof that it is a string, warns and returns null if not, and otherwise returns the event with spread payload fields. The move case adds toParentPath and toIndex when a position resolved. Unknown kinds log at debug. defaultEmit calls dropBusEvent and emits on the bus.

## The provider
Lines: 301-422
CanvasDndProvider reads the event bus, creates sensors without the sortable keyboard getter, and keeps the active payload in state. A ref tracks the real pointer position with a native pointermove listener, because dnd-kit's own delta includes scroll compensation that skews the position by large amounts. handleDragStart records the start position, adds the listener and stores the payload. handleDragEnd removes the listener, reads the payload and the drop target from dnd-kit data, checks the accepted kinds, resolves the path from the tracked cursor, builds the CanvasDropEvent, runs onDrop and emits the default event unless suppressed. handleDragCancel cleans up. The render returns a DndContext with the shared collision function, a context provider for the active kind and, only when a renderer is given, a DragOverlay with pointer events none, so hit testing sees the drop target and not the overlay.

```mermaid
sequenceDiagram
participant P as Palette tile
participant D as CanvasDndProvider
participant T as Drop target
participant B as Event bus
P->>D: drag start with payload
D->>T: resolvePath cursor
D->>B: UI PATTERN_DROP
```

The AVL canvas components, defined elsewhere, use these hooks and this provider.
