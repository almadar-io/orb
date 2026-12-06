## What this file is for
Lines: 1-29
This file derives the list of operators that the validator and the TypeScript shell's type inference read. They come from the installed standard package's operator table, held by the language_data module, and only those whose category targets Rust are kept. The list is built once per process, so a new operator or a metadata change needs no compiler rebuild. The file sits in the lang::language folder, next to the registry that supplies the raw tables.

The imports are the cfg-gated std prelude, the crate's own LazyLock, and the registry functions categories and operators with the OperatorTypeRef type. Those are defined in the sibling registry module.

OperatorMeta is a struct with a name, a category, a minimum arity, an optional maximum arity, a coarse return type name, a reference to the full declared return type, a description, a flag for side effects, and an optional return_semantics tag for operators whose return type depends on the call-site arguments. Most fields are static string slices or static references, which is possible because the source data lives for the whole process. The struct derives Debug and Clone.

```mermaid
flowchart LR
A[operators table] --> C[CANONICAL_OPERATORS]
B[categories table] --> C
C --> D[get_canonical_operator]
C --> E[get_missing_operators]
```

## Building the list
Lines: 31-54
CANONICAL_OPERATORS is a public static LazyLock of a Vec of OperatorMeta. LazyLock runs its closure the first time it is dereferenced and keeps the result, so the work happens once and on demand. The closure iterates the operators map, keeps entries whose category exists in the categories map and has rust among its targets, and maps each to an OperatorMeta by borrowing strings from the operator definition. is_some_and tests an Option with a closure. Numeric arities are converted with as usize, and max_arity uses Option::map to convert the inner value. return_semantics uses as_deref to turn an Option of String into an Option of a string slice. The list is sorted by name so lookups and output are stable.

The borrowed references are valid because the registry hands out static references to its tables, so the metadata can point into them without copying.

## Lookup helpers
Lines: 56-73
is_canonical_operator is a boolean wrapper over get_canonical_operator. get_canonical_operator searches the sorted vector with a linear find and returns an Option of a static reference. get_missing_operators takes a slice of implemented names and returns the canonical names that are not in it, using iterator map, filter and collect. The slice contains check works on string slices.

## Tests and how the crate uses this file
Lines: 75-106
Two tests check the list. The first builds the set of categories that target Rust, asserts that the list is not empty, that every operator's category is in that set, and that the count equals the count of all operators in those categories. The second checks that the core categories arithmetic, comparison, logic and control are present.

Other crates call these functions to know which operators a Rust host must implement and what their arity and result types are. The callers are in the validator and the TypeScript shell side and are not shown here.
