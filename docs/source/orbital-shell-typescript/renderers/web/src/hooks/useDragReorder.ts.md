## What this file is for
Lines: 1-35
This file defines useDragReorder, a hook that manages drag to reorder state for a list. It uses pointer events, not the HTML5 drag API, so it works on mobile. Components route the result through the event bus by emitting a UI event with a payload, so the hook itself does not talk to the bus; it calls an onReorder callback.

It starts with use client and imports useCallback, useRef, useState and the React types. DragReorderResult is a generic interface with a type parameter T for the item type. It lists the reordered items, the dragged index, the drop target index, an isDragging flag, and two functions that return props objects: getDragHandleProps for the handle and getItemProps for each list item. The return types include aria attributes, role button and style objects. Using index minus one as the idle value keeps the types plain numbers.

```mermaid
flowchart LR
A[getDragHandleProps] --> B[pointer down]
C[getItemProps] --> D[pointer move]
D --> E[dragOverIndex]
B --> F[dragIndex]
```

## State and syncing
Lines: 37-60
useDragReorder is generic over T and takes the initial items and an onReorder callback with the from index, the to index and the moved item. State holds the items and the two indexes. A ref holds the last items array. The code compares the incoming array with the ref during render and, when different, updates the ref and calls the state setter. Setting state during render is allowed in React for derived state, since React re-runs the component immediately, but it must be guarded by a condition, as it is here.

handleDragStart is a function returning a handler, curried by index. It prevents default, stores both indexes and captures the pointer with optional chaining, in case the method is missing.

## Moving and ending a drag
Lines: 62-91
handleDragMove returns early when no drag is active, then finds the element under the pointer with document.elementFromPoint and walks up parent elements until one has a data-drag-index attribute. It parses that value to an integer and updates the over index if it changed and is a number. handleDragEnd, when the two indexes are valid and differ, copies the array, removes the dragged item with splice and inserts it at the new position, updates state and calls onReorder with the original item, and then resets both indexes.

## Props for handle and items
Lines: 93-128
getDragHandleProps returns the pointer down handler, a grab cursor with touchAction none, an aria-grabbed flag and role button. getItemProps returns move and up handlers, an aria-dropeffect of move, a data index attribute and a style: half opacity for the dragged item, a short transform transition during a drag, and a nested conditional that scales the dragged item and shifts items between the two indexes up or down by their own height. as const and as React.CSSProperties assertions keep the literal types. The hook returns the items, indexes, flag and the two functions.

The hooks barrel re-exports the hook and the result type, and list components elsewhere use it.
