## What this file is for
Lines: 1-21
This is the module root of type_compat in the base crate of orbital-core. The header says it is the canonical type compatibility predicate shared across the Orbital crates: the one place that answers whether a value's declared type may be assigned to a declared entity field type. Both the lolo parse time check and the compiler's post resolve backstop call it, so the two layers cannot drift.

The comment explains the design. The acceptance set is owned by a relation called sub that returns a Coercion, a structurally recursive function over every OirType variant. Because it is exhaustive by construction, adding a variant forces a decision here instead of letting a string comparator quietly answer false. The older string predicate survives only as a thin wrapper. The imports are a cfg gated prelude import and OirType from crate::ir::types.

## Small enums for coercions
Lines: 22-90
SemanticStringKind is a Copy enum of the five semantic string domains: Email, Url, Phone, Uuid and Image. WidenKind is another Copy enum that names what a widening does, such as IntegerNumber, Width, MoneyNumber, ToUnionMember, StringToDate, StringToDateTime, InstantToDateTime, ScalarToNode and SemanticToString. Each variant has a doc comment.

Coercion is the witness of an accepted assignment: it says what the assignment costs. Its variants are Identity, Widen, Wrap and Unwrap, Element, Row, Refine, Erase and Explicit. Wrap, Unwrap and Element hold a Box of a Coercion because the type is recursive, and a Box gives it a known size. Erase keeps the OirType that was lost. Deriving Debug, Clone and PartialEq lets tests compare witnesses.

```mermaid
classDiagram
Coercion <|-- Identity
Coercion <|-- Widen
Coercion <|-- Wrap
Coercion <|-- Unwrap
Coercion <|-- Erase
Coercion --> WidenKind : Widen holds
```

## Coercion methods and assignment
Lines: 92-135
An impl block gives Coercion three recursive predicates: is_explicit, is_static and requires_cast. Each is a match that recurses through Wrap, Element and Unwrap. A value is static when no unwrap, refinement, row load or cast is needed at run time, and a conversion requires a cast when it is Explicit or an Unwrap, possibly nested.

assignable and castable are the two public entry points. Plain assignment accepts a result of sub only when it does not require a cast, using Option::is_some_and with a closure. The as cast accepts any result. Two small functions, one answer each, keep the policy in one place.

## Kind predicates and widths
Lines: 137-230
is_object_family, is_program_data, is_json_family, is_string_kind and is_number_kind each use the matches! macro or a match to group OirType variants into families. For example, string kind includes String, Enum, Trait, CallKey and MessageKey. is_program_data recurses through optionals, arrays and tuples.

num_width maps Integer to I64, Number to F64 and a Sized type to its width. widens_by_width compares two widths with a private function, treating every width as able to reach F64, and otherwise asking NumWidth::widens_to. semantic_kind maps the semantic string types to SemanticStringKind. primitive_union_member uses let else to return false unless the destination is a Union, then checks that any non container variant accepts the source.

## The three entry points of the relation
Lines: 232-273
sub, sub_with_named and checked_sub_with_named all build a Relation, a struct defined in relation.rs, and call its sub method with depth zero. The differences are the fields: resolve is None for sub and holds a reference to a closure for the other two, and checked is true only in checked_sub_with_named, for declarations that supply no runtime conversion. The resolve argument is a trait object, dyn Fn from a string to an optional OirType, so callers can pass any closure that looks up a named type. Aliases are resolved only when a shape is needed.

```mermaid
flowchart LR
A[sub] --> D[Relation]
B[sub_with_named] --> D
C[checked_sub_with_named] --> D
```

## Submodules and re-exports
Lines: 275-309
The file declares the private modules compat_type, oir_kind, qualified, record_binding and relation, and re-exports their public items with pub use, so users of the crate write type_compat::parse_compat_type without knowing which file holds it. A glob use relation::star brings the Relation items into scope for this file and its children.

Four modules are compiled only under cfg test: tests, compat_tests, record_binding_tests and tuple_type_tests. This keeps test code out of release builds.

## How the crate uses it
Lines: 309-309
Everything else in the program module and in the lolo and compiler crates calls through these exports: sub and assignable for type checks, Coercion and its predicates to decide what an assignment costs, and the kind helpers to group types. The signature module, for instance, calls sub and sub_with_named to decide whether arguments agree and fit.
