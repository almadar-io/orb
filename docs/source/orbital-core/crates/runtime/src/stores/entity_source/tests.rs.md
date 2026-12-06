## What this file is for
Lines: 1-11
This is the test module of entity_source, kept in its own file and declared at the end of mod.rs under cfg test. It tests InMemoryEntityCache, the in-memory implementation of the EntitySource trait. The glob import of the parent gives the cache, the trait, Value, Arc, RowWriteBatch and other names. The helper obj builds an object Value from key and value pairs by inserting into a ValueMap, a small helper that keeps every test short.

## Collections, stores and merging writes
Lines: 13-135
The first test shows entities bound to one persistent collection share one store: a row created through Deal is listed, read, written and deleted through PipelineDeal. A control test shows an unbound entity keeps its own store and the count adds across stores. Calling a trait method such as bind_collection on the cache shows the same trait object serving both entities.

Three tests cover write semantics. A partial write merges into the existing record, so title and filterKind survive a write that names only boards, and the id is stamped. Incoming values win on conflict. A first write simply inserts. The comments explain the bug these prevent: a replace write once dropped untouched fields and broke the next render's bindings.

```mermaid
flowchart LR
A[Deal] -->|bound to| C[deals store]
B[PipelineDeal] -->|bound to| C
D[Note] --> E[own store]
```

## Ordering, duplicates and store types
Lines: 137-239
One test shows rows list in insertion order, as the JS Map does: an update keeps the row's place and a delete closes the gap, using a list of ids in a fixed order and a closure that reads ids out of the rows. A refusing store, built by refusing_duplicate_ids, fails a create on a taken id even through a collection mate, writes nothing and still mints for an id-less create. A control shows the client cache upserts instead, merging fields. entity_types names each store once, so two entities on one collection show as one name.

## Shared field names
Lines: 241-328
These tests check that field names are interned: rows a store keeps share one allocation per field name, compared with Shared::ptr_eq, a pointer equality check on a shared string type. A control shows distinct names stay distinct while equal names are shared even across entities. A batch write shares names with rows the store already keeps. apply_write_batch_across, a helper from the row_query module, shares names through the KeyVocabulary it is given, and a control with a fresh vocabulary shows no sharing. The test run takes a mutable vocabulary by reference, closure style.

```mermaid
sequenceDiagram
participant T as Test
participant C as Cache
participant V as KeyVocabulary
T->>C: create rows
C->>V: row record
V-->>C: shared field names
T->>C: compare pointers
```

## Minted ids and how the crate uses the file
Lines: 330-385
A mock seed names its rows with the entity name, a dash and a number, the same form the cache mints. The tests seed a Task-1 row and show a create with no id never takes a held id, in the client cache, in a refusing store, and in a batch write whose Created outcome is read with let else. A control shows a create that names a held id still merges in the client cache.

This file adds no production code. It protects the behaviors that the kernel's fetch and persist paths rely on, which are defined in other files of the crate.
