## The storage entry
Lines: 1-2
This two-line file is the entry of the storage folder of the browser host. The first line re-exports the IndexedDbPersistence class and the CHANGE_LOG constant from IndexedDbPersistence.js. The second uses export type to re-export the ChangeRecord and IndexedDbPersistenceOptions types. Separating the value exports from the type exports matters under TypeScript's isolatedModules style of compilation, because a type-only export is erased and needs to be marked so a tool that compiles one file at a time knows to drop it.

The file defines no logic. It decides what the folder exposes, and the package's top-level index re-exports this file with an export star, while the build config also lists storage/index as its own entry so consumers can import it by subpath.

```mermaid
flowchart LR
A[storage index] --> B[IndexedDbPersistence]
A --> C[CHANGE_LOG]
A --> D[ChangeRecord]
A --> E[Options type]
```

The class itself is explained in the IndexedDbPersistence lesson.

```mermaid
flowchart LR
A[Browser host index] --> B[storage index]
B --> C[IndexedDbPersistence file]
```
