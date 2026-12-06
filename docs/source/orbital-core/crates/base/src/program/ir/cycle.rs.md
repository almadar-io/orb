## What this file is for
Lines: 1-21
This file decides which fields of a record must be boxed for a target language that stores fields inline. The header says a declaration that reaches itself by value, not through a list or a map, which are heap storage, needs boxing. One rule is read by the Swift shell and the native renderers. It lives in the IR module and uses OirEntity, OirModule and OirType from the ir module.

TypeRoot is an enum with Named and Row, both holding a string: the declaration being emitted, either a named type or an entity row struct. CycleRoot is a struct holding borrowed references to the named types map, the entity slice and the root. The lifetime parameter a says the struct cannot outlive the module it borrows from. The comment explains why: a Swift struct holds fields inline, so a type that contains itself would have infinite size, and the edge back to the root is boxed or, for a union, the enum is marked indirect.

## Searching for the cycle
Lines: 22-49
reaches starts a search with an empty BTreeSet of seen names. reaches_from is a recursive function, with a lifetime t tying the borrowed type, the receiver and the seen set together, so the set can hold string slices borrowed from the module rather than copies. It matches on OirType: an Optional looks at its inner type, a Struct and a Union look at each field or variant with any, and a TypeRef or Row checks whether the name equals the root. A match guard inside matches checks that. If it is not the root, it inserts the name into the seen set, so a name is visited once, and follows the named type or the entity fields. insert returns false when the key was already there, which stops infinite recursion on a cycle that does not pass through the root. Arrays, maps and other types fall to the wildcard arm and return false, since they are heap storage.

```mermaid
flowchart LR
A[reaches] --> B[reaches_from]
B --> C[Optional inner]
B --> D[Struct fields]
B --> E[TypeRef or Row]
E --> B
```

## Boxed fields and the test
Lines: 51-98
boxed_fields walks every named type and every entity of a module and builds a BTreeMap from the model name to the names of fields that reach the declaration itself. For a named struct it builds a CycleRoot and filters the fields with reaches; for an entity it does the same with a Row root. Types that are not structs are skipped with if let. Only non-empty lists are inserted, so the result holds only models that need boxing.

The test builds a Ticket entity with an optional Ticket, a list of Tickets and an optional Person. It expects only seedRow to be boxed, since the list is heap storage and Person never reaches Ticket, with a control that Person boxes nothing.

The Swift shell and the native renderers, defined in other crates, call boxed_fields when they write struct declarations. This file is declared in the IR module.
