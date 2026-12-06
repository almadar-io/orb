## What this file is for
Lines: 1-25
This file of the type_compat module holds the bridge between inferred OIR types and the older kind string vocabulary. It starts with use super::star, so the relation, the CompatType enum and the predicates come from the parent module. The first function, semantic_string_kind, answers whether a declared type name names a semantic string domain. It trims trailing exclamation marks and matches on five names: email, url, phone, uuid and image. It returns Option of a static string slice. The comment says all layers route through it so none invents its own vocabulary.

enum_value_is_member is a one line check that a value appears among declared union members, using iterator any. It is the single source for enum membership, called by both the author time check and the compiler validator.

## Mapping a type to a kind string
Lines: 27-72
oir_type_kind maps an OirType to the lowercase kind vocabulary. The match is exhaustive over every variant and has no wildcard, so a new type variant cannot be added without deciding its kind. Number, Integer and sized numbers are all number; arrays and tuples are array; maps, structs, rows, unions, files and type refs are object. Optional recurses into its inner type, because nullability is not a kind. A Reference gives its entity name, and a Var gives a dollar sign followed by its name through the format macro. Money is number, and Enum, Trait and FieldRef are string.

The function returns an owned String, so each arm allocates; the alternative of static slices would not work for the Reference and Var arms that build text.

## Unknowable types and satisfaction
Lines: 74-142
is_unknowable peels an Optional with a match and asks is_json_family. An inferred type carrying no shape information is undecidable, so checks stay lenient on it.

oir_type_satisfies_field takes an inferred type and a declared field name. It returns true for an unknowable type, otherwise parses the declared name with parse_compat_type and asks sub_compat, accepting only coercions that do not require a cast. oir_type_satisfies is the sibling for callers that already hold a real declared type, so there is no string round trip. oir_type_satisfies_with_named adds a resolve closure, a trait object dyn Fn, and calls sub_with_named so a TypeRef on either side compares by the shape it names. oir_type_accepts_kind takes a declared OirType and an actual kind string, and gives the same leniency to an unknowable parsed actual.

```mermaid
flowchart LR
A[oir_type_satisfies_field] --> B[parse_compat_type]
A --> C[sub_compat]
D[oir_type_satisfies] --> E[assignable]
F[oir_type_satisfies_with_named] --> G[sub_with_named]
```

## From a kind string to a type
Lines: 144-155
compat_kind_oir parses a kind string and returns its witness type, falling back to the erased type with unwrap_or_else and a function path. A spelling nothing declares therefore becomes the erased variable, which every check treats as unknowable.

## How the crate uses it
Lines: 155-155
The parent module re-exports all of these functions. The lolo parse time check and the compiler's L2 validator use oir_type_satisfies_field and the sibling functions for set effects, enum_value_is_member for union values, and semantic_string_kind for semantic domains, so the two layers share one vocabulary.
