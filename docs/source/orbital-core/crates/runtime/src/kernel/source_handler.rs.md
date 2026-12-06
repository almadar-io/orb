## What this file is for
Lines: 1-34
This file defines EntitySourceHandler, the bridge from the executor's persist and fetch effects to the kernel's entity source. List views get real data through it and mutations actually land. It is visible only to the kernel module (pub(super)). It imports everything from the parent module.

The struct holds an Arc of a dyn EntitySource, an Arc of the IoPort, shared policy and definition tables inside RwLocks, a mutex-guarded set of entity types written since the render store last heard, and the session identity bindings. Arc is shared ownership, so the kernel and handler see the same tables.

note_write records the entity type as written. If the entity is a persistent identity entity, it clears the user of every Subject binding, so a write to the identity entity drops the held rows (rule EXEC-IDENTITY-1). The if-let pattern destructures the binding enum variant and the double star writes through a mutable reference.

## The persistence handler
Lines: 36-88
PersistenceHandler is implemented for the struct. suspended asks the port whether it is awaiting the host. create, update and delete call the source with a question mark, so an error returns early, and only then call note_write. read, find and list clone rows out of their Arc wrappers, since the trait returns owned Values. write_where and write_batch pass conditional writes to the source and note a write only when an outcome says it was applied, by zipping ops and outcomes.

```mermaid
flowchart LR
A[Persist effect] --> B[EntitySourceHandler]
B --> C[entity source]
B --> D[note_write]
D --> E[written set]
D --> F[identity bindings]
```

## Compiling a fetch to a row query
Lines: 90-133
compile_fetch builds a RowQuery from the pieces of a fetch: policy, filter, order, limit, offset, total mode and nearest. It refuses an order whose field is a path, returning NotExpressible::Shape. It compiles policy and filter with compile_predicate, using Option::map then transpose to turn Option of Result into Result of Option, so the question mark can propagate the error. The allow attribute silences clippy's too-many-arguments warning. required_fields_of reads the entity's required fields from the policy table.

## Resolving references
Lines: 135-239
resolve_rows resolves a RowSetRef, a set of ids with the query that produced them, against the rows as they are now for the viewer. It compiles the viewer's read policy, combines it with the reference's policy using and_predicates, and builds two queries: one for the wanted ids using a Member predicate, and one count query with limit zero. A row that is gone or now hidden is omitted. The page is rebuilt in the reference's order through a HashMap by id of borrowed rows.

If the source declines, or the policy is not a row predicate, resolve_rows_interpreted lists the table with scan, a closure returning ScanControl::Continue, applies the read policy with apply_read_access, and resolves the set in the interpreter.

## Fetching rows
Lines: 241-423
fetch_rows is the main fetch path. It picks the read policy, unless a program step scope is active. It decides the default order: by createdAt then id (rule EXEC-FETCH-1), or by id when the entity declares no createdAt. It then tries to compile the fetch to a row query and sends it to the source, labeling the tier pushed, compiled or interpreted. A Declined answer or a compile error falls back to the interpreted path with a warn log.

The interpreted path lists or finds rows, then applies policy, filter and window through scope_fetched_rows, orders and pages with page_ordered_rows, and ranks nearest rows when asked. If includes were requested, populate_relations loads related rows, and a suspended port returns the awaiting host error. A suspended read error is turned into an empty list so the step can park.

## The fetch handler and the logging helper
Lines: 425-551
FetchHandler is implemented with three methods. fetch and fetch_ordered both call fetch_rows, fetch passing defaults. fetch_row_set compiles a query, refusing with a message when the fetch cannot be a row query, asks the source for ids with query_ids, and returns a RowSetRef. log_store_declined writes a debug line with a target namespace constant. The kernel passes this handler to the effect executor when it runs a transition.
