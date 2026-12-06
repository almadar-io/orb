## What this file is for
Lines: 1-6
This file builds one persistence adapter out of two. The kernel reads and writes every entity through a single PersistenceAdapter, so a host that keeps some entities in the browser store and others in memory needs a router. The file imports the adapter and query types from the core package, with import type, and has one helper and one exported function.

pushedDown is a generic function: given a method that may be undefined, the name and the entity type, it returns the method or throws an error that says the store holding that entity does not support it. The type parameter T lets it return the same function type it received, with undefined removed.

## routeByEntity
Lines: 8-29
routeByEntity takes a readonly Set of stored entity names and two adapters, stored and other. A small closure named of returns stored for a name in the set and other otherwise. The returned object forwards create, update, delete, getById and list to the chosen adapter. bindCollection uses optional call syntax because the method is optional.

The optional pushdown methods queryPage, queryIds, queryCapabilities, writeCapabilities and writeWhere go through pushedDown, then call the method with the adapter as its receiver using call, since a method detached from its object loses this.

```mermaid
flowchart LR
A[routeByEntity] --> B[stored]
A --> C[other]
D[Entity name] --> A
```

## Batches stay in one store
Lines: 30-38
writeBatch collects the adapter of every operation in a Set. A batch is one store's transaction, so if more than one adapter appears it throws an error saying the batch spans the browser store and the in-memory rows. An empty batch returns an empty list. Otherwise it destructures the single adapter and calls its writeBatch through pushedDown.

```mermaid
stateDiagram-v2
Batch --> Stored : all stored entities
Batch --> Other : all other entities
Batch --> Refused : mixed entities
```

The local store transport in the same folder calls routeByEntity from localStorePersistence, and the package index re-exports this file.
