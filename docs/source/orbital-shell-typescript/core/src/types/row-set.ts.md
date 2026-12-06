## What this file is for
Lines: 1-23
This file defines how a render prop can carry a set of rows by reference, so the kernel resolves the rows at paint time. It imports RowQuerySchema from row-query.js and the generated RowSetRef type from the kernel wire file. The comment on the re-export says the type is the generated wire type, kept as one copy.

RowSetRefSchema is typed z.ZodType of RowSetRef and checks an entity type string, a list of id strings, a non-negative integer total and a query. ROW_SET_MARKER is the string $rowSet marked as const, which makes TypeScript keep the literal type instead of widening to string. The dollar prefix keeps it from colliding with pattern prop keys. RowSetMarker is an object type with two readonly fields, the marker key set to true and a ref. A computed key written in square brackets lets a type or object use a constant as its property name.

## Making and recognising a marker
Lines: 24-39
rowSetMarker takes a RowSetRef and returns an object with the marker key set to true and the ref. isRowSetMarker is a type guard on RuntimeValue. It checks the value is a non-null, non-array object, uses the in operator to confirm the marker key and ref key exist, requires the marker to equal true, and calls RowSetRefSchema.safeParse on the ref. safeParse returns a result object instead of throwing, so the guard can use its success flag.

```mermaid
flowchart LR
A[RowSetRef] --> B[rowSetMarker]
B --> C[RowSetMarker]
C --> D[isRowSetMarker]
D --> E[safeParse]
```

The comment on RowSetMarker says the kernel resolves it to rows at paint time and applies read policy there. The barrel file index.ts re-exports the schema, constant, builder and guard.
