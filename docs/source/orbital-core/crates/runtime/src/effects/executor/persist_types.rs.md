## What this file is for
Lines: 1-8

This file holds the working types of a persist run and a persist batch, plus a few helper functions for ordering rows and reading row lambdas. It is a child module of the executor and starts with a use of everything from the parent. The persist and persist_batch modules, which are bigger, use these types, so keeping them in one small file avoids a cycle between those two.

Nearly every item is pub(super), which means it is visible to the executor module and its children and no one else. That keeps these internals out of the crate's public surface.

RunRows is a type alias for a HashMap keyed by a pair of entity type and id, whose values are an Option of a Value. The comment says None stands for a row the run deleted. A derived-field recompute reads these before the store, so a run sees its own earlier writes.

## Faults, scope and prepared writes
Lines: 9-55

DerivedFault is an enum with two variants, Failed and Store, each holding a message. It says why a derived-field step stopped a write: the expression failed, or a store read it needed failed. PersistScope derives Default and groups what governs one persist: the access policy, required and declared required fields, intrinsic fields, derived expressions, field update rules, an optional server-only create value and declared defaults. A derived Default means a scope can be built empty and filled in.

PreparedWrite is a struct for one evaluated persist ready to go to the store as a conditional write. It holds the effect, the operation, the entity type, the id, the resolved data, the row id, a RowWriteOp and an optional guard predicate. PersistPrep is an enum with three variants: Push with a boxed PreparedWrite, Refused with a boxed EffectResult, and Legacy. Boxing the larger variants keeps the enum small, since an enum is as big as its largest variant.

BatchOp is a struct for one parsed op in a persist batch, with an action, an entity, an operation, an optional row id and data.

```mermaid
classDiagram
PersistPrep <|-- Push
PersistPrep <|-- Refused
PersistPrep <|-- Legacy
Push --> PreparedWrite : boxed
Refused --> EffectResult : boxed
```

## Batch helpers and paging
Lines: 57-106

batch_entry builds the record that a finished batch operation adds to the operations list. A match on the result's return value and the operation picks the starting map: the row for a create, upsert or update that returned one, the original data when it did not, and an empty map for other operations. The match uses an or pattern, written with vertical bars, to cover three operations in one arm. It then inserts the action and entity type, the id if known, and a deleted flag for a delete.

batch_summary builds the final result of a batch: the completed count, the total count and the list of operations, wrapped in executed_with_value.

page_ordered_rows is crate-visible. It sorts rows with compare_rows and the given order, then cuts the page. The start is the offset capped at the length with min, split_off keeps the rows from there, and a limit takes the first n with an iterator. The comment notes that missing values go last in both directions and that ties are broken by id, as in the compiled path.

## Row lambda helpers
Lines: 108-128

bind_row_param rewrites the body of a lambda so that its row parameter reads as the entity. The parameter itself becomes the entity binding, and a path on it, found with two strip_prefix calls, becomes the entity binding with the same path. Arrays are mapped recursively, and anything else is cloned. reads_entity returns true if a body mentions the entity binding anywhere, with a recursive any over arrays.

The persist and persist_batch modules use these helpers, and the parent file re-exports page_ordered_rows for the rest of the crate. Those callers are in sibling files.
