## What this file is for
Lines: 1-17
This module presents a kernel store driver as the host's persistence. The doc comment says a driver is an EntitySource over raw ports such as sockets and HTTP, so no host process stands between the kernel and the data. DriverAdapter wraps one as a PersistenceAdapter, which is the interface every store backend gives to the host.

The imports bring in EntitySource, InMemoryEntityCache and QueryAnswer from the runtime's entity_source module, and the row query types and capability types from row_query. PersistenceHandler and Value come from orbital_core. HashMap and Arc come from std.

## The PersistenceAdapter trait
Lines: 19-79
PersistenceAdapter extends PersistenceHandler with the bounds Send and Sync, which say that implementors may be moved to another thread and shared between threads. The doc comment says it is deliberately not a FetchHandler, because reads go through the kernel's owner that enforces access rules.

Required methods have no body: list_filtered, count, count_filtered, exists, get_many, delete_all and entity_types. Each returns a Result with an error String, or a plain Vec. Other methods have default bodies, so an implementor may skip them: durable returns false, bind_collection does nothing, query_capabilities and write_capabilities return None, and query_page and query_ids return QueryAnswer::Declined with a constant reason. A default method lets a store state only what it supports, while the kernel does the rest itself. Parameters starting with an underscore are unused in the default body.

```mermaid
classDiagram
PersistenceHandler <|-- PersistenceAdapter
PersistenceAdapter <|-- DriverAdapter
DriverAdapter --> EntitySource
```

## The DriverAdapter type
Lines: 81-120
DriverAdapter holds an Arc of dyn EntitySource, two capability values and a durable flag. Arc of dyn means a shared trait object, so any driver can be plugged in. new takes a source and capabilities and marks the adapter durable. memory builds the kernel's in memory store for development and tests, using InMemoryEntityCache::refusing_duplicate_ids, with full capabilities and durable false.

row_matches is a helper that checks a row against a filter map. It requires the row to be an object, and then all of the filter pairs to equal the row's values. is_some_and and all are combinators that avoid manual loops.

## Implementing PersistenceHandler
Lines: 122-165
Each method delegates to the source. read uses find, copies the shared row out of its pointer with a double dereference and clone, and turns a missing row into an error text. update first checks that the row exists, and then writes. list maps over the rows and clones each. write_where and write_batch return Option, where None means the source does not do it. The question mark operator forwards errors, and the closure in map clones the row because the source hands back shared pointers.

## Implementing PersistenceAdapter
Lines: 167-241
The adapter reports its durability and passes the collection binding to the source. list_filtered lists and filters with row_matches. count counts a list. exists checks find. get_many loops over ids and keeps the rows that exist. delete_all lists the rows and deletes each by its id, using a row_id helper from the runtime, and returns how many. The capability and query methods return the stored capabilities and forward query_page and query_ids to the source.

```mermaid
sequenceDiagram
participant H as Host
participant A as DriverAdapter
participant S as EntitySource
H->>A: list_filtered
A->>S: list
S-->>A: rows
A-->>H: matching rows
```

## Test and use
Lines: 243-308
One test runs the whole adapter contract against the memory store. It checks that it is not durable, that it has capabilities, creates users and a post, refuses a duplicate id, mints an id for a row with none, filters, counts, reads many ids, updates, rejects an update and a read for a missing row, lists entity types, deletes all users and checks that other tables are untouched. The boot module in this crate builds a DriverAdapter::memory for every boot, and the Host type uses the PersistenceAdapter trait.
