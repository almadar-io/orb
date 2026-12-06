## What this file is for
Lines: 1-5
This file is a small registry that tracks scheduled tick executions for debugging. A tick is a timed event of a trait in the Orbital runtime. The header calls it a tracking aid, so the data is shown in debug panels and does not drive the runtime.

## TickExecution and module state
Lines: 7-36
TickExecution is an interface with an id, the trait name, a display name, the tick name and the interval. It records the last run, the last executed time that may be null, the next execution that may be null, a run count, an execution count, an average execution time and active flags. It carries an optional guard name and whether the guard passed. Some fields look duplicated, such as lastRun and lastExecuted, and the file does not say why. ChangeListener is a function type. Two module-level constants hold the state: a Map from id to TickExecution and a Set of listeners. A module-level singleton means every importer shares one registry.

## Mutating functions
Lines: 38-68
notifyListeners calls every listener with forEach. registerTick stores a tick by id and notifies. updateTickExecution looks up a tick, sets lastExecuted, computes nextExecution by adding the interval and increments executionCount with the postfix operator, then notifies. Mutating the stored object in place keeps references to it current. setTickActive changes isActive. unregisterTick deletes the entry. Each of these notifies so a subscribed view can refresh.

```mermaid
flowchart LR
A[registerTick] --> D[ticks map]
B[updateTickExecution] --> D
C[unregisterTick] --> D
D --> E[notifyListeners]
```

## Readers and subscription
Lines: 70-86
getAllTicks returns an array copy of the values, and getTick returns one entry or undefined. subscribeToTickChanges adds a listener and returns a function that removes it, the usual shape for a store that works with React's external store hook. clearTicks empties the map and notifies. The debug panels that list ticks, defined elsewhere, subscribe here, and the code that runs ticks registers and updates them.

```mermaid
sequenceDiagram
participant Runtime
participant Registry
participant Panel
Panel->>Registry: subscribeToTickChanges
Runtime->>Registry: updateTickExecution
Registry-->>Panel: listener called
Panel->>Registry: getAllTicks
```
