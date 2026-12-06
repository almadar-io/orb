## What this file is for
Lines: 1-21

This file defines OirType, the type of a field, payload or value in the IR. It is the type system every shell and the validator share. The file is a child of the types module and imports the parent with a glob.

OirType is an enum with serde attributes: tag equals kind and rename_all lowercase, so each variant serializes as an object with a kind key. It also carries remote equals Self, which tells serde to generate its code under a remote path so the file can write its own Serialize and Deserialize impls later and call the derived ones from them.

The first variants are scalars: String, Number, Integer, Sized with a width, Boolean, Date, DateTime and Instant, a number of epoch milliseconds that always names a valid moment.

## Variant families
Lines: 22-143

The semantic string domains are Email, Url, Phone, Uuid and Image. Money is numeric at rest. File is a struct value. Bytes is a base64 string. CallKey and MessageKey are strings at rest with restricted conversions. FieldRef names a field of a record and holds boxed types. Box is used in recursive variants, because an enum cannot contain itself directly without a pointer.

Composite variants are Array, Tuple, Map, Optional, Reference, Row, Enum, Struct and Union. Struct holds a Shared Vec of OirField and an optional additional type, so a record can be open. Union holds tagged struct variants. Then come Trait, Orbital, Behavior and SExpr for language values, TypeRef for by-name recursion, and Var for an unbound type variable. Shared is a reference-counted pointer, so cloning a type is cheap.

```mermaid
flowchart LR
A[OirType] --> B[Scalars]
A --> C[Semantic domains]
A --> D[Array Map Optional]
A --> E[Struct and Union]
A --> F[TypeRef and Var]
```

## Custom serde and no_fields
Lines: 145-161

The remote derive generates associated functions called serialize and deserialize on the type itself. The two manual impl blocks call them. Serialize just forwards. Deserialize goes through deserialize_via_value, a helper in json_value, so every read goes through one path. no_fields returns a shared empty field list from a static OnceLock, so building a fieldless record allocates nothing: the first call creates it and later calls clone the shared pointer.

## Traversal helpers
Lines: 163-268

rewrite takes a mutable self and a closure bound by impl Fn that may return a replacement. If one is returned it replaces the node and the walk stops there. Otherwise a match recurses into children and combines the changed flags with the bitwise or operator, which does not short-circuit, so all children are visited. collect_type_refs walks the same shape and inserts each TypeRef name into a BTreeSet. substitute_type_vars calls rewrite to replace Var nodes from a map.

ERASED_VAR is an associated constant, and erased builds a Var holding the reserved name from a OnceLock. is_erased and is_absent_slot use the matches macro with a guard to test shapes. absent_slot is an Optional of the erased type.

## Constructors and queries
Lines: 270-336

array, map, reference, row and enum_type box or convert their arguments. optional is idempotent: if the inner type is already Optional it is returned unchanged. effective returns the inner type and whether the position is optional, using a tuple return. is_optional and inner_type are small queries that use matches and match.

How the crate uses it: entities, fields, payloads, the pretty printer and the render walker all depend on this enum. The renderer in the sibling render file has one arm for each variant here, so a new variant forces every backend to decide.
