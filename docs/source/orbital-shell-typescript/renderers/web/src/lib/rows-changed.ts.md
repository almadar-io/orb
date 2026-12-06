## What this file is for
Lines: 1-10
This file implements the renderer's reaction to EXEC-RENDER-3. As its header says, the kernel repaints a slot holding a row-set reference with the unchanged marker and flags the entry with a rows-changed repaint, and the renderer then re-resolves every reference of the entity types that content holds. It imports isRowSetMarker from core, the SlotPropValue type from the UISlotContext provider and the RowSetResolver type from the sibling resolver module.

## collect and rowSetEntityTypes
Lines: 12-31
collect is a recursive walk over a slot value that adds entity type names to a Set passed in as an out parameter. It stops at null and non-objects. A row-set marker contributes its ref entityType and ends that branch. Arrays recurse over items, dates are skipped, and any other object recurses over its values. The casts to SlotPropValue are needed because Object.values and array iteration lose the narrower type. rowSetEntityTypes creates the set, runs collect and returns it as a ReadonlySet, which tells callers they may not add to it.

```mermaid
flowchart LR
A[props] --> B[collect]
B --> C[isRowSetMarker]
B --> D[entity type set]
```

## notifyRowsChanged
Lines: 33-36
notifyRowsChanged takes an optional resolver and the props. With no resolver it returns at once. Otherwise it loops over the entity types found in the props and calls rowsChanged on the resolver for each. The resolver then marks its held references of that type as loading and fetches them again.

```mermaid
sequenceDiagram
participant Flush as slot flush
participant Notify as notifyRowsChanged
participant Resolver as RowSetResolver
Flush->>Notify: resolver and props
Notify->>Resolver: rowsChanged per type
```

## How the crate uses it
Lines: 35-36
The slot flush sink, defined elsewhere, calls notifyRowsChanged when an entry carries the rows-changed flag. The resolver it calls is created in row-set-resolver.ts.
