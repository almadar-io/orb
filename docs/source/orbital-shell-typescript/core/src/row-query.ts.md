## What this file is for
Lines: 1-20
This is the one TypeScript definition of row predicate and row query semantics. The header says every store that runs a query in process, such as the memory adapter, the IndexedDB cursor pass and test oracles, goes through it, and that stores which translate queries to SQL, Mango or Firestore are tested against the same shared cases. It sits in the core package of the TypeScript shell.

It imports zod, the entity row and field value schemas along with their types, and a list of types from the service-types module. Importing a value and a type from one module in a single statement uses the inline type modifier.

## Zod schemas for the wire shapes
Lines: 21-121
CompareOpSchema is a zod enum of six comparison operators. RowPredicateSchema is typed as z.ZodType of RowPredicate and wrapped in z.lazy, which delays building the schema until first use so it can refer to itself. Inside is a discriminatedUnion on kind with nine variants: compare, member, hasElement, contains, isNull, all, any, not and const. The combinators all, any and not contain further predicates, which is why the schema is recursive.

Annotating each schema as ZodType of a named type, where those types come from the service-types module, makes the compiler check that the schema and the type agree. The rest of the block repeats that pattern: RowQuerySchema, RowIdPageSchema, RowWriteOpSchema with create, upsert, update, delete and rekey, RowWriteOutcomeSchema with eight outcomes, RowWriteBatchSchema, RowCommitSchema, QueryCapabilitiesSchema, WriteCapabilitiesSchema and RowQueryPageSchema. Numeric limits use chained checks such as int, nonnegative and positive.

```mermaid
flowchart LR
A[RowQuerySchema] --> B[RowPredicateSchema]
C[RowWriteOpSchema] --> B
D[RowCommitSchema] --> E[EntityRowSchema]
C --> E
```

## Comparing values
Lines: 123-191
Comparable is a union of string, number and boolean. isMissing and comparable are type predicates, functions whose return type says that a true result narrows the argument. codePointOrder compares strings by Unicode code point using Array.from, which splits by code point rather than by UTF-16 unit. orderValues returns a negative, zero or positive number for two present values of the same kind, and null when the kinds differ.

compareLeaf handles one compare predicate. A missing value matches only a not-equal test against a present target. Equality uses sameValue, which is strict equality. The ordering operators fail unless both sides are comparable and of one kind. foldCase upper-cases then lower-cases a string to get full Unicode case folding.

memberLookups is a WeakMap from a member predicate to a Set built from its values, so the list is scanned once per predicate and not per row. A WeakMap holds its keys weakly, so a discarded predicate frees its cache entry.

## Matching and writing rows
Lines: 193-271
rowMatchesPredicate is a switch over predicate.kind. Since the union is closed, the compiler knows each case's fields, and the function has no default branch. The combinators use every, some and negation. The member case rejects missing values and NaN, and contains lower-cases both sides unless caseSensitive is true.

runRowWrite is the reference run of one write over a full row set. It never mutates its input and always returns a new array and an outcome. Rekey is reported as failed. Create needs a string id and reports duplicate-id. Upsert keeps the old createdAt. Update and delete look up the row, check the optional guard with rowMatchesPredicate and report not-found or refused. The guarded object holds the before row only when a guard exists, and is spread into the outcome. The applied helper tells whether an outcome changed data, and RowWriteBatchResult is the batch result shape.

```mermaid
stateDiagram-v2
[*] --> created : create
[*] --> updated : update
[*] --> deleted : delete
[*] --> refused : guard fails
[*] --> notfound : missing id
```

## Capabilities and declined errors
Lines: 273-326
FULL_QUERY_CAPABILITIES lists every leaf, combinator and compare operator, allows ordering on every field, and turns on window, exactTotal and nearest. FULL_WRITE_CAPABILITIES reuses those lists for its guards and enables conditional, returnsRow, stopRuns and atomicBatch, while leaving rekey to an explicit declaration.

QueryUnsupportedReason and QueryDeclinedReason are string unions. QueryDeclinedError and WriteDeclinedError extend Error, store a typed readonly reason field and set their name. A store throws them when it declines a pushed-down query or write that it did not declare, and the comments say nothing was read or written.

## How the crate uses it
Lines: 326-326
In-process stores and test oracles call rowMatchesPredicate and runRowWrite. Validation of wire messages uses the schemas. The type definitions come from service-types and the generated kernel wire file. The stores themselves are defined elsewhere.
