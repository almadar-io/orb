## What this file is for
Lines: 1-7
This file holds the types the client host uses to describe a trait while it runs. The header calls them client-host types, not language contract, so they belong to this shell and are not part of the Orbital language. It imports SExpr and TraitConfig from the core package and HopObservation from the core kernel-wire entry point, all with import type.

## TraitState
Lines: 8-22
TraitState is an interface, a TypeScript shape that describes an object without producing runtime code. It has the trait name, the current state name, a previous state that is string or null, the last event that caused a transition, also string or null, and a context of type TraitConfig. The union with null is how the file says there is no previous state yet, and the compiler forces readers to handle it.

```mermaid
classDiagram
TraitState --> TraitConfig : context
```

## TransitionObserver
Lines: 24-58
TransitionObserver is the hook interface that a verifier or monitor implements. Its onTransition method is called after a transition is processed, whether or not it executed. The trace argument is an inline object type with the trait name, the from and to states, the event, an optional firedArm index, an optional guardResult, an array of effects, and an optional observed value of type HopObservation recorded only for a verifier.

Each effect entry has a type string, an args array of SExpr, a status limited to the literal union executed, failed or skipped, an optional error message and an optional duration. String literal unions let the compiler reject any other status. The onRollback method has a question mark after its name, so implementers may leave it out; callers must then use optional chaining.

```mermaid
classDiagram
TransitionObserver --> TraitState : reports on
TransitionObserver --> RollbackCause : onRollback
```

## RollbackCause
Lines: 60-61
RollbackCause is a type alias for a union of two string literals: transport-error and server-rejected. It names the two reasons an optimistic dispatch is undone.

## How the crate uses it
Lines: 61-61
The state-book file imports TraitState, TransitionObserver and RollbackCause from here and uses them to store states and report rollbacks. Other client code that records traces is defined elsewhere.
