## What this file is for
Lines: 1-33
This file adds request-scoped performance timing using AsyncLocalStorage and perf_hooks, surfaced as a Server-Timing response header. It is Node-only, and the header says it is exposed only through the logger timing subpath, so the browser-safe main entry never pulls in async_hooks or perf_hooks. It is typed against Node's http types, so Express, connect or raw http all work.

Imports are AsyncLocalStorage, performance, the IncomingMessage and ServerResponse types, the Logger and LogData types and nodeEnv. TimingStore is a type alias for a Map from name to accumulated milliseconds.

The store is created through a Symbol.for key on globalThis. The comment explains that with pnpm the package can be duplicated, and without a shared global, profile calls from a dependency would not reach the store the app's middleware created. Symbol.for returns the same symbol across module copies, and the casts to a Record with a symbol key are local. timingStore is the exported result.

## Recording and timing
Lines: 35-53
PROFILING_ENABLED is true when the mode is not production. record adds milliseconds under a name into the active request store and does nothing off the request path, since getStore returns undefined there. time is a generic async function: it runs a function, which may return a value or a promise, and a finally block records the elapsed time even when the function throws.

## Serializing the header
Lines: 55-70
NON_TOKEN is a global regular expression for characters not allowed in a header token. serializeServerTiming takes a store with a default parameter reading the active store, returns an empty string for an empty store, and builds name semicolon dur equals value pairs rounded to one decimal, joined with commas.

```mermaid
flowchart LR
A[record] --> B[TimingStore]
C[time] --> A
D[profile] --> A
B --> E[serializeServerTiming]
```

## profile
Lines: 72-99
profile is generic and takes a logger narrowed with Pick to its debug method, a phase name, a function and optional metadata. In production it simply returns the function's result, so there is no overhead. Otherwise it times the function and, in a finally block, records the elapsed milliseconds and logs a line starting with the text PROFILE, merging the metadata with spread. Because the log call runs in finally, a thrown error is still measured and then propagates.

## The middleware
Lines: 101-125
timingMiddleware takes the request, the response and a next function. It runs the rest of the request inside timingStore.run with a fresh Map, so every record call in that asynchronous context lands there. It replaces res.end with a wrapper that records a total time, sets the Server-Timing header if the headers are not yet sent and the header is not empty, and calls the original end with apply. The comment says end is an overloaded method, so the assignment needs one precise assertion with as typeof res.end.

```mermaid
sequenceDiagram
Server->>timingMiddleware: request
timingMiddleware->>timingStore: run new Map
timingMiddleware->>Handler: next
Handler->>timingMiddleware: res.end
timingMiddleware->>Client: Server-Timing header
```

The tsup config lists this file as its own entry, which is what makes the subpath available. Applications that serve HTTP install the middleware, and any package can call profile.
