## What this file is for
Lines: 1-60
This file tracks the busy state of the control that fired an action. A control stamps a fresh pending key on the event it emits. The bus ingress and the compiled shell's listeners mark that key busy while a dispatch runs and clear it when it settles, whether it succeeds or fails. Because bus delivery is synchronous, a key with no dispatches after emit returns is known to be idle at once.

The state is module level. counts is a Map from key to the number of running dispatches, keyListeners maps a key to a Set of callbacks, and seq is a counter. newPendingKey increments it and returns a string. beginPending adds one and notifies only on the first increment. endPending subtracts one, and at zero deletes the entry and notifies. isPending reads the count. subscribePending creates the Set on demand, adds the callback and returns an unsubscribe closure that removes empty sets.

```mermaid
flowchart LR
A[newPendingKey] --> B[beginPending]
B --> C[counts]
D[endPending] --> C
C --> E[subscribePending]
```

## Pending scopes
Lines: 62-107
PendingScopeValue is an interface of three functions: track, hasPending and subscribe. A modal holds still while an action started inside it runs. PendingScopeContext is a React context defaulting to null. usePendingScopeValue keeps a Set of keys and a Set of listeners in useRef, which survives renders without causing them. It builds the value inside a useState initializer and takes the first element of the tuple, a trick to create it once. track only follows keys that are pending and removes them when settled.

useScopeHasPending uses useSyncExternalStore with useCallback so the subscribe function is stable, and a server snapshot of false.

## Control and row hooks
Lines: 109-163
usePendingAction returns a pending flag and activate. activate creates a key, calls the supplied emit with it, and, if the key is already idle, does nothing; otherwise it tells the scope and stores the key. An effect clears the key once it is no longer pending.

usePendingRows tracks one key per row in a Map held in state. activateRow emits with a fresh key, records the row, replaces any previous subscription, and on settle removes the row only if the stored key is still its own, so a newer activation is not cleared by an older one. Cleanup runs every stored unsubscribe on unmount.

Button, table and modal components elsewhere use these hooks, and the core index re-exports the file.

```mermaid
sequenceDiagram
participant C as Control
participant H as usePendingAction
participant B as Bus
C->>H: activate emit
H->>B: emit with key
B-->>H: settle
H-->>C: pending false
```
