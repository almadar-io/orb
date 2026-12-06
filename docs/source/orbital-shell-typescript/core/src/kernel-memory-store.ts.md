## What this file is for
Lines: 1-21

This tiny file declares two interfaces that describe the kernel's in-memory store as seen from TypeScript. Its one comment says it is the JSON transport ABI shared by the Node and WASM bindings, and that PersistenceAdapter, defined elsewhere, owns the typed API. So these interfaces only describe the raw boundary, where every value crosses as text.

KernelMemoryStoreWire lists the methods a store instance offers. Reads and writes take an entity type and either an id or a JSON string: getById, list, create, update and delete, plus queryPage and queryIds that take a query as JSON, writeWhere and writeBatch that take an operation as JSON, queryCapabilities and writeCapabilities that report what the store supports, bindCollection that maps an entity type to a collection name, clear, and snapshot. Most return a string, which is JSON text to parse, and delete, bindCollection and clear return nothing.

KernelMemoryStoreExports describes what a binding module exports: a MemoryStore, written as a constructor type, new followed by a call signature returning a KernelMemoryStoreWire. A constructor type lets code accept a class without naming it, so the Node and WASM bindings can each supply their own.

```mermaid
classDiagram
class KernelMemoryStoreExports
class KernelMemoryStoreWire
KernelMemoryStoreExports --> KernelMemoryStoreWire : MemoryStore constructs
```

## How the crate uses it
Lines: 21-21

The interfaces contain no code. Another layer in the shell, defined elsewhere, wraps a store that satisfies them in a typed persistence adapter, and the Node and WASM bindings of the kernel supply the real implementation.
