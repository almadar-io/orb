## What this file is for
Lines: 1-25
This file holds an in-memory store for a shared entity, one that several traits write to and one render trait paints. The header explains the design. Each writer adds field writes every tick. The store is keyed by entity id, never by trait, so writers with disjoint fields do not collide. runTickFrame folds each writer's writes into a running scratch so a later writer sees an earlier writer's writes from the same frame, and commits once per frame, which is the only point that notifies subscribers.

The imports are React hooks, the types EntityFieldWrite and EntityFrameState from core, mergeEntityFrame from core, and a logger. EMPTY_ENTITY_STATE is one shared empty object, so reading an unknown entity returns the same reference every time, which matters for change detection.

## Types
Lines: 27-50
SharedEntitySubscriber is a callback with no arguments. SharedEntityWriter is a function from the scratch state to a readonly array of field writes; the comment says it is pure and never commits. SharedEntityStore is an interface with getSnapshot, subscribe returning an unsubscribe function, commit, and seed. The comment on seed explains it sets initial state only if nothing is committed and does not notify, so it is safe during render, and that both execution paths seed from declared defaults.

## The store factory
Lines: 52-105
createSharedEntityStore is a plain function with no React, so a clock owner can hold one. It keeps two Maps in closures: states and subscribers, the second mapping an id to a Set of callbacks. A closure is a function that keeps access to variables from where it was made, so the maps stay private and are not visible to callers.

getSnapshot returns the stored state or the shared empty one. subscribe finds or creates the set, adds the callback and returns a function that removes it and drops the empty set. commit stores the state and calls every callback inside try and catch, logging a failure so one bad subscriber cannot stop the rest. seed writes only if the id is absent.

```mermaid
classDiagram
SharedEntityStore --> getSnapshot
SharedEntityStore --> subscribe
SharedEntityStore --> commit
SharedEntityStore --> seed
```

## React access
Lines: 107-159
useSharedEntityStore keeps the store in a ref and creates it once, giving one instance for the component's lifetime. The comment explains that a compiled path generates one hook per trait, so several trait hooks need the same store. SharedEntityStoreContext is a React context holding the store or null, and useSharedEntityStoreContext reads it, throwing an Error with a clear message if no provider exists. The comment says the JS runtime path does not use it today.

useSharedEntitySnapshot calls useSyncExternalStore with a subscribe function and a snapshot getter, so the render trait re-renders exactly when its entity is committed.

## Running a frame
Lines: 161-180
runTickFrame takes an entity id, an ordered list of writers and a store. It starts with the current snapshot and, for each writer, calls it with the scratch and merges the result with mergeEntityFrame, which the comment says works at field level. It then commits once and returns the result. It owns no timer; a kernel clock or a requestAnimationFrame loop calls it. Other parts of the renderer and generated code use these functions.
