## What this file is for
Lines: 1-30

This file defines the browser client's circuit store: each trait's state and entity frame as the kernel last reported them. The header says snapshot and restore are the JavaScript twin of two Rust functions in orbital-core, used as the rollback point for optimistic dispatches. subscribe and getVersion let a React adapter drive useSyncExternalStore without the store knowing about React.

The imports are AwaitingRegistry from the awaiting file, StateBook from a state-book file defined elsewhere, and types from the core package and its kernel-wire subpath, plus RollbackCause and TransitionObserver. TraitSnapshot is an interface with a state string and a frame that is a row or undefined. The comment says undefined mirrors the Rust null case: restoring must leave the row absent and not invent one. FrameOutcome is a union of applied, stale and gap, explained in a doc comment: stale means the delta is behind the painted version and is dropped so an old repaint never overwrites a newer value, and gap means it starts past the painted version, so the caller asks the kernel for the frames since that version.

## The store interface
Lines: 39-79

CircuitStore lists readonly states, a StateBook, readonly frames, a Map from frame key to row, and a readonly frameVersion. applyFrames takes a FrameDelta and returns a FrameOutcome. It paints the kernel's frame delta and merges nothing by its own rules. awaiting is the registry. snapshot captures a trait's state and frame row for an optimistic dispatch's pre-commit rollback point, with an optional frame key for shared entities. restore rolls a trait back: the state through a reconcile write that does not evaluate guards, and the frame by replacing it, never merging, because an optimistic commit may have added fields that a merge would keep. notify tells subscribers state changed, and the comment says callers call it once after finishing writes and the store never fires it by itself. subscribe and getVersion are the external store pair.

```mermaid
classDiagram
class CircuitStore
CircuitStore --> StateBook : states
CircuitStore --> AwaitingRegistry : awaiting
CircuitStore : frames
CircuitStore : applyFrames
CircuitStore : snapshot
CircuitStore : restore
```

## The memory implementation
Lines: 81-132

createMemoryCircuitStore takes an optional array of trait definitions and an optional observer, and builds a StateBook, a frames Map, a Set of listeners and counters for version and frame version, plus the current frame session. The comment says per-request or long-lived use is only a matter of how long the caller holds the store.

The returned object uses a getter for frameVersion so reads always see the live value. applyFrames first checks, when the delta has a session, whether it is a snapshot, meaning it starts at zero with a leading clear operation. A snapshot always lands. Otherwise the delta must start at the current version and be from the same or an unset session. If it is behind or equal to the painted version in the same session it is stale. If it does not line up otherwise it is a gap. When accepted, the session and version are updated.

Then a switch over each operation's first element applies it. clear empties the frames. del deletes a key. put stores a copy of a row, made with object spread. set merges fields into existing frames, creating one when none exists. Copying rows keeps the stored data independent from the caller's objects. The function returns applied.

## Snapshots, restore and notification
Lines: 133-167

snapshot uses the frame key or the trait name, reads the current state from the state book with a default of an empty string, and returns a copy of the frame. restore rolls the state back with rollbackState when the snapshot state is non-empty, and replaces or deletes the frame row. notify bumps the version and calls each listener. subscribe adds a listener and returns its remover, and getVersion returns the counter.

```mermaid
stateDiagram-v2
[*] --> Painted
Painted --> Painted : applied
Painted --> Painted : stale dropped
Painted --> NeedsSnapshot : gap
NeedsSnapshot --> Painted : framesSince applied
```

The client kernel and the local fold module paint into this store, and a React adapter subscribes to it. The state book and frame types are defined elsewhere.
