## What this file is for
Lines: 1-53
This module defines a server whose kernel answers its own row requests from a store the host supplies, so the host answers only the rest: http, os, secrets, credentials, clock, random and services. The wire is the one of ServerApi. A flight that still waits on the host lists only the requests the host owns, and resume takes only those answers.

The imports bring ServerApi and ApiError from the crate, wire types from orbital_core, the EntitySource trait, query and write capabilities, and standard HashMap, Arc and Mutex. Flight is a small Copy enum with two kinds, Dispatch and Resolve, because dispatch flights and row-set resolve flights have separate id counters. StoreCapabilities holds optional query and write capabilities, declaring what the host's store honors. StoredServer owns a ServerApi, an Arc of a trait object, dyn EntitySource, for the store, and two Mutex-guarded maps from flight id to answers already given. is_row_request uses the matches macro to say whether a wire request is one of the row operations, and json is a generic helper serializing into JavaScript-readable JSON.

```mermaid
flowchart LR
A[Host] --> B[StoredServer]
B --> C[ServerApi]
B --> D[EntitySource]
```

## Construction and flight control
Lines: 54-166
new builds the ServerApi, parses the resolved schema again, and serializes the two capability documents once. It then walks every orbital and each entity, the main one chained with the auxiliary ones through std::iter::once and chain. A let else statement skips entities that are not inline. For each inline entity it binds its collection to the store and declares the capabilities to the kernel. The api accessor exposes everything that is not a flight.

start, resume, next, resolve_rows, resume_resolve and abandon are the flight operations. Each calls the ServerApi and then pump, so the row asks are answered locally before anything reaches the host. next parses the queued request, pumps its progress if there is one, and puts the result back. held_of picks the right map by kind and takes its lock, recovering the guard from a poisoned lock with into_inner. go_on merges the host's replies with the answers held back earlier, then resumes.

```mermaid
sequenceDiagram
Host->>StoredServer: start
StoredServer->>ServerApi: start
StoredServer->>EntitySource: answer rows
StoredServer->>Host: host asks only
```

## The pump loop
Lines: 167-227
pump is the core. It loops: parse the progress, and return it unchanged unless its status is await. For an awaiting progress it reads the flight id and the list of requests, takes the answers held for this flight, and goes through each pending request. It parses the wire request and converts it to an IoRequest. If it is a row request, a BlockingHost over the store answers it at once, and the answer is pushed with the request id. Other requests go to a host-owned list. If any host-owned request remains, the progress is rewritten to list only those, the answers so far are stored in the held map and the progress is returned. If every request was a row request, all answers are sent through resume and the loop goes round again. The then method on a bool builds an Option lazily, and std::mem::take empties the request list while keeping its place.

## Native handles and the Slot
Lines: 228-318
ServerHandle is a tuple struct wrapping a ServerApi for a native binding where the host answers every ask. It forwards fork, fork_program, plain, plain_lazy, start, resume, next, holds_lane, the session streams, resolve_rows, resume_resolve and abandon. plain_lazy takes an Arc of a LazySource so the kernel can load lazy orbitals.

Slot is a generic wrapper over a Mutex holding an Option of an Arc, used by bindings whose free call must empty a handle. take drops the value, and get clones the Arc or returns the message that the server was freed, so any call after free is an error. The crate root and the native bindings use StoredServer where the host has a store and ServerHandle where it does not.
