## What this file is for
Lines: 1-21
This file adapts the kernel's native memory store to the PersistenceAdapter interface the host uses. The store is a wasm or native object that speaks JSON text; this class checks every answer with a schema and returns typed values. It imports many schemas and types from the core package.

## The write error
Lines: 23-28
NativeMemoryWriteError extends Error and carries the RowWriteOutcome as a readonly parameter property. Its message says the native memory update failed with the outcome kind, and it sets the name.

## Reading and creating rows
Lines: 30-46
NativeMemoryPersistenceAdapter implements PersistenceAdapter and takes the store as a readonly constructor property of type KernelMemoryStoreWire. getById and list call the store, parse the JSON and validate it with EntityRowSchema, using nullable and array to build schema variants; a schema parse throws if the shape is wrong, so a bad answer never passes as data. create sends JSON and checks the returned row has a string id. The comment explains the kernel's plain create merges a supplied existing id, while writeWhere exposes strict create and replacement upsert.

```mermaid
sequenceDiagram
Host->>Adapter: getById
Adapter->>Store: JSON text
Store->>Adapter: JSON text
Adapter->>Host: validated row
```

## Updating, deleting and querying
Lines: 48-79
update validates the outcome and throws NativeMemoryWriteError unless its kind is updated. delete forwards. queryPage and queryIds send a RowQuery as JSON and validate the page with RowQueryPageSchema and RowIdPageSchema. queryCapabilities and writeCapabilities ask the store what it can push down and ignore the entity type argument, named with a leading underscore. writeWhere and writeBatch send a write operation or a batch and validate the outcomes. This is how the host learns which queries and writes the store runs itself.

## Collections, clear and snapshot
Lines: 81-94
bindCollection tells the store which collection an entity type uses, clear empties it, and snapshot parses the store's full dump, checks that it is an object with isJsonObject, and validates each entity's rows with an array schema, building the record with Object.fromEntries.

```mermaid
classDiagram
PersistenceAdapter <|-- NativeMemoryPersistenceAdapter
NativeMemoryPersistenceAdapter --> KernelMemoryStoreWire : store
```

## How the crate uses it
Lines: 94-94
The package index re-exports it, and hosts that run the kernel with an in-memory store use this adapter as the persistence port. Those hosts are defined elsewhere.
