## What this file is for
Lines: 1-13
This file holds the hooks that every list component shares for row actions: filtering which actions a row shows, building the event payload, resolving a destination and firing an action while tracking busy state. The header says the viewer, written @user in the language, is bound once from the ambient UserProvider.

It imports useUser from the providers folder, types from core, helper functions from lib/row-action-when whose logic is defined elsewhere, and usePendingRows and useEventBus from the renderer's core module.

## Filtering and payload hooks
Lines: 14-36
useRowActions returns a generic function. Its return type has a type parameter A extends RowConditionalAction, so it works for any action type that has the conditional fields, and it takes a readonly array and a row and returns a readonly array of the same type. It reads the user from context and wraps actionsShownForRow in useCallback with the user as the only dependency, so the function changes when the viewer changes.

useRowActionPayload has the same shape. It returns a function that calls rowActionPayload to build the payload of an action for a row. The doc comment says the payload is id and row plus the action's declared payload, with the viewer bound as the user.

## Resolving a route
Lines: 38-42
useRowActionRoute returns a function that resolves an action's destination for a row, using the same viewer. The comment says an unresolvable one throws a RowActionRouteError, defined elsewhere.

## Firing with pending state
Lines: 44-62
useRowActionFire is generic over A extends RowConditionalAction intersected with an optional event string. It gets the event bus, the payload builder and the pending-row functions isRowPending and activateRow. fire returns early when the action has no event. Otherwise it calls activateRow with the row key and a function that receives a pending key and emits UI: plus the event name with the payload and the pending key as options. The comment says the row stays pending until every dispatch the action started has settled, tracked in lib/pendingDispatch. The hook returns fire and isRowPending.

```mermaid
flowchart LR
A[useUser] --> B[useRowActions]
A --> C[useRowActionPayload]
C --> D[useRowActionFire]
E[usePendingRows] --> D
```

## Row keys
Lines: 64-67
rowPendingKey returns the row's id as a string when it is neither undefined nor null, otherwise a hash sign plus the index. Lists use these hooks to draw buttons and run them; the list components are defined elsewhere.
