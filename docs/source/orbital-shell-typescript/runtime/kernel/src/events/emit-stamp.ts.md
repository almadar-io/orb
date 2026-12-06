## What this file is for
Lines: 1-18
This file holds the one function that stamps where an emitted event came from. The header explains it was pulled out of the server runtime's executeEffects emit handler, so every execution path stamps events the same way. A past gap, G-RUNTIME-030, was this decision existing twice with different outcomes: a stamp missing the orbital, trait and event ids never matched an id-scoped listens matcher, and the fan-out silently died.

It imports the BusEventSource, EventId, OrbitalId and TraitId types from the core package, with import type. The ids are optional dual carry: when absent the stamp is name-only and routing is by name, and when present routing is by id.

## The identity interface
Lines: 19-36
StampEmitIdentity is an interface with two required strings, orbitalName and traitName, and four optional fields: orbitalId, traitId, emitContractEventId and originClientId. The ids use branded types from core, which are distinct named types over strings so one kind of id cannot be passed as another. The comment says the emit contract's event id is the single canonical one, because a listener's own declared id can be stale.

```mermaid
classDiagram
StampEmitIdentity --> OrbitalId : orbitalId
StampEmitIdentity --> TraitId : traitId
StampEmitIdentity --> EventId : emitContractEventId
```

## stampEmitSource
Lines: 38-65
stampEmitSource takes an optional existing source and the identity and returns a BusEventSource. It uses the given source or builds a new one from the two names, through the nullish coalescing operator. Then four guarded assignments fill orbitalId, traitId, eventId and originClientId only when the stamp does not have them and the identity does. It mutates the given source and returns it, and never overwrites a field already set.

```mermaid
flowchart LR
A[StampEmitIdentity] --> B[stampEmitSource]
C[Existing source] --> B
B --> D[BusEventSource]
```

## How the crate uses it
Lines: 65-65
The package index re-exports it. The server and per-request execution paths, defined elsewhere, call it in their emit handlers. The EventBus in this folder carries the stamped source on each event, and the routing key comes from the id-keyed route helper defined elsewhere.
