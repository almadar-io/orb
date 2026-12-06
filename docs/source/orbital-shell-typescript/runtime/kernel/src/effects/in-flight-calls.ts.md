## What this file is for
Lines: 1-12
This file keeps the registry of call-service calls that are still running for one app. A call declared with a key registers here while it runs, and a cancel-call aborts every call under that key. One instance is shared by every transition of the app. It is in the effects folder of the TypeScript shell's kernel package and imports nothing.

KeyedCallOutcome is a generic union: either cancelled true, or cancelled false with a value of type T. The shared cancelled field is a discriminant, so after checking it the compiler knows whether value exists. KeyedCallLease is an interface holding an AbortSignal and a release function.

## The InFlightCalls class
Lines: 13-55
The class has one private readonly Map from key to a Set of AbortController objects. An AbortController is the standard web object that makes a signal which tasks can watch to stop early. inFlight checks whether the set under a key has any members, using optional chaining and the nullish coalescing operator.

run is an async generic method. It tracks a lease, awaits the work with the signal and returns cancelled true if the signal was aborted by the time the work settled, whatever the work returned. A catch that sees an aborted signal also reports cancellation; other errors propagate. A finally block always releases the lease.

reserve returns a lease only when nothing runs under the key, else undefined. track creates a controller, adds it to the set, and returns the signal with a release closure. The closure removes the controller and deletes the key when its set is empty and still the same set; closures keep that state alive.

```mermaid
flowchart LR
A[inFlight] --> B[reserve]
B --> C[track]
D[run] --> C
C --> E[release]
```

## Cancelling
Lines: 57-69
cancelAll calls cancel for every key. cancel removes the key first, then aborts each controller, and returns true if anything was running. Deleting before aborting keeps the map consistent while abort handlers fire.

## Waiting until abort
Lines: 71-85
untilAborted takes a signal and a promise and returns a promise that rejects as soon as the signal aborts, so a provider that ignores the signal is not waited for. If the signal is already aborted it swallows the original promise's rejection so it is not reported as unhandled, then rejects. Otherwise it wraps the promise in a new Promise, adds an abort listener with the once option, and removes the listener when the original settles.

```mermaid
sequenceDiagram
Caller->>InFlightCalls: run key
InFlightCalls->>Work: signal
Caller->>InFlightCalls: cancel key
InFlightCalls->>Work: abort
```

## How the crate uses it
Lines: 85-85
The package index re-exports it. The effect executors that implement call-service and cancel-call, defined elsewhere, create the registry and call run, cancel and untilAborted.
