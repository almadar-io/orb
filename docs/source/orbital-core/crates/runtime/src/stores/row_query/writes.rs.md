## What this file is for
Lines: 1-17
This file holds the write side of the row_query module: the operations a store can be asked to perform on rows, the outcomes it reports, and the functions that apply them to an in-memory table. It sits in the runtime crate's stores folder. It pulls in the parent module's names with use super::star and imports KeyVocabulary from orbital_core_base.

The file leans on serde for serialization. A derive is a macro that writes trait implementations for a type, and the serde attributes here choose how each enum is tagged in JSON. Some types also carry a ts_rs derive that only exists in tests with the ts-export feature, which exports TypeScript types.

## The write operations
Lines: 8-71
RowWriteOp is an enum with five variants: Create, Upsert, Update, Rekey and Delete. Each variant carries its own named fields, which is how Rust enums hold different data per case. The serde tag attribute stores the variant name under a kind key in camelCase. Update, Rekey and Delete carry an optional guard, a RowPredicate that is tested against the row before the change. The doc comment explains that create fails on a taken id, upsert replaces by id and keeps the old createdAt, and update never creates.

Two accessor methods follow. entity_type matches every variant with an or-pattern that binds the same field name in all of them, so one arm returns a borrowed string. guard returns Option of a reference, using as_ref to turn the stored option into a borrowing one.

## Outcomes and batches
Lines: 73-137
RowWriteOutcome says what one write did: Created, Updated, Deleted, NotFound, DuplicateId, Refused, Failed with a message, or RolledBack. The doc says the before image is present only when the op had a guard. The applied method uses the matches macro to say that only Created, Updated and Deleted count as success.

RowWriteFailureMode has Atomic and Stop. RowWriteBatch is a struct of a vector of ops and an on_failure mode. CreateIds is an enum with a lifetime: Strict demands a string id, and Mint holds a mutable reference to a dyn FnMut closure that makes new ids. A trait object behind a mutable reference lets the caller pass any closure without a generic type parameter.

```mermaid
classDiagram
RowWriteBatch --> RowWriteOp : ops
RowWriteBatch --> RowWriteFailureMode : on_failure
RowWriteOp --> RowWriteOutcome : produces
RowWriteOp --> RowPredicate : guard
```

## Applying one write
Lines: 139-299
RowTable is a type alias for an IndexMap from id to Arc of Value, which keeps insertion order. apply_write takes the table mutably, the op, the id source and the KeyVocabulary, and matches on the op.

Create reads an id from the data. A given id that already exists returns DuplicateId. With no id, Strict returns Failed, while Mint loops until the closure yields an id not in the table. The row is rebuilt from the object fields with the id inserted, passed through vocab.row, and stored behind a new Arc.

Upsert requires an id, copies any existing createdAt onto the new fields, and reports Updated when a row existed and Created otherwise. Update looks up the row, answers NotFound if absent, and answers Refused when the guard does not match the pre-image. It merges incoming fields over the old ones. Rekey rejects an empty new id, checks the guard, and rebuilds the table with std::mem::take so the moved row keeps its position in the order. Delete uses shift_remove, which keeps the remaining order. The let-else syntax used throughout returns early when a pattern fails to match.

## Commits and touched ids
Lines: 301-335
RowCommitWrite is an enum with Keep, Put and Delete, and RowCommit is a struct naming an entity type, an id, the version the kernel read as an Option of Value, and the write. The comment ties this to EXEC-STORE-5, the compare-and-commit rule. How a store checks the expected version is defined elsewhere.

touched_ids returns the ids an op reads or writes. It defines a small closure named given that pulls a string id out of data, then matches the op. Rekey returns both the old and the new id.

## Batches and how the crate uses them
Lines: 337-402
apply_write_batch_across works over a HashMap of tables, one per entity type, and apply_write_batch works over a single table. Both take a snapshot by cloning only when the mode is Atomic and there is more than one op, using bool then to build the clone lazily. Ops run in order, each seeing the earlier ones. On a failure in Stop mode the loop breaks and keeps what applied. In Atomic mode the snapshot is restored, every earlier outcome becomes RolledBack, and the failing outcome is placed last.

The across variant takes the id source as a closure that returns a CreateIds per entity type. Stores elsewhere in the runtime call these functions to give every backend the same write semantics, and the in-memory cache uses Mint while the strict form is the reference behavior.

```mermaid
stateDiagram-v2
[*] --> Snapshot
Snapshot --> Applying : atomic with many ops
Applying --> Applying : op applied
Applying --> Restored : op failed in atomic
Applying --> Done : all applied or stop mode
Restored --> [*]
Done --> [*]
```
