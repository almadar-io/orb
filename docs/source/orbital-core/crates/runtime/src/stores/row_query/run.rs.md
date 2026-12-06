## What this file is for
Lines: 1-13
This file is the part of the row_query module that runs a query over rows held in memory. It sits in the runtime crate's stores folder, in the row_query module, and opens with use super::star, which pulls in every name the parent module has in scope, such as RowQuery, RowPage, RowPredicate and the Arc and Value types. Those are defined elsewhere.

The first item is ScanControl, a small Copy enum with the variants Continue and Stop. It is what a scan visitor tells its source after each row. An enum is a type that is exactly one of its listed variants, and the derives give it equality and cheap copying.

## QueryRun and its visitor
Lines: 14-41
QueryRun is a struct with a lifetime parameter, written QueryRun with a tick q. It holds a shared reference to a RowQuery, a vector of Arc pointers to matched rows, and a running total. The lifetime says the run cannot outlive the query it borrows, which the compiler checks at every use. The fields are pub(super), so only the parent module can touch them.

The new constructor starts with an empty match list and a zero total. The visit method takes one row as a reference to an Arc of Value and returns a ScanControl. It tests the optional policy and the optional filter with is_none_or, which is true when the option is empty or the predicate matches. A row that passes is counted and its pointer is cloned into the list. Cloning an Arc copies a counter, not the row, so matching never copies row data. This visitor always answers Continue.

```mermaid
flowchart LR
A[Row offered] --> B[Policy check]
B --> C[Filter check]
C --> D[Keep pointer]
D --> E[Count total]
```

## Choosing the window
Lines: 43-75
The private window method consumes the run by taking self by value, so it can mutate its own match list and then hand it on. A nearest query is handled first: nearest_rows, defined elsewhere, picks the nearest k rows, and the total is just how many came back. The comment cites EXEC-FETCH-2 for that rule.

Otherwise the method reads the offset, builds the order with effective_row_order, and defines a closure named cmp that compares two rows with compare_rows. A closure is an anonymous function that captures its environment, here the order. When a limit is set, the end of the window is offset plus limit using saturating_add, which clamps instead of overflowing. If that end is smaller than the match count, select_nth_unstable_by moves the smallest end rows to the front in linear time, and truncate drops the rest. Only then does sort_by order the survivors, so a large match list is never fully sorted. split_off cuts away the rows before the offset, and truncate applies the limit. The total is the window length when the query asks for no total, and the full count otherwise. The return type is Result, though this path only fails through nearest.

## Finishing a run
Lines: 77-94
The finish method returns a RowPage. It calls window and clones only the rows in the window, using a double dereference to get from the Arc to the Value before cloning. The question mark operator returns early with the error if window failed.

The finish_ids method returns a RowIdPage with only the ids, taken through row_id, which is defined elsewhere, so no row is cloned at all. Both methods take self by value, so a run can be finished once.

## Reference runners and row sets
Lines: 96-157
The run_query function takes any iterator of Arc references, described with impl IntoIterator, a generic bound that accepts vectors, slices and map iterators alike. It builds a QueryRun, offers each row, stops early if the visitor says Stop, and finishes. The run_ids function does the same but ends with finish_ids, so both give the same window.

The and_predicates function joins two optional predicates. A match on the pair of options builds a RowPredicate All variant when both are present, and otherwise a.or(b) returns whichever one exists.

The resolve_row_set function takes a RowSetRef, a saved list of ids plus the query that produced them. It combines the stored policy with the current viewer's policy and runs a query with the filter only, using struct update syntax with RowQuery default for the other fields. The expect call is safe because only nearest can make the run fail. It builds a HashMap from id to row, then keeps the reference's ids that still match, in the reference's order, using filter_map. The total is a fresh count of matches, or the resolved length for a nearest reference.

```mermaid
sequenceDiagram
participant C as Caller
participant R as run_query
participant Q as QueryRun
C->>R: rows and query
R->>Q: visit each row
Q-->>R: Continue or Stop
R->>Q: finish
Q-->>C: RowPage
```

## How the crate uses it
Lines: 157-157
Stores that hold rows in memory call run_query or run_ids as the reference semantics, and stores that scan their own storage build a QueryRun and feed it rows through visit. The names ScanControl, QueryRun, run_query, run_ids, and_predicates and resolve_row_set are public, so other modules of the runtime crate can reach them through the row_query module. Where each caller lives is defined elsewhere.
