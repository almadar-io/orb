## What this file is for and the payload shape tests
Lines: 1-110

This is the unit test file for the types module of the IR. The module file includes it under the test configuration, and it starts with a glob import of the parent, so the tests can name OirType, OirModule, OirEntity, the shape functions and the rest directly. It imports two JSON helpers, from_json_str and from_json_value, which are defined elsewhere in the crate.

Each function marked with the test attribute is run by cargo test. The first tests pin how payload type text maps to types: the words orbital, behavior and trait give the same type as an entity field would, a name in another case such as Orbital or String stays a program Reference, and payload_array_item_type tells a list in brackets from a tuple. The for loops over arrays of tuples show a common Rust test style, and the string after the comma in assert_eq names the failing case.

Two further tests cover DeclaredShape and type variable substitution. The resolver test builds a map of definitions, closes a shape over a recursive alias, and checks that an unused type is left out and that a JSON round trip gives the same value. The substitution test checks that substitute_type_vars rewrites nested types once, keeps metadata on fields, and does not revisit new nodes.

```mermaid
flowchart LR
A[tests] --> B[payload_type_shape]
A --> C[field_shape]
A --> D[DeclaredShape]
A --> E[OirModule]
```

## Contract versions, nullable values and await render
Lines: 112-296

The contract version test shows that a shape without a version serializes without one, a version 1 shape keeps it, and version 2 is refused. It also checks the same on the OrbitalSchema type. The next tests check that explicit nullable markers on container items and on additional properties survive both the schema reader and the shape reader, by inspecting the produced JSON with indexing.

Two small helper functions, transition and render, build an OirTransition and an AwaitRender with struct literals. The test resolved_schema_rows_read_each_transitions_await_render feeds a hand-written resolved JSON to await_render_rows_from_resolved, and checks that single, multiple and any sources give the right rows while transitions without predictions or with broken ones add nothing. The following test builds an OirModule and checks await_render_rows keys each prediction by the dispatch that leads to it.

## Module, page and entity basics
Lines: 298-364

Small tests check OirModule::new, OirEntity::new, and the rule for the initial page: the marked one, else the first, with the first winning if two are marked. A helper module_of builds a module from name and flag pairs. Other tests check that the is_initial and is_not_found flags round trip through JSON, are omitted when unset, and select the declared page. A test on OirType::array checks the matches macro and inner_type.

## field_shape tests
Lines: 366-713

bare_field builds a FieldDefinition with every optional member empty, so each test sets only what it needs. The tests then check each branch of field_shape. A field knob becomes a FieldRef, with a record that is a reference, a variable or a struct. Closed string and enum values give an Enum named by the encoded members, also under nullable containers. An int is Integer, an array recurses into items, a bare array is an error, an object with properties is a struct sorted by name, an object with items is a map, and a by-name union becomes a TypeRef.

Relation tests loop over cardinalities: to-many gives an array of references, intrinsic to-many an array of rows, an explicit non-intrinsic one stays ids, and a to-one intrinsic relation gives a Row. A Row serializes under its own kind. The test on missing shapes checks the ShapeError path, which reads as rows dot array marker dot cell, and its Display text.

```mermaid
sequenceDiagram
test->>bare_field: build FieldDefinition
test->>field_shape: read shape
field_shape->>test: OirType or ShapeError
```

## Values, transitions and entity flags
Lines: 715-900

These tests cover conversions into OirValue with the into method, OirTransitionFrom::matches for single, multiple and any sources, and the shared and intrinsic flags: each round trips when true, defaults to false when absent, and is omitted when false. frame_fields lists only intrinsic names. required_create_field_names excludes stamped fields, intrinsic fields, defaulted fields and fields merged from an imported entity.

The trait dispatch tests check that a declared dispatch mode round trips and is absent by default, and that dispatch_mode, given an entity and a Residence value, returns PersistedAwaited by default, HybridClientOnly for client, and RuntimeOptimistic for optimistic.

## Dispatch defaults, optional and sealed types
Lines: 901-966

The last dispatch test shows that with an entity or without one the default is PersistedAwaited. The optional constructor test shows that wrapping twice gives the same value as wrapping once. effective_type tests check that exactly one optional layer is unwrapped whether optionality was recorded by the wrapper, by the required flag or both. The struct update syntax with the two dots and a base value builds a field that copies the rest from a constructor call. A sealed type name in a payload is a nominal TypeRef, never an entity Reference.

## Config and payload fields
Lines: 968-1130

config_fields builds fields from a trait's declared config schema and defaults, sorted by name. A knob with a static default is required and carries the default, a knob with none is optional, and a value that must be evaluated, such as a forwarded config reference or an expression list, gets no static default. The payload_fields test shows an event's payload keys are required only where the author marked them, and sorted by name.

The named shape tests check that a declared alias is referenced by name, that unnamed shapes stay structural, and that named records list fields in name order while union arms keep declared order, since arm selection reads that order.

## close_named_types and how the crate uses these tests
Lines: 1132-1158

The final test builds a module whose entity field reaches an alias only through a union and a map, then calls close_named_types with a closure that returns the alias shape, and checks that the alias is registered. The closure returns Ok with a unit error type, written with turbofish. A control module with nothing referenced registers nothing. The whole file guards the behavior of the types module, which the compiler and shells depend on.
