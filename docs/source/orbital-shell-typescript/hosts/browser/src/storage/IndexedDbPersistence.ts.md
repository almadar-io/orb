## What this file is for
Lines: 1-67
This file is the browser store for entities declared persistent and browser. It implements the shared PersistenceAdapter contract, so the effect stage runs fetch and persist against it the same way a server runs them against Firestore or Postgres. The header says it is sync-ready: minted ids are UUID-like, every write stamps updatedAt and appends to an ordered change log named __changes, and it answers plain reads, because the kernel filters, orders and windows rows itself. Writes arrive as one compare-and-commit of rows the kernel decided, per a rule named EXEC-STORE-5, so the store holds no query or write semantics.

CHANGE_LOG is the name of the log object store. ChangeRecord is an interface with an op union, entity type, id, row or null, and a timestamp. IndexedDbPersistenceOptions names the database, the entity types, an optional factory and an optional clock. request, done and openDatabase are the same Promise wrappers as in kv.ts. openDatabase creates the change log with autoIncrement and each entity store with a keyPath of id.

## The class and its connection
Lines: 68-132
IndexedDbPersistence implements PersistenceAdapter and has a private constructor, so callers must use the static open method. A private constructor with parameter properties declares and assigns the fields in one place. attach sets onversionchange to close the database and mark yielded, so another connection that upgrades the database does not wait on this one. live reopens the connection when yielded and returns the current database.

open takes the factory from the options or globalThis.indexedDB and throws an Error if none exists. It opens a database with every entity type plus the change log, and if any store is missing it closes and reopens with the next version so the upgrade can create stores. close closes the database. store checks that an entity type was opened and throws otherwise. write opens one readwrite transaction over the entity store and the log, puts or deletes the row, adds a change record and waits for the transaction.

```mermaid
flowchart LR
A[open options] --> B[openDatabase]
B --> C[IndexedDbPersistence]
C --> D[write]
D --> E[Entity store]
D --> F[Change log]
```

## Reads and plain writes
Lines: 133-209
create uses the given id when it is a non-empty string and otherwise mints one with mintUlid from the core package, then writes a row with id and updatedAt. update reads the existing row, returns if none, and writes the merged row. delete writes a null row. getById, list and countRows are readonly transactions that wrap request. changes returns the whole log, and the comment calls it the seam a later sync replays.

writeCapabilities returns FULL_WRITE_CAPABILITIES with commitRows set to true. Spreading a constant and overriding one field is the way to derive a variant without mutation.

commitRows takes the rows the kernel decided and returns a boolean. If the list is empty it returns true. It collects the distinct stores with a Set, opens one readwrite transaction, and first reads each row and compares it to the expected version with sameRow. If any differs, it aborts the transaction, waits for it with errors ignored and returns false. Otherwise it applies puts and deletes and appends change records with the satisfies operator, which checks an object literal against ChangeRecord without widening it. It then waits for the transaction and returns true. This is compare-and-swap: rows are written only if still equal to what the kernel read.

```mermaid
sequenceDiagram
Kernel->>IndexedDbPersistence: commitRows rows
IndexedDbPersistence->>Store: read each row
Store-->>IndexedDbPersistence: current rows
IndexedDbPersistence->>Store: put or delete
IndexedDbPersistence-->>Kernel: true or false
```

## Structural equality
Lines: 210-226
sameRow calls sameValue, which compares two field values. It accepts identical values, compares Date values by time, compares arrays by length and element recursively, and compares objects by key count and each key. The comment says it is plain structural equality for the compare step with no predicate logic. The storage index file re-exports the class, CHANGE_LOG and the two option types, and the kernel's effect stage uses the adapter without knowing it is IndexedDB.
