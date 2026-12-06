## What this file is for
Lines: 1-26

This module lowers the tree/fold operator. Source code writes (tree/fold value step Shape), and lowering appends a fourth argument, a definition: the JSON text of the shape's field definition. The kernel evaluator reads child positions from that text, so every recursive back-reference must keep the by-name form, a union whose values name the type. The orbital types section cannot serve, because it expands only one level. The file lives in the lower module of orbital-lolo.

The imports show the layering: shapes and types come from orbital_core_base, the alias table type from the parent module, and serde_json is imported as J. The first helper, sorted, takes a JSON value by value and returns it with object keys sorted at every depth. The match consumes the value, sorts entries of an object, maps over arrays, and passes everything else through. Sorting makes the baked text byte-stable even though properties is a hash map.

## From source types to shapes
Lines: 27-201

field_definition delegates to lower_source_field in the entity module. no_shape converts a ShapeError into a LowerError::Coded value with a fixed code.

source_type turns a TypeExpr into an OirType. It is a recursive match with many arms: optional, array, map, tuple, objects, and named types. Guards on the Named arms choose between a type variable if the name is a trait parameter, an entity reference, or a type reference to an alias. A resolved FieldOf recurses into its inner type, while an unresolved one is an internal error. The fallback arm lowers through field_definition and then through field_shape, with special handling for unions and literal unions. The wrapping Ok(match ...) shows how a match is an expression and the question mark returns early inside it.

alias_type looks up a name and returns an Option, since an entity or type parameter has no alias shape. An Enum alias becomes an OirType::Enum when it is a literal union. A name with no alias falls back to the program type table.

declared_source_shape builds a DeclaredShape with a resolver closure. The closure cannot return its own error type, so the first error is stored in a RefCell and read after, an example of interior mutability: RefCell checks borrowing at runtime instead of compile time.

```mermaid
flowchart LR
A[declared_source_shape] --> B[alias_type]
A --> C[source_type]
B --> C
C --> D[field_definition]
```

## Canonical names and the definition text
Lines: 202-266

alias_identity follows a chain of aliases to the underlying name, stripping optional wrappers. It tracks the names seen in a vector and returns TypeError::CircularType if one repeats. The loop with a borrowed string slice as the cursor avoids allocation.

canonical_references walks a FieldDefinition mutably, through items and properties, and replaces each by-name reference with the canonical identity. definition builds a FieldDefinition for the shape name, sets its name, canonicalizes it, serializes it with serde_json, sorts it, and returns the text. The expect on serialization states an invariant: a field definition always serializes.

## Baking the definition into the tree
Lines: 267-366

bake walks a JSON tree mutably and returns whether anything changed. It skips quote forms. For a let form, each binding with a three-part shape and an object type descriptor is read back as a TypeExpr with from_json_value, turned into a declared shape, and replaced by the shape's JSON text. For an array of exactly four items whose head is tree/fold, a slice pattern with a String binding extracts the operator and shape. An unknown shape yields UnknownType with the closest known name as a suggestion. Otherwise the definition text is pushed on. The function then recurses into children, accumulating with the bit-or-assign operator.

bake_tree_fold_definitions is the crate-visible entry. For each inline trait that declares type parameters it serializes the trait to JSON, bakes, and reads it back only if a change happened. It then does the same for the whole orbital with no parameters. Working on JSON avoids writing another typed walker.

## The tests
Lines: 367-740

The test module is compiled only under cfg(test). Helpers build a small program around a shape, lower it with parse_and_lower_str, and pull the fold call out of the lowered JSON. The tests check that an alias keeps its identity, that a recursive struct and a tagged union bake by-name references, that the text is byte-stable across runs, that a non-recursive shape has no back reference, and that an undeclared shape raises an unknown type error with a suggestion.

Further tests show unlowering and relowering gives the same result, and that an inline union looping back to a variant is refused as a cycle rather than overflowing. A large .lolo program defines a fold over an S-expression type, and the tests run it through the real Evaluator from orbital_core_eval. One test compares the .lolo port of the dead-guard check against the Rust is_statically_false method over many cases. The last test runs a thousand-deep nesting on a thread with a one megabyte stack, using std::thread::Builder, to show the fold does not overflow it.

```mermaid
sequenceDiagram
participant T as Test
participant L as parse_and_lower_str
participant E as Evaluator
T->>L: source program
L->>T: baked fold call
T->>E: evaluate with payload
E->>T: folded value
```

## How the crate uses it
Lines: 740-740

The lowering of an orbital calls bake_tree_fold_definitions once the alias table and entity names are known. declared_source_shape is also crate-visible, so other lowering code that needs a declared shape for a let annotation can reuse it. Their callers are defined elsewhere.
