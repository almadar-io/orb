## What this file is for
Lines: 1-15

This file is the view's side of a dispatch that the in-process kernel already ran. The header says it reports the executed hops to the observer, paints the states, frame delta and sticky callsite payloads into the circuit store, and then notifies subscribers. It is one implementation for every response the kernel produces: a dispatch, a mount seed, a posted leg's fold or a tick frame.

The imports are types: EventResponse from the core package, FrameDelta from its kernel-wire subpath, LocalFoldKernel from the client-kernel file, CircuitStore, and TransitionObserver from a trait-types file defined elsewhere. FramesSince is a function type that takes a version number and returns a FrameDelta, the kernel's own framesSince, which gives a snapshot of frames for a painter.

## Painting states and frames
Lines: 16-27

paintStates loops over the response's states with Object.entries. For each trait it reads the store's current state and, only when it differs, calls seedState. Skipping equal values avoids needless writes. The comment says rows are no longer painted here, because they are the kernel's frame delta.

paintFrames returns when there is no delta. Otherwise it applies the delta to the store, and if the store answers gap, meaning the delta starts past the painted version, it asks the kernel for the snapshot since the store's frame version and applies that. A gap thus heals itself in one call.

## Painting a response and tracing it
Lines: 29-49

paintResponse paints the states and then the frames from the response. traceResponse returns when there is no observer. Otherwise it loops over the response's transition hops, or an empty array if none with the nullish operator, and calls onTransition with the trait name, from, to, event, effects, and optional firedArm, guardResult and observed fields. Each optional field is added by a conditional spread, so absent values leave no key. Reporting hops here is what lets debuggers and verifiers see a transition the kernel ran.

```mermaid
flowchart LR
A[EventResponse] --> B[traceResponse]
A --> C[paintStates]
A --> D[paintFrames]
D -->|gap| E[framesSince]
```

## The fold object
Lines: 51-65

LocalFoldOptions has the store, framesSince and an optional observer. createLocalFold returns an object of type LocalFoldKernel with one async function, foldLocalResponse, taking a response and two flags. When traceHops is true it traces the response, then it paints the response, then, when notify is true, it calls the store's notify once. A tick frame folds several responses and notifies only on the last, which keeps subscribers from re-rendering for each one.

```mermaid
sequenceDiagram
participant Caller
participant foldLocalResponse
participant CircuitStore
Caller->>foldLocalResponse: response and flags
foldLocalResponse->>CircuitStore: paint states and frames
foldLocalResponse->>CircuitStore: notify
```

The client kernel in the UI package builds a local fold over its circuit store and the kernel's framesSince. The LocalFoldKernel type is defined in client-kernel.
