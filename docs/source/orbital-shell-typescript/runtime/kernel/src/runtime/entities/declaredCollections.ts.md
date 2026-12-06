## What this file is for
Lines: 1-10
This tiny file holds one function that tells a persistence store which collection each server-persisted entity declared. The comment cites EXEC-STORE-1 and the declared form persistent with a table name. It imports the Entity and PersistenceAdapter types from core.

## bindDeclaredCollections
Lines: 4-10
The function takes a store and a readonly array of entities and loops over them with for of. For each entity it checks four conditions: a name, a declared collection, that the entity is not browser-stored, and that its persistence is not runtime. Only then does it call bindCollection on the store. The call uses optional call syntax, a question mark before the parentheses, because bindCollection is an optional method of PersistenceAdapter, so a store that lacks it is skipped without an error.

```mermaid
flowchart LR
A[Entity list] --> B[bindDeclaredCollections]
B --> C[PersistenceAdapter]
```

## How the crate uses it
Lines: 10-10
The package index re-exports it. A host calls it once with its store and the program's entities before serving requests; the callers are defined elsewhere. The native memory adapter in the persistence folder implements bindCollection.
