## What this file is for
Lines: 1-5
This file is a registry of active traits and their state machines, kept for debugging. It mirrors the tick registry's design: module-level state, change listeners and a subscribe function. The registry holds functions that build the data when it is read, so no copy is made while nobody is asking.

## Debug data types
Lines: 7-32
TraitTransition has from, to and event names and an optional guard. TraitGuard has a name and an optional last result. TraitDebugInfo holds an id, a name, the current state, the list of states, the transitions, the guards and a transition count. TraitSource is a function type that returns a TraitDebugInfo. The comment says it is built when read, so registering a source is cheap.

```mermaid
classDiagram
TraitDebugInfo --> TraitTransition : transitions
TraitDebugInfo --> TraitGuard : guards
```

## Registering sources
Lines: 34-50
The module holds a Map of sources and a Set of listeners. registerTraitSource stores the source under an id, notifies listeners, and returns a removal function. That function first checks that the stored source is still the one it registered, and only then deletes and notifies. This identity check means a stale cleanup, for example from a component that was replaced under the same id, cannot remove a newer registration. A closure captures id and source for this purpose.

## Readers and subscription
Lines: 52-68
getAllTraits calls Array.from on the values with a map function that runs each source. getTrait uses optional chaining to call the source if one exists. subscribeToTraitChanges adds a listener and returns an unsubscribe function. clearTraits empties the map and notifies. The debug panels elsewhere in the renderer read the registry, and the code that mounts traits registers sources. Both are defined elsewhere.

```mermaid
sequenceDiagram
participant Mount as Trait mount
participant Registry
participant Panel as Debug panel
Mount->>Registry: registerTraitSource
Registry-->>Panel: listener called
Panel->>Registry: getAllTraits
Registry-->>Panel: info built per source
```
