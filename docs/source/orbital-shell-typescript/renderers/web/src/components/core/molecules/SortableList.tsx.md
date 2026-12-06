## What this file is for
Lines: 1-38

This file defines SortableList, a list whose items the user can reorder by dragging. The header says it differs from DataList: DataList only reads and acts, while SortableList owns drag handles and emits a reorder event with the from index, the to index and the item. It sits in the web renderer's molecules folder, and the drag logic itself lives in a hook, useDragReorder, in the hooks folder, defined elsewhere.

EMPTY_ITEMS is a module-level empty readonly array. Using one shared constant as a default value means the default has the same identity on every render, which stops effects that depend on the array from re-running.

SortableListProps extends A11yProps. It has items typed as a readonly array of EntityRow, a renderItem function from an item and an index to a React node with a comment on how a .lolo file supplies it, and a reorderEvent typed EventEmit with a payload of fromIndex, toIndex and the item. The doc tags at-entityRow and at-payloadFor tell tooling which fields describe the row and the extra payload. reorderPayload is an optional EventPayload, dragHandlePosition is left or right, and className is optional. The capabilities tag lists phrases such as to-do list and ranked list.

## Safe event bus and setup
Lines: 39-80

useSafeEventBus wraps useEventBus in a try and catch and falls back to an object with do-nothing emit, on and once. That keeps the list usable outside a provider.

SortableListInner is a function declaration that destructures its props directly in the parameter list, giving items the shared empty default. initialItems normalizes the value: an array is used as is, a single truthy value is wrapped in an array, and anything else becomes an empty array. The code guards against callers that pass a single row.

handleReorder is a useCallback that emits UI: plus the reorder event with the indexes and the item, then spreads reorderPayload last, so extra payload fields are added to the event. The hook useDragReorder is called with a type argument of EntityRow, the starting items and the callback, and returns the ordered items, the dragged and hovered indexes, an isDragging flag, and two prop getters, getDragHandleProps and getItemProps.

```mermaid
flowchart LR
A[initialItemsProp] --> B[initialItems]
B --> C[useDragReorder]
D[handleReorder] --> C
C --> E[items]
```

## Rendering
Lines: 81-147

The VStack maps each item with its index. For each, it calls getItemProps and getDragHandleProps for that index, and uses object destructuring with rest to pull out one ARIA attribute from each and keep the remaining props. This lets the code re-apply aria-grabbed and aria-dropeffect explicitly, with a cast on aria-dropeffect to the exact type React expects.

isBeingDragged and showDropIndicator are derived from the hook's state: the indicator shows on the hovered row while a drag is active and the hovered row differs from the dragged one. The drag handle is a Box with a grip icon and the handle props spread in. The item Box gets the item props, an optional indicator line, and an HStack that fades the dragged item. The handle is placed on the left or right according to the prop. The item content comes from calling renderItem when it is a function, or from JSON.stringify of the row as a fallback. The key is the index, which is reasonable since the list itself is reordered by index.

```mermaid
sequenceDiagram
dragHandle->>useDragReorder: getDragHandleProps
useDragReorder->>handleReorder: fromIndex toIndex item
handleReorder->>eventBus: emit UI reorderEvent
```

The component is exported as SortableList by assigning the inner function to a const, and displayName is set through a cast to React.FC. Which pages use it is defined elsewhere; the listener for the reorder event lives in a trait outside this file.
