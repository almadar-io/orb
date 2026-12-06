## What this file is for
Lines: 1-9

This file holds a small registry that records which traits are waiting for a server round trip right now. The header calls it the kernel contract behind awaiting-server skeletons. The client kernel begins an entry just before a server leg is sent and ends it when the leg folds or fails. Local and hybrid traits and tick legs never enter it. Subscriptions are per trait, so only the slots that trait owns re-render. The only import is the AwaitingTrait type from the core package, defined elsewhere.

## The registry state
Lines: 10-14

AwaitingRegistry is an exported class with four private readonly fields. A Map from trait name to AwaitingTrait holds the entries. A second Map from trait name to a Set of listener functions holds the per-trait subscriptions. A Set of listeners holds those who want every change, and a numeric version counter starts at zero. The private modifier hides these from callers, and readonly stops them being reassigned, though the collections inside may still change.

## Beginning, ending and reading
Lines: 16-36

begin takes a readonly array of entries, stores each by its trait name and emits for that trait. end takes trait names and deletes each, and only emits when something was actually removed, because Map.delete returns a boolean. get returns the entry for a trait or undefined. list returns a fresh array copied from the map values with the spread operator, so callers cannot change the registry through it.

## Subscriptions and the version
Lines: 38-62

subscribe gets or creates the Set for a trait, adds the listener, and returns a closure that removes it and deletes the Set when it becomes empty, so no empty sets accumulate. subscribeAll adds to the any-listener set, for an empty slot that does not know which trait will fill it. getVersion returns the counter, which the comment calls a stable snapshot key for useSyncExternalStore. A snapshot value that only changes when state changes is what that React hook needs.

## Emitting changes
Lines: 64-69

The private emit method increments the version, calls every listener registered for the trait, using optional chaining in case there is none, then calls every any-listener.

```mermaid
sequenceDiagram
participant ClientKernel
participant AwaitingRegistry
participant Listener
ClientKernel->>AwaitingRegistry: begin entries
AwaitingRegistry->>Listener: emit trait
ClientKernel->>AwaitingRegistry: end traits
AwaitingRegistry->>Listener: emit trait
```

The circuit store creates one AwaitingRegistry and exposes it as its awaiting field. The client kernel calls begin and end around each server leg, and skeleton components subscribe by trait.
