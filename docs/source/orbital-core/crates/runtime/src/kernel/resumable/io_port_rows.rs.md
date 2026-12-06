## What this file is for
Lines: 1-12
This file makes IoPort act as the kernel's entity source, the object the evaluator reads and writes rows through. It implements the EntitySource trait, whose definition lives in the entity_source module of the runtime crate. It is a child of the resumable module, which also holds the other IoPort pieces.

Every row operation follows one pattern: try a local answer first, then ask the host, and in direct mode fall back to a held source. read is built on find: a missing row becomes an error string, a present row is returned as a shared Arc of Value.

## Point reads and writes
Lines: 13-111
find first consults a read cache through read_before, so a dispatch asks the host for a row only once. On a miss it sends IoRequest::ReadRow. A Null answer is remembered as an absent row, and any other row is wrapped in an Arc and remembered. Arc is reference counting, so the cache and the caller share one row without copying it.

write, create and delete each build a RowWriteOp inside a closure, then offer it to bound_single_write, which handles entities bound to a store driver. If no driver is bound, they ask the host with WriteRow, CreateRow or DeleteRow. After a successful write the code calls forget_reads for that entity so stale cached rows are dropped. The outcome of the driver is matched against the expected variant, and anything else is reported with a debug print of the unexpected outcome. create also mints an id first through with_minted_id.

clear, count and held pass through to both the held source and the kernel's memory, adding their results.

```mermaid
flowchart LR
A[find] --> B[read cache]
A --> C[ReadRow ask]
C --> D[Direct source]
C --> E[remember read]
```

## Lists, scans and queries
Lines: 122-242
list asks for all rows of a type. scan takes a mutable trait object closure, a dyn FnMut, which receives each row and returns a ScanControl so the visitor can stop early. In direct mode it refuses entities bound to a store, because those must go through the driver.

query_page is the main read path. It reads the query capabilities the host declared, and query_unsupported_reason says whether the query can be pushed down. When it can, the host is asked with QueryRows. The page that comes back is checked by echo_checked, and the final value is converted with into, using the From conversions defined elsewhere. When pushdown is refused or declined, a notice is logged and a QueryRun does the filtering here over a fallback scan.

query_ids has the same shape but asks for ids only, using RowProjection::Ids. This shows how one enum, RowProjection, lets a single ask variant serve two result shapes.

## Conditional writes, batches and declarations
Lines: 244-313
write_where handles one conditional write. A runtime-local entity is written in kernel memory through local_writes, wrapped as a batch of one with the Stop failure mode. A bound store takes the single-write route. In direct mode the held source is used, and a Rekey operation answers an error if the source lacks it. Otherwise the op goes out as a one-op batch via push_writes. The Option return means None where the caller should do the write the slow way.

write_batch does the same for several ops. bind_collection and declare_indexes record the declarations in locks and forward them to the source and, for indexes, to the memory store. The locks come from the sync module, and the guard is held only for the insert.

## The fallback scan helpers
Lines: 315-374
This second impl block adds private methods to IoPort. fallback_scan answers a query the store could not run. It narrows the query through narrowed_query, and if the store can run the narrowed form it asks for that. Otherwise it splits the query into member chunks. If a store declines any part it falls back to a plain scan of all rows. Pages are gathered, flattened with flat_map, and visited in order.

ask_narrowed asks the host or the direct source for the page of one narrowed query and returns Ok(None) when the store declines. The Result of Option type lets the caller tell failure from refusal.

The rest of the kernel reaches this file only through the EntitySource trait. Definitions of IoPort, the capability types and the query helpers are in other files.
