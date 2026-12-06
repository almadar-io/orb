## What this file is for
Lines: 1-23
This is the root of the row_query module, the one Rust definition of the row-query contract: predicates, orders, queries, conditional writes, capability shapes and their run over rows in memory. Its comment says it mirrors the TypeScript core and that serde forms equal the TS JSON forms, so baked test fixtures load unchanged. It also states the null rules: two-valued logic, strings compared by code point, comparisons only between one kind, arrays and objects never equal.

The imports bring in the Value type, an ordered IndexMap, serde derive traits, Ordering, HashMap and Arc, plus the evaluator's BindingContext. The cfg no_std import of the prelude keeps the crate buildable without std.

## Projection and page types
Lines: 24-56
RowProjection is a Copy enum with Rows and Ids, derived with serde and renamed to camelCase. Derive macros generate trait impls, and cfg_attr adds the ts-rs TS derive only in tests with the ts-export feature. RowPage holds a vector of Value rows and a total count of every match before the window. ResolveRowsRequest wraps a RowSetRef, with serde rename because ref is a Rust keyword, so the field is named reference. RowIdPage is the ids-only answer.

## Row set markers
Lines: 58-77
as_row_set_marker inspects a Value and returns Option of RowSetRef. It uses the question mark on Option to bail out when the value is not an object, when the marker flag is not true, or when the ref is missing, then converts through JSON helpers. row_sets_in collects every reference a resolved value carries, recursing into arrays and objects with flat_map and returning early when a marker is found.

```mermaid
flowchart LR
A[Value] -->|as_row_set_marker| B[RowSetRef]
A -->|row_sets_in| C[list of refs]
```

## Submodules and re-exports
Lines: 79-103
The private imports from orbital_core_base row_set carry allow(unused_imports), while pub use re-exports the shared types: RowPredicate, RowOrder, RowQuery, RowDirection and more, all defined in the base crate. Five private submodules follow: capabilities, ordering, run, writes and compile. Then pub use lifts their public items, such as compare_rows, run_query, apply_write and compile_predicate, so users see one flat path. Modules and visibility here make a small public surface over private files.

```mermaid
flowchart LR
A[row_query] --> B[capabilities]
A --> C[ordering]
A --> D[run]
A --> E[writes]
A --> F[compile]
```

The crate root declares this module and the stores, entity source and evaluation paths call into it for every query and write.
