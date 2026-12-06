## What this file is for
Lines: 1-15
This file resolves row sets of entities stored in the browser. The header explains the arrangement: a kernel is opened over the browser store, the kernel applies the viewer's read rule itself, and this host is asked only for rows. The kernel opens on the first resolve and is released by dispose.

It imports types from core, the helper functions localStorePersistence, nativeMemoryPersistence, openLocalKernel and resolveLocalRows from the runtime module, the KernelEngine type, and the KernelEngineValue type from a context module. BrowserRowSets is an interface with a resolve function that takes a row set reference and returns a promise of a page of rows, and a dispose function. The runtime functions' code is defined elsewhere.

## The factory
Lines: 17-31
browserRowSets takes the engine value, a schema and a persistence store and returns a BrowserRowSets. It keeps two variables in a closure: opened, a promise of a kernel engine or undefined, and a disposed flag.

open uses the nullish assignment operator so the kernel opens only once: the first call starts engine.loadModule, and later calls reuse the same promise. When the module loads, openLocalKernel builds an engine from the kernel, the schema and a persistence object composed from three calls: native memory persistence wrapped by local store persistence. If dispose was called while loading, the new engine is disposed at once and still returned.

Storing the promise, not the engine, means two concurrent resolves share one load.

```mermaid
sequenceDiagram
Caller->>browserRowSets: resolve reference
browserRowSets->>engine: loadModule
engine->>browserRowSets: kernel
browserRowSets->>Kernel: resolveLocalRows
Kernel->>Caller: row page
```

## Resolving and disposing
Lines: 32-39
resolve opens the kernel and then calls resolveLocalRows with the engine and the reference, returning the page as a promise. dispose sets the flag and, if a load was started, attaches handlers to the promise: on success it disposes the engine and on failure it ignores the error. The void keyword marks the chain as intentionally unawaited. A caller elsewhere in the web package creates this object for a schema with browser-stored entities and calls dispose when it leaves.
