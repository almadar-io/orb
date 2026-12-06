## What this file is for
Lines: 1-9
This tiny module holds one normalizer for the rows a collection display renders. The doc comment explains why it exists: a bound entity reaches a display as the fetched collection, or, before the fetch lands on an instance trait's first paint, as a single row. So every collection display reads its entity prop through this one function. It imports the EntityRow type from core.

## The normalizer
Lines: 9-12
entityRows accepts a single EntityRow, a readonly array of rows, null or undefined, and always returns a readonly array. If the input is a list, it is returned as is. Otherwise a truthy value is wrapped in a one-element array, and a missing value becomes an empty array. The union type in the parameter makes the caller state all four cases, and the readonly return type tells callers not to mutate the result.

## The type guard
Lines: 13-16
isRowList is a private function whose return type is a type predicate, entity is readonly EntityRow array. It calls Array.isArray. The predicate matters because Array.isArray on its own narrows to a mutable any array, while the declared predicate narrows to the readonly row array type, so the compiler can then treat the remaining branch as a single row.

```mermaid
flowchart LR
A[one row, list or none] --> B[entityRows]
B --> C[readonly EntityRow list]
```

Collection display components in the renderer, defined elsewhere, call entityRows on their entity prop.
