## What this file is for
Lines: 1-71
useDataDnd is a hook with the shared drag and drop machinery for two list molecules, DataList and DataGrid. Both expose the same drag props, and the header lists them: a drag group, an accepts rule, sortable, a drop event, a reorder event and an item id field. A container that sets any of them becomes a zone. The first zone above others in the tree creates the DndContext from the dnd-kit library, and inner zones find that root through React context and reuse it. The root's drag end handler reads zone data and emits events on the bus.

The imports come from dnd-kit core, sortable and utilities, the logger, core types and the renderer's core barrel. DataDndProps is the exported props interface. It adds positionEvent, which is emitted once per item after a drop, so every item gets a new position, and dndRoot, which makes a container the root without being a zone itself.

## Internal types and the context
Lines: 73-126
ZoneMeta describes a registered zone: its group, its events, the ids of its items, the raw items from the consumer and the id field name. ActiveDrag holds the source group and the measured height of the dragged item, used to reserve a placeholder slot in another zone. RootContext is the interface the root offers to inner zones: functions to register and unregister a zone, the active drag, the group being hovered, a ReadonlyMap of optimistic orders per group, and a clear function.

RootCtx is a React context created with null as its default, so a hook can tell whether a parent root exists. UseDataDndArgs extends DataDndProps with items and a layout of list or grid. UseDataDndResult lists what the hook returns: flags, a wrapContainer function, a SortableItem component and the ordered items.

## State, optimistic order and registration
Lines: 128-269
The hook destructures its arguments, with dndItemIdField defaulting to id. A zone is any container with a group, accepts or sortable. The container is the root when it is enabled and has no parent root in context. useId gives a unique zone id, and the group defaults to the drag group, then accepts, then that id.

The root keeps an optimistic order in a Map held in useState, with a ref that always points to the latest map, so event handlers avoid stale closures. The ordered items a consumer renders come from this shared map when it has an entry, and from the items prop otherwise. The item ids are built into a signature string and memoised by that string, so the array keeps its identity when ids do not change; the comment says a fresh array each render makes dnd-kit measure forever. An effect clears the optimistic order when the real items change, for example after a refetch.

A ref holds a Map of registered zones. An effect registers this zone with the root, or with itself when it is the root, and returns a cleanup that unregisters it, the usual subscription pattern.

```mermaid
flowchart LR
A[inner zone] -->|registerZone| B[root zonesRef]
B --> C[onDragEnd lookup]
D[items prop] --> E[optimistic orders]
E --> F[orderedItems]
```

## Resolving the drop and emitting events
Lines: 271-400
useAlmadarDndSensors and almadarDndCollisionDetection come from a hook file elsewhere. findZoneByItem and findZoneByGroup scan the registered zones. handleDragEnd is the main handler. It finds the source zone, the one whose raw items held the dragged id, and the target zone, the one whose optimistic items hold it now, with the old and new indexes. If either is missing, it logs and stops.

emitPositions renumbers a zone: for each item in its order it emits the position event with the index times 1000, because setting only one position would tie with unchanged items. For a move between zones it emits the drop event with the id, source group, target group and new index, then renumbers both zones. For a move inside one zone it skips a no-op and otherwise emits the reorder event and renumbers.

```mermaid
sequenceDiagram
User->>DndContext: drop item
DndContext->>Root: handleDragEnd
Root->>EventBus: UI dropEvent
Root->>EventBus: UI positionEvent
```

## Sortable items and drop zone shell
Lines: 402-490
SortableItem is a component created with useCallback so its identity stays the same, since a fresh component type each render would remount the zone. It calls useSortable, takes the attributes, and removes the role from them, which it re-adds only when isAriaRole accepts it. The wrapper Box gets a transform style from the CSS helper, lower opacity while dragging, a grab cursor and a raised z-index.

DropZoneShell is also memoised, and a comment gives the reason: a component type created each render makes the droppable re-register in a loop until React stops it. It uses useDroppable and reads the root context. It decides whether this zone is hovered from the root's overZoneGroup, because dnd-kit reports the inner item as the over target, not the wrapper. A ring style marks a hovered zone, and logging calls trace the state.

## Drag handlers
Lines: 492-616
rootContextValue is a memoised object passed to the provider. handleDragStart finds the source zone, measures the dragged item's initial height, with 64 as a fallback, and sets the active drag. handleDragOver reads the group from over data and stores it. It finds the source zone by searching current items, and the target zone by group. For the same zone it calls arrayMove, from dnd-kit, inside a state update function that returns the previous map when nothing changes. For different zones it removes the item from the source list and inserts it into the target list at the hovered index, or at the end, and skips the work if the item is already in the target. handleDragCancel clears the state, and handleDragEndWithCleanup calls handleDragEnd and then clears the placeholder state.

## wrapContainer and the result
Lines: 618-676
wrapContainer returns the children as they are when drag and drop is off. In root only mode it wraps the children in the context provider and a DndContext. For a zone it builds DropZoneShell with a SortableContext, using the grid or vertical list strategy by layout, and adds the DndContext and provider only when this zone is the root. The hook returns the flags, wrapContainer, SortableItem and the ordered items.

DataList and DataGrid call this hook and use these pieces. Their code is in other files.
