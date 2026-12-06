## What this file is for
Lines: 1-15

This file combines the kernel's in-memory row store with a browser database, so rows survive between visits. The doc comment says the kernel answers every read and query with its own row predicates and decides every write, while the database only receives the rows the kernel kept.

The imports are instancesForLocale and several types from the core package, ChangeRecord from the shell-browser storage module, KernelModule, and nativeMemoryPersistence from the sibling file. BrowserDatabase is an interface that extends Pick of PersistenceAdapter limited to create, delete and list, and adds changes, which returns a promise of a readonly array of ChangeRecord. Pick builds a smaller interface from a larger one, so the database needs to offer only what browser storage can do, whole rows in and out and no queries.

## Loading rows into memory
Lines: 16-26

persistedMemory is async and takes the kernel, a database, the entities and an optional locale. It creates a native memory store and decides firstVisit by checking whether the write log is empty. For each entity, on a first visit it writes the entity's instances for the locale into the database. Then for every row in the database list it calls memory.writeWhere with an upsert operation, so the kernel store starts out holding everything the database holds.

## Mirroring writes to the database
Lines: 28-37

keep writes one row to the database with create. mirror takes a write operation and its outcome and applies the same change to the database. A created outcome keeps the new row. An updated outcome first deletes the old key when the operation was a rekey, then keeps the new row. A deleted outcome deletes the row unless the operation was a create or an upsert. The outcome has a kind discriminant, so each branch narrows to the right shape.

```mermaid
stateDiagram-v2
[*] --> Created
[*] --> Updated
[*] --> Deleted
Created --> Stored : keep row
Updated --> Stored : keep row
Deleted --> Removed : delete row
```

## The returned adapter
Lines: 39-76

The returned object implements the PersistenceAdapter interface. Reads, queries, capabilities and bindCollection are forwarded to memory unchanged, so the kernel store answers them. create, update and delete first call memory, then read the row back with getById and keep it, or delete it from the database. writeWhere calls memory.writeWhere and then mirror. writeBatch calls memory.writeBatch, then loops over the batch operations with entries and mirrors each outcome that exists. Memory is always written first, so the kernel remains the decider and the database a follower.

```mermaid
sequenceDiagram
participant Kernel
participant Adapter
participant Memory
participant Database
Kernel->>Adapter: writeWhere op
Adapter->>Memory: writeWhere
Memory->>Adapter: outcome
Adapter->>Database: mirror
```

The browser store transport and the browser host call persistedMemory when a program stores entities in the browser. The adapter types, native memory and the IndexedDB database are defined in other files.
