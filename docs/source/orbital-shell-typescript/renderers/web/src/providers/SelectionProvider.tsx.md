## What this file is for
Lines: 1-50

SelectionProvider tracks which entity is currently selected. The header explains it is kept apart from the event bus provider so the bus stays pure publish and subscribe. It listens for UI:VIEW and UI:SELECT to set the selection, and for UI:CLOSE, UI:DESELECT and UI:CANCEL to clear it, then hands the selected entity to any component that asks.

The imports are the React hooks, the BusEvent and EntityRow types from the core package, useEventBus from the core module, and createLogger from the logger package. A module-level log is created under the name almadar:ui:selection.

SelectionContextType is a generic interface with a type parameter T that defaults to EntityRow. It has selected, which is T or null, setSelected, clearSelection and isSelected. A generic with a default lets callers narrow the row type while the common case needs no annotation. The context itself is created with a default of null and the non-generic type.

## Props and the default comparison
Lines: 52-71

SelectionProviderProps holds children, an optional debug flag and an optional compareEntities function taking two rows and returning a boolean. defaultCompareEntities is a const arrow function. It returns true for the same reference, false if either side is missing, and otherwise true only when a.id is defined and equal to b.id. Comparing by id means two different object copies of one row count as the same selection.

## The provider body
Lines: 73-192

The component reads the event bus with useEventBus and keeps the selection in useState. Three callbacks are wrapped in useCallback, which keeps their identity stable across renders unless the listed dependencies change. setSelected updates state and, when debug is on, logs through a closure so the log data is built lazily. clearSelection sets state to null. isSelected compares with compareEntities when something is selected.

A useEffect subscribes to the bus. handleSelect reads event.payload?.row with optional chaining, checks it is a non-array object, and calls setSelected with a cast to EntityRow. handleDeselect calls clearSelection. The effect registers five handlers with eventBus.on, which returns an unsubscribe function for each, and its cleanup calls all five. Returning a cleanup from an effect is how React avoids leaked subscriptions.

The context value object is built each render and given to the Provider.

```mermaid
flowchart LR
A[UI VIEW and SELECT] --> B[handleSelect]
C[UI CLOSE DESELECT CANCEL] --> D[handleDeselect]
B --> E[selected state]
D --> E
```

## Hooks and use in the crate
Lines: 194-239

useSelection is generic and returns the context, throwing an Error when no provider exists. Its return uses an intersection type cast to bridge the non-generic context and the generic result. useSelectionOptional returns the context or null instead of throwing. The file exports SelectionContext at the end.

OrbitalProvider nests this provider, and drawers and detail panels read the selection. The EventBusProvider that SelectionProvider must sit inside is defined elsewhere.

```mermaid
sequenceDiagram
participant Table
participant EventBus
participant SelectionProvider
participant Drawer
Table->>EventBus: UI SELECT with row
EventBus->>SelectionProvider: handleSelect
Drawer->>SelectionProvider: useSelection
```
