## What this file is for
Lines: 1-12
This file is the one paint-time resolve entry for RowSetMarker leaves. Its header says a reference is answered by the kernel that holds its rows, either the browser store's engine or the server's transport, which re-checks the viewer's read permission. The total is a true re-count of the query, and a missing or now-hidden row is omitted. A rowsChanged call re-resolves every reference of an entity type. Answers are asynchronous, so resolve reads a cache synchronously and starts the fetch. It imports createLogger and core types, and makes a logger.

## Error and resolution types
Lines: 14-34
RowSetResolveError extends Error and takes a readonly entityType through a parameter property, building a message with the cause. RowSetResolution holds rows, a total, a loading flag and an optional failure. The comments say loading means no answer yet for the current data, and a failure means rows is not an answer. RowSetResolverOptions is a single function type from a RowSetRef to a promise of a RowQueryPage, so the caller chooses where the rows come from.

## The RowSetResolver interface
Lines: 36-49
RowSetResolver has four members: resolve, which returns a RowSetResolution synchronously, rowsChanged, subscribe, which returns an unsubscribe function, and epoch, a number that bumps whenever any resolution changes so render caches can key on it. Entry is a private interface keeping the reference, the current resolution and a generation counter.

```mermaid
classDiagram
RowSetResolver --> RowSetResolution : resolve
RowSetResolution --> RowSetResolveError : failure
RowSetResolverOptions --> RowSetResolver : creates
```

## createRowSetResolver
Lines: 51-80
The factory keeps a Map of entries, a Set of listeners and a counter epoch in its closure. keyOf makes a cache key by stringifying the entity type, ids and query. fetchEntry increments the entry's generation, calls the resolve option and attaches success and failure handlers to the promise. Each handler returns early when the generation has moved on, which drops stale answers. Success stores the rows and total with loading false. Failure logs, stores empty rows with the reference's total and a RowSetResolveError, bumps the epoch, and notifies a copy of the listeners. Copying the set lets a listener unsubscribe while being called.

## The returned object
Lines: 82-104
resolve builds the key, returns a cached resolution if present, and otherwise creates an entry marked loading with a zero generation, starts the fetch and returns the loading resolution. rowsChanged walks the entries, skips other types, marks matching ones loading while keeping the old rows, and fetches again. subscribe adds a listener and returns a function that deletes it. epoch is an arrow function returning the counter.

```mermaid
sequenceDiagram
participant View
participant Resolver
participant Kernel
View->>Resolver: resolve ref
Resolver-->>View: loading resolution
Resolver->>Kernel: resolve ref
Kernel-->>Resolver: page of rows
Resolver-->>View: notify and new epoch
```

## How the crate uses it
Lines: 103-104
The render binding resolver in resolve-render-bindings.ts calls resolve for each row set marker and checks loading and failure. The code that creates the resolver, and the store-row-set-resolver sibling, are defined elsewhere.
