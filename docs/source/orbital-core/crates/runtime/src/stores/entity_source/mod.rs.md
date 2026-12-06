## What this file is for
Lines: 1-20
This module defines the EntitySource abstraction, which hides the difference between a client-side in-memory cache and a server-side persistence adapter, so the kernel reads and writes entity data without knowing where it runs. It also holds the in-memory implementation, InMemoryEntityCache. It sits in the stores group of the runtime crate and builds on the row_query module for queries, writes and ordering.

The imports bring in row query types from the sibling module, the base crate's row set and schema types, an interned key vocabulary, a Mutex and RwLock, and Arc. Rows travel as Arc of Value so a read hands out a pointer, not a copy.

## QueryAnswer
Lines: 21-80
QueryAnswer is a generic enum over T with three variants: Rows holds the result, Declined carries a reason when the store cannot carry a pushed-down query and the kernel must read rows instead, and Failed carries an error message. A three-way outcome is modeled as an enum rather than Result so that a decline is not confused with a failure. map takes a closure bound FnOnce and transforms the rows while passing the other two variants through. The unwrap helper methods panic on the wrong variant and exist for tests. From of Result converts Ok to Rows and Err to Failed. NO_QUERY_PUSHDOWN is the decline reason of a store that pushes no query down.

```mermaid
stateDiagram-v2
[*] --> Query
Query --> Rows : store ran it
Query --> Declined : cannot carry it
Query --> Failed : error
```

## The EntitySource trait
Lines: 82-175
EntitySource is a trait with Send and Sync supertraits. The required methods are read, write, create, delete, clear, count and list. The rest have defaults. find defaults to read and treats a Null row as absent, while an Err stays a failure. scan offers each row to a visitor closure passed as a mutable dyn FnMut that returns ScanControl, and stops when told. query_page and query_ids have defaults that build a QueryRun and run it over scan; a store with a native query overrides them. write_where and write_batch default to None, meaning unsupported. bind_collection, declare_indexes and entity_types have no-op or empty defaults. Default methods let one trait offer a minimal required core plus optional capabilities, and trait objects of dyn FnMut let callers pass any closure without generics.

## Index types
Lines: 177-329
InMemoryEntityCache derives Debug and Default and holds the data as an RwLock over a map from store key to RowTable, an id counter, the entity to collection map, a flag refusing duplicate ids, declared indexes, a visited counter and a Mutex over a KeyVocabulary. IndexKey is an enum of Text, Flag, Number and Whole, derived Hash and Eq so it can key a HashMap. index_key converts a Value to one, treating whole floats as integers, using to_bits for other floats, and returning None for NaN and other kinds.

StoreIndexes keeps, for each declared path and each prefix length of its fields, a map from key prefix to a set of row ids. add and remove update every prefix; prefixes stops at the first field whose value is not a matchable scalar. candidates finds the smallest id set that must contain every row the query can admit, from equalities that the policy or filter requires, found by required_equalities, which looks at an Eq compare or the conjuncts of an All. An index narrows the scan and never changes the result because the query still tests each row.

## Cache helpers
Lines: 331-510
new and refusing_duplicate_ids build the cache; the second sets a flag for the server's mock store. store_key resolves an entity name to its bound collection. next_id and free_id mint ids in the form entity name and a number, looping until the id is not taken. reindex moves a row between index entries unless the old and new Arc are the same pointer, checked with Arc::ptr_eq. offer_candidates uses candidates when an index applies and falls back to scan. rows_visited reports the visited counter.

apply_batch applies a RowWriteBatch under one write lock. It records the rows touched before, runs apply_batch_on, then reindexes the final state. apply_batch_on takes a snapshot only for an atomic batch of more than one operation, applies each operation with apply_write and a CreateIds::Mint closure, and on failure either rolls everything back from the snapshot, returning RolledBack for the earlier ones, or stops. Cloning the whole map as a snapshot works because rows are Arc pointers.

```mermaid
flowchart LR
A[write_batch] --> B[apply_batch]
B --> C[apply_batch_on]
C --> D[apply_write]
B --> E[reindex]
```

## The EntitySource implementation
Lines: 512-739
read errors with a not found message, find returns an Option, and write merges incoming fields into the existing object so a partial write cannot drop untouched fields, stamps the id last, passes the record through the key vocabulary, inserts an Arc and reindexes. create takes a given id or mints one, and when duplicate ids are refused it fails if the id exists. delete removes with shift_remove, which keeps insertion order, and reindexes. clear, count and held report on the data; held adds capacity and shared value sizes to a HeldBytes accounting value. list, scan and the query methods are overridden: scan copies Arc pointers under the read lock and releases it before running any predicate, and query_page and query_ids use offer_candidates. write_where wraps one operation in a Stop mode batch. bind_collection and entity_types finish the impl.

## Tests and how the crate uses it
Lines: 741-743
The file ends by declaring the tests module in a sibling file under cfg test. The crate root re-exports EntitySource, InMemoryCacheLayer as InMemoryEntityCache and QueryAnswer. The kernel and the store drivers talk to storage through this trait; other adapters that implement it are defined elsewhere.
