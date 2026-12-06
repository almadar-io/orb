## What this file is for
Lines: 1-35

This file opens the browser store for a program's entities declared as persistent in the browser, and builds the in-process transport its requests run through. The header says the runtime host hook useBrowserStore and compiled static clients both open it here. The imports bring many types from the core package, orbitalInlineEntities and storesRowsInBrowser from core, the kernel host ports type, the shell-runtime ports for os and secrets, the dispatchDeclaredInput helper, IndexedDbPersistence from shell-browser storage, the sibling memory modules, the local store transport functions, tickEventKey, and a logger factory.

browserStoreName builds the database name as almadar, the app name, and optionally the locale, so a visitor's records stay in one language. BrowserStore is an interface extending BrowserDatabase with a close method. tableOf returns an entity's declared collection or its name, using the nullish operator.

## Migrating old stores
Lines: 37-126

moveTypeStores handles an older layout where rows were filed under an entity's type name. It collects the set of collection names, opens the database inside a Promise wrapper that resolves on success and rejects on error, and finds the stale entities: those whose table differs from their name, whose name is not another entity's collection, and whose object store exists. It closes the connection and returns early when nothing is stale. Otherwise it reopens at a higher version, and in onupgradeneeded it moves rows one entity at a time with a recursive local function moveOne: it creates the target store if needed, reads all old rows, reads the destination keys, puts only rows whose id is absent, deletes the old store and recurses. A row already in the collection store wins. The onblocked handler rejects with an Error when another context holds the database open. Wrapping callback-style IndexedDB requests in Promises is what lets the rest of the code use await.

adoptDatabase moves rows from a former database name into the app's database. It first runs moveTypeStores on the former one, opens it, reads each table's rows inside a try block, and closes it in finally. Then, for each table, it lists the target's ids and creates only missing rows, and finally deletes the former database. Again an existing row in the target wins.

```mermaid
flowchart LR
A[moveTypeStores] --> B[collection stores]
C[adoptDatabase] --> A
C --> D[app database]
```

## Opening the store
Lines: 128-161

openBrowserStore flat-maps each orbital through orbitalInlineEntities and filters with storesRowsInBrowser. It returns null when no entity is browser-stored, uses the given IDBFactory or the global one, and throws when there is none. It runs moveTypeStores, builds a map from entity name to table, and opens IndexedDbPersistence with the distinct table names. If a former database name differs, it adopts that database. The returned object maps each call from entity type to table before delegating to the database for create, delete and list, and passes through changes and close. This lets several entities share one collection. browserEntities repeats the flat-map and filter for later use.

## The transport options and openers
Lines: 163-217

BrowserStoreTransportOptions gathers the database name, schema, kernel module, optional factory, locale, a callService handler, secret ports, an os port and a gpu answerer. openBrowserStoreTransport opens the store. If it is null and there is no callService, it throws an Error. It builds a native memory store, then calls localStorePersistence with the schema, a persisted memory over the store or plain memory, and the memory fallback. It returns createLocalStoreTransport over openLocalKernel, adding optional fields only when set, using conditional spreads.

openBundledBrowserStore is for a compiled client's bundled browserSchema.json. It derives the database name with browserStoreName and delegates, as the comment says the kernel validates the program when it registers.

```mermaid
sequenceDiagram
participant Host
participant openBrowserStoreTransport
participant Store
participant Kernel
Host->>openBrowserStoreTransport: options
openBrowserStoreTransport->>Store: openBrowserStore
openBrowserStoreTransport->>Kernel: openLocalKernel
Kernel->>Host: EventTransport
```

## The browser host and its ticks
Lines: 219-374

BrowserHostOptions adds onDevice model ports and browser tabs to the earlier options. InputDispatchListener is a function type for hearing declared inputs. BrowserHost extends EventTransport with onInputDispatched, routeMounts and close. Two loggers and a TICK_PASS_MS constant of 16 are declared.

openBrowserHost builds persistence as before, then defines servicePorts as a function returning an object whose dispatchInput rejects if the host is not open, calls assertReentry, and runs dispatchDeclaredInput through host.send, notifying every listener with the response. It creates the kernel engine with openLocalKernel, wraps it in a local transport, and sets a deferred callback that turns a follow-on call outcome into an EventRequest, sends it and notifies listeners, logging failures.

The tick loop collects runnable ticks from kernelEngine.programSurface into a Map keyed by trait and tick name. fire skips a tick already in a firing Set, so a slow tick is skipped and never piled up, builds a runTick request with tickEventKey, sends it, notifies listeners when it transitioned, logs errors, and always clears the key in finally. A setInterval timer, created only if something is runnable, asks the kernel's tickPass at the current time which ticks are due and fires them. The kernel owns the clock and the order, and the host only relays.

The returned object spreads the local transport and adds onInputDispatched, which returns an unsubscribe function, routeMounts, and close, which clears the interval. Extension service workers and static clients use these openers, and the transport and kernel types are defined in other packages.

```mermaid
sequenceDiagram
participant Timer
participant Kernel
participant Host
participant Listeners
Timer->>Kernel: tickPass now
Kernel->>Host: due ticks
Host->>Kernel: runTick request
Host->>Listeners: response if transitioned
```
