## What this file is for
Lines: 1-5
This file describes what a store declares it can answer and why a query or guard is unsupported. It is a child of the row_query module and imports the parent's items with a glob, including serde derive traits and the base row types. The kernel compares a query against a store's declared capabilities and either pushes the query down to the store or reads rows and runs the query itself.

## Capability vocabulary
Lines: 7-98
RowLeafKind lists the leaf predicates a store may support: Compare, Member, HasElement, Contains and IsNull. RowCombinator lists All, Any and Not. Both are Copy enums with serde renaming, so their JSON forms match the TypeScript side; cfg_attr adds ts-rs derives only for tests with the ts-export feature. RowOperator lists every operator a leaf can carry. It uses serde rename on each variant to produce the symbols equals, not equals, less than and so on, and a From of RowCompareOp conversion by a match.

RowValueKind names five scalar kinds. OperatorValueKinds pairs an operator with the kinds it accepts. RowOrderableFields is an enum with a serde tag: EveryField or Listed with a vector of field names, so a store may restrict ordering to certain fields.

## QueryCapabilities
Lines: 100-195
QueryCapabilities is a struct that records what a host's push-down honours for one entity type: leaves, combinators, compare operators, optional per-operator value kinds, orderable fields, whether a window and an exact total are supported, and optional ids-only, nearest, index realization, member limit and disjunction limit. Option fields carry serde default and skip_serializing_if, so absent means the default and is left out of JSON. positive_whole_count is a custom deserializer generic over a lifetime and a Deserializer type: it reads an Option of f64, accepts only a whole number of at least one, and otherwise builds an error with serde::de::Error::custom. It exists because the evaluator's numbers are floats.

IndexRealization is an enum, Runtime, Deploy or None, with wants_paths using matches!. QueryCapabilities::full builds the capabilities of a store that runs every query form.

```mermaid
classDiagram
QueryCapabilities --> RowLeafKind : leaves
QueryCapabilities --> RowCombinator : combinators
QueryCapabilities --> RowOrderableFields : orderable_fields
QueryCapabilities --> IndexRealization : indexes
```

## Write capabilities and decline reasons
Lines: 197-273
GuardCapabilities holds the subset of leaves, combinators and operators a store can test in a guard. WriteCapabilities says what a host's conditional write and batch honour: guards, conditional, returns_row, stop_runs, atomic_batch, and optional rekey and commit_rows. The commit_rows doc says that when a host commits rows the kernel decided, the host holds no write semantics and the kernel runs every write form itself. full builds it from the query capabilities by reusing their lists.

QueryUnsupportedReason is a Copy enum of nine reasons, and as_str gives the kebab-case word, which becomes the reason of the fallback event. Using an enum with a match for names keeps the strings in one place.

## Checking guards and values
Lines: 275-376
leaf_kind_of maps a RowPredicate to its leaf kind with a match, returning None for combinators. guard_unsupported walks a predicate recursively: constants are always fine, All and Any need their combinator and every child must pass (find_map returns the first failing reason), Not needs its combinator, a Compare needs both the leaf kind and the operator, and other leaves need their kind. value_kind_of maps a Value to a RowValueKind. value_kind_unsupported uses a local closure refuses, which looks up the operator's restriction and checks whether any value has a forbidden kind, then recurses through combinators. leaf_failure is a boolean wrapper of the same walk.

```mermaid
flowchart LR
A[RowPredicate] --> B[guard_unsupported]
B -->|leaf ok| C[None]
B -->|leaf missing| D[LeafUnsupported]
B -->|combinator missing| E[CombinatorUnsupported]
```

## Narrowing and limits
Lines: 378-482
narrowed_query reduces a declined query to its predicates ordered by id, with no offset, limit or nearest, which is what a store that can only filter can answer; the kernel then orders, windows and ranks the rows. disjunctions counts the disjuncts a predicate normalizes to: a member counts its values, an all multiplies with saturating_mul, an any adds with saturating_add. query_disjunctions folds over policy and filter, and widest_member finds the largest member list.

member_chunks splits a query into parts when its widest member exceeds the store's member or disjunction limit. It only works when the member is the whole filter or a conjunct of a top-level all. It computes a chunk size from the limits, deduplicates the values using same_value, builds one query per chunk, keeping nearest when the store ranks, and returns the parts only if every part is itself runnable, using then_some. Each row matches one part only because the values are distinct.

## The unsupported-reason checks
Lines: 484-550
query_unsupported_reason checks a query against capabilities in a fixed order, and the first failing check wins: leaves, combinators, value kinds, member limit, disjunction limit, nearest, order field (the effective order, createdAt when none is authored), window and exact total. It returns an Option, None meaning it can be pushed down. guard_unsupported_reason does the same for a guard predicate against WriteCapabilities.

The module root re-exports these items, and the kernel's fetch path calls query_unsupported_reason and member_chunks before pushing a query to a store driver; those callers are defined elsewhere.
