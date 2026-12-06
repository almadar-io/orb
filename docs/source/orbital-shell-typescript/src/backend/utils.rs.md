## What this file is for
Lines: 1-11
This Rust module holds utility functions for the TypeScript backend's code generation. It starts with a glob import from the parent backend module, and re-exports three string helpers from the core base crate with pub(crate) use. The comment says the canonical helpers live in orbital_core's str_utils and are re-exported so that the backend glob import keeps resolving them. pub(crate) makes an item visible inside the crate only.

## Deriving a TypeScript type from a value
Lines: 13-65
oir_value_to_ts_type takes a reference to an OirValue and returns a String of TypeScript type text. It is used for object and object-array config defaults so a cast to the config type and reads of nested fields typecheck. It first checks whether the value is a quoted value, using if let, and if so recurses on the data inside. Then it matches on the enum, one arm for each variant: Null gives null, Bool gives boolean, Number gives number and String gives string. A match must cover every variant, which the compiler checks.

For an array, an empty one gives FieldValue[], because the element type is unknowable and the comment says that bare unknown is banned by a lint rule. Otherwise it maps each element, sorts and dedups the type names, and writes a union inside Array of angle brackets when more than one remains, or a plain element type with brackets. For an object it collects the keys, sorts them, and formats each entry with ts_member_name, which quotes keys that are not identifier-safe, since a bare hyphenated key is a syntax error in a type literal. The format macro uses doubled braces to print literal braces.

```mermaid
flowchart LR
A[OirValue] --> B[oir_value_to_ts_type]
B --> C[primitive name]
B --> D[array type]
B --> E[object type]
```

## Collecting entity references
Lines: 67-85
collect_reference_entities takes an OirType and a mutable reference to a BTreeSet of strings. A mutable reference lets the function change the caller's set without taking ownership. A match inserts the entity name for a Reference or Row, using the or-pattern with a vertical bar and a shared binding, recurses into an Array or Optional, and ignores everything else with the underscore arm. A BTreeSet keeps its names sorted, which makes generated imports stable.

## Rewriting non-local references
Lines: 87-136
rewrite_non_local_entity_refs returns a new OirType in which every Reference or Row to an entity not in the local set becomes a reference to EntityRow. Match arms with if guards test that the entity is not in the HashSet. Array and Optional wrap the recursive result in Box::new, because a recursive enum needs a heap pointer for its inner value. A Struct rewrites each field type with the struct update syntax, the double dot clone form, which copies the remaining fields. A Map rewrites both key and value. The final other arm clones everything else.

The comments explain why: events that come from an imported orbital would otherwise print a type name that the generated shared package never exports, which a past case showed as TypeScript error 2304.

```mermaid
stateDiagram-v2
Reference --> EntityRow : not local
Reference --> Reference : local
Struct --> Struct : members rewritten
```

## Tests
Lines: 139-261
The test module uses super star and covers four cases: a quoted default emits its data and type, a two-string list headed otherwise stays a list, object keys are quoted when they are not identifier-safe, and the rewrite reaches references nested in a struct member while keeping local ones. The last test builds fields with a closure and asserts with assert_eq on the rewritten types.

## How the crate uses it
Lines: 261-261
Other files in the backend module use the glob import to call these helpers when they emit event payload interfaces and config default types. They are defined here and called from the code generators in sibling files.
