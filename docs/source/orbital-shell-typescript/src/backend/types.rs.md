## What this file is for
Lines: 1-71
This module turns Orbital IR types into TypeScript type text. It sits in the backend module of the orbital-shell-typescript crate. It imports the backend's shared names, and from the core base crate the classify_type and render_type walkers, the OirEntity, OirField and OirType types, the TargetTypeRenderer trait and the TypeMappingClass enum, plus HashMap.

oir_type_uses_sexpr is a recursive function with a match: it is true for SExpr and recurses through arrays, optionals, maps, structs and unions using any, which short-circuits. as_deref turns an Option of Box into an Option of reference, and is_some_and takes a function that checks the inside. nonempty_enum_union takes an Option of a slice and returns an Option of String: the question mark operator returns None early when the input is None, an empty list gives None, and otherwise it quotes each value, escaping it, and joins them with a vertical bar into a literal union. The doc comment above oir_type_uses_sexpr belongs to nonempty_enum_union, which is why the shared union helper sits after it.

struct_fields_ts is the one inline struct literal walker shared by every struct emitter. It takes the fields, an optional string for additional properties and a closure parameter typed impl Fn, meaning any closure with that signature. For each field it writes name, an optional question mark when the field is not required, a colon and the inner type, so presence comes from the required flag and nullability from the value type. An additional-properties entry becomes an index signature.

TsRenderer holds optional references with a lifetime parameter named a: a catalog of entities, flags for payload and host input, and an optional module name for named types. The lifetime says the renderer cannot outlive the data it borrows.

```mermaid
flowchart LR
A[OirType] --> B[render_type]
B --> C[TsRenderer]
C --> D[TypeScript text]
```

## Rendering leaves
Lines: 73-206
The impl block implements the core crate's TargetTypeRenderer trait for TsRenderer, with an associated type Out set to String. Each method renders one IR variant. string and enum_ty use the enum union or string. number and integer are number. date is Date, string or number for host input, else string or number, because both paths store time as epoch milliseconds. json is a record of FieldValue, which stays assignable to the entity row index signature. union_ty renders a real discriminated union by rendering each variant and joining with a bar, with fallbacks for zero or one variants.

reference renders EntityRow or the entity name in payload positions, because a payload carries the row, and string elsewhere, since a relation field stores an id. row uses the catalog to widen an unknown entity to EntityRow. orbital_value, behavior_value, trait_ref, sexpr and node give fixed type names such as TraitFieldRef and PatternValue. type_ref normalizes the identifier and writes an import type expression when a module is named.

The container methods come next. array parenthesizes a union, optional or date element, because a bare union followed by brackets would bind the brackets to the last member. tuple writes brackets. map writes an index signature when the key is a string and the value is a named type, because a mapped type cannot be recursive, citing TS2456; otherwise it writes Record. optional appends a null. struct_ty calls struct_fields_ts with closures that call render_type again. Because the renderer is passed down, the recursion lives in the core walker and each method here handles only one level, and a new IR variant forces a decision here at compile time.

## Classification
Lines: 208-328
The rest of the impl block gives a faithfulness class to each variant: Faithful, Widening or Lossy. Number, boolean, string and structured types are Faithful, integer and date are Widening because the TypeScript type is wider than the source, and json is Lossy. classify_array and classify_optional pass the inner class through, classify_map uses meet to take the weaker of the key and value classes, and classify_row depends on whether the catalog knows the entity. The comment says the classes follow a type chain table in the docs and never change the output.

classify_oir_type is a public function that builds a default renderer and calls classify_type. map_type_ts and map_type_ts_with_projection are the crate's canonical mappers: they build a renderer with the projection flags and call render_type, converting an optional Vec to a slice with Vec::as_slice.

```mermaid
flowchart LR
A[map_type_ts] --> B[map_type_ts_with_projection]
B --> C[render_type]
D[classify_oir_type] --> E[classify_type]
```

## Backend helper methods
Lines: 330-484
An impl block adds methods to TypeScriptBackend. map_type and map_type_with_enum are thin wrappers over the canonical mapper using the backend's projection. payload_struct_ts renders for a bus payload. field_type_uses_trait, field_type_uses_orbital, field_type_uses_behavior, field_type_uses_node and field_type_uses_sexpr each walk a type to decide whether the generated file needs an inlined helper type alias. collect_named_type_refs is an associated function, called with Self and two colons, that takes a mutable reference to a BTreeSet and adds each named struct type it reaches, so import lines can be built without a missing import error, TS2304.

## Tests
Lines: 486-661
Five test modules cover an array of a union being parenthesized, a map of a named type rendering an index signature, payload and host input dates, a tuple rendering, and rows versus references, including widening for entities outside the catalog and classification following the rendering. Each has a control test for the unchanged case.

The module root re-exports map_type_ts and map_type_ts_with_projection for the whole crate and classify_oir_type publicly. The generators in the shared file call them when they emit entity interfaces, schemas, events and trait configs.
