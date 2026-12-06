## What this file is for
Lines: 1-23
This file is a child module of the expects module and merges expectation shapes field by field. The shapes are lists of field definitions written as serde_json values. It begins with use super::star to reach the parent's items such as Value, Map, base_type and mismatch.

relation_core builds a copy of a relation value keeping only four keys: entity, cardinality, field and onDelete. It loops over an array of key names and inserts those that exist. Two relations are compared through this copy, so extra keys such as an entity id do not count as a difference. sorted_keys returns the sorted keys of an optional object, with unwrap_or_default for an absent one.

## Merging one field
Lines: 24-125
merge_field takes a prior field and a new field and returns Result of the merged Value or an error String. First it takes the field name, falling back from the new field to the prior one with or_else. If the base types differ, it returns the mismatch message. base_type, defined in the parent, treats enum as string.

For relations, both entity ids must match when both are present, and the cores must be equal. For tuples, the property key sets must match. For numbers, the minimum takes the larger and the maximum takes the smaller, using a match on a pair of Options. The arms handle None on either side, and a conflict where the low bound exceeds the high bound returns the mismatch. That is how ranges narrow.

The merged object starts as a clone of the prior object. A required flag widens: it is true if either is true. A nullable flag narrows: it is true only if both allow it, with unwrap_or of true when one side is silent. Numbers are written back as integers when they have no fraction, through a closure named as_number. A missing entity id in the prior relation is filled in from the new field. Value lists are unioned, with a contains check keeping order and removing duplicates, built from two optional arrays chained into one iterator.

```mermaid
flowchart LR
A[prior field] --> C[merge field]
B[new field] --> C
C -->|types differ| D[mismatch error]
C -->|compatible| E[merged field]
```

## Nested shapes and the public merge
Lines: 126-233
Properties merge key by key. A key absent from the prior is copied, and one present on both is merged by calling merge_field again, with the question mark operator passing errors up. The recursion handles nested objects. A loop over the pairs of prior and field in both orders applies additionalProperties constraints to properties declared on the other side. additionalProperties are merged if both exist, otherwise the single one is kept, and an unreachable! macro marks the branch that cannot happen because of the outer check. Items merge the same way for arrays.

merge_expectation_shape is the only public function. It takes two Options of references to JSON values, with the doc comment saying requiredness and value lists widen, ranges narrow, nested properties merge and incompatible constraints are an error. It returns Ok of None when both are absent. Otherwise it starts from the existing list, and for each incoming field it finds a field of the same name with position, pushing it if new or replacing it with the merge result. The comment says the TypeScript twin is archived.

as_entity returns a JSON value only when it is an object with a fields key, using filter and map. inline_entities returns the orbital's primary entity and its auxiliary entities as a Vec of references.

The rest of the crate uses this file through the expects module, which re-exports merge_expectation_shape for outside callers. The derive and walk files use merge_expectation_shape, as_entity and inline_entities inside the module.

```mermaid
flowchart LR
A[merge expectation shape] --> B[merge field]
B --> C[properties]
B --> D[items]
B --> B
```
