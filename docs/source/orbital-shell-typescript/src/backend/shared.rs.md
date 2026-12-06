## What this file is for
Lines: 1-102
This Rust module generates the shared package of a kernel-hosted TypeScript app: the entity interfaces, the Zod schemas, the event protocol types, the per-trait config interfaces, the barrel file and the package manifest. It belongs to the backend module of the orbital-shell-typescript crate. It starts with a glob import from the parent module, a named import of a header helper from the codegen module and the type_identifier function from the core base crate.

split_nullable takes a reference to an OirType and returns a tuple of a reference and a bool. It peels the one Optional layer that carries nullability, because presence belongs to the required flag and nullability to the type. The match returns inner.as_ref() for Optional and the type itself for anything else, with the tuple saying which.

emit_named_type_declarations writes one export type per registered named type, hoisted before any entity that refers to it so a recursive interface resolves. It decides whether qualified names with dots need a module path, then calls emit_named_type_groups with a closure. That function takes a parameter typed impl Fn, so any closure of the right shape works. It builds a BTreeMap of identifiers, splits each name on dots into parents and a local name, counts the shared scope with zip and take_while, closes and opens export namespace blocks as the nesting changes, and indents each emitted line by scope depth. A String named code accumulates the output with push_str.

The method emit_named_type_zod_declarations in the impl block emits a lazy Zod schema constant for each named type, typed z.ZodType of the name. The comment explains z.lazy defers evaluating the object shape, which lets a recursive schema refer to its own constant.

```mermaid
flowchart LR
A[named types] --> B[emit_named_type_groups]
B --> C[type declarations]
B --> D[zod declarations]
```

## Entity interfaces
Lines: 104-330
generate_shared_entities returns an InternalFile for packages/shared/src/types/entities.ts. It builds the text in a String, pushing a header comment, then decides which core imports are needed. It uses iterator chains: flat_map over entities and their fields, chain with the named types, and any to ask whether an SExpr appears. A BTreeSet of names is built with into_iter and collect from an array, and retain removes names that a named type would shadow.

Several flags, such as any_trait_field and any_node_field, decide whether to inline type declarations, constants defined in the codegen header module. The comments explain the reason is pin safety, since older locked versions of the core package lack some exports.

For each entity it emits enum type aliases, a JSDoc comment and an interface that extends EntityRow, with id, createdAt and updatedAt fixed as strings. Each remaining field gets a doc line, which includes relation info through match on the cardinality enum, a base type from map_type_with_enum, an array wrapper for a to-many relation that is not already an array, a null union for nullable fields, and a question mark for optional ones. It then writes an Input interface for creation and an Update alias with Partial. Named types come last, so the entity interfaces lead the file, which a source map anchor needs.

## Zod schemas
Lines: 332-541
generate_shared_schemas builds packages/shared/src/schemas/entities.ts. It imports zod, imports named struct types from the types file, and builds the body into a separate String first so the header can import exactly what the body needs. It builds a directed graph of entity references in a HashMap of HashSets, using entry and or_default, and finds mutual circular pairs, since a circular reference breaks type inference with z.lazy.

For each distinct entity name it emits a z.object. A circular entity is emitted as an Object constant and the exported schema is annotated as ZodType of EntityRow. Each field starts from map_type_to_zod, gets constraint refinements, an array wrapper for to-many relations, then nullable and optional. Constraints are applied before the wrappers because zod's wrapper types have no refinement methods. It then emits an input schema that omits id and the timestamps and an update schema that is partial. Last, it looks at the body text with contains to decide which core types, validators and inline declarations to import, and assembles the file.

```mermaid
stateDiagram-v2
Field --> Constrained : apply_constraints_to_zod
Constrained --> Nullable : nullable type
Constrained --> Optional : not required
Nullable --> Optional : not required
```

## Barrel, manifest and constraints
Lines: 543-666
generate_shared_index writes the barrel from a raw string literal and adds export lines for qualified type roots. generate_shared_package_json writes a package manifest from a raw string, and then replaces a line to add a module type, because the kernel host's server imports a value through an export star, which Node links only for a module package. The comment explains the core package pin must match the rest of the scaffold, or a second copy would be installed and the branded types would clash.

apply_constraints_to_zod loops over OirConstraint values and matches each variant: minimum and maximum length, number limits, a pattern, email, phone, URL, UUID, non-empty and unique. For number limits it checks whether the value is a whole number by casting to i64 and back, so it prints an integer when it can. Unique adds nothing, because it is a database constraint.

## Event protocol types
Lines: 668-900
generate_shared_event_types writes types/events.ts. A raw string header re-exports the core package's EventRequest and EventResponse, so the compiled server and the kernel cannot drift, and declares BusBroadcastItem and a UserContext re-export. It then decides whether to inline the pattern value type, using any over every trait's events.

The main loop goes over each trait's events. For each event that has a payload schema it names a payload type, rewrites references to non-local entities to EntityRow, renders each field through payload_struct_ts, and collects the entity names and named types to import, with a mutable reference to a BTreeSet. The closure updates any_sexpr_payload with the or-assign operator. A type alias, not an interface, is used for payloads, since an interface with an optional key beside an index signature breaks assignability. Duplicate event keys are merged, the payload-typed entry winning, using iter_mut and find. Each trait also gets an event payload map type and a keyof event type.

```mermaid
sequenceDiagram
Module->>generate_shared_event_types: traits and events
generate_shared_event_types->>payload_struct_ts: field types
generate_shared_event_types->>generate_shared_event_types: collect imports
generate_shared_event_types->>Module: events.ts file
```

## Event imports and trait configs
Lines: 901-1136
The end of generate_shared_event_types removes EntityRow from the import set to avoid a duplicate import, writes imports for SExpr and for local entities, and appends the payload and map blocks under comment banners.

config_read_keys is an associated function with no self. It defines a nested function walk that takes a serde_json Value and a mutable set, and recursively matches on Object, Array and String. For an object whose root is config it adds the first path key; strings that start with at-config dot are scanned for a key, and the key is kept only if every character is alphanumeric or an underscore. The walker runs over the serialized trait, so it needs no per-variant code.

generate_shared_trait_configs writes types/configs.ts. For each trait with a declared config schema it builds rows of key, type and has_default. A default that is not itself a config binding makes the field required, so render bindings see the merged value. An array default on a scalar-declared knob derives its type from the default with oir_value_to_ts_type. Keys read in the body but not declared become optional EventPayloadValue fields, since the embedder's config supplies them. Rows are sorted and written as an interface. It then decides which core imports, named struct imports and inline declarations the file needs.

## Mapping types to Zod
Lines: 1138-1316
map_type_to_zod and map_type_to_zod_with_reference_module give the Zod text for an OirType. A single large match covers every variant. A string with enum values becomes z.enum, otherwise z.string. Numbers, booleans and sized integers get ranges from int_range. Dates depend on the projection: a host input also accepts a Date. Tuples, arrays, maps, optionals, unions and structs recurse into the same function. A union with no variants is z.never, and one variant is that variant, to avoid an invalid one-arm union.

A reference is z.string, because a relation field stores an id; a long comment records the bug where it was validated as an embedded row. A row refers lazily to the entity's schema. A named type becomes a lazy reference to its hoisted schema constant. A struct with additional properties uses catchall. An enum variant decodes encoded literal unions. Because match must cover every variant, a new IR type forces a decision here.

```mermaid
flowchart LR
A[OirType] --> B[map_type_to_zod]
B --> C[z.string]
B --> D[z.array]
B --> E[z.lazy]
B --> F[z.object]
```

## EntityFieldInfo
Lines: 1318-1352
EntityFieldInfo is a public struct, derived Debug and Clone, with the form type string, a numeric flag, optional enum values, the relation entity and cardinality, a required flag, a description used as help text and an element type for arrays of structs. It is exported from the module root for client code generation and the pattern registry. It carries no behavior.

## Tests of types and imports
Lines: 1354-1800
The to-many relation tests build entities with helper functions and check the generated types and schemas: a sized integer gets a ranged schema, an intrinsic to-many relation is one array of rows, a persisted one is an array of ids, a nullable one is one nullable array and never an array of arrays. The named type import tests check that schemas import named struct types from the types file, that a behavior-qualified alias becomes one identifier, that enum values give z.enum, that an optional field gets exactly one optional call, and that a recursive schema is a plain annotated assignment with no cast.

The config import tests check that a config field naming a struct brings its import and that a plain config adds none. Each test with the word control checks the unchanged case.

## Event protocol and timestamp tests
Lines: 1801-1925
The event protocol tests check that the generated events file imports and re-exports the core package's canonical types, restates nothing by hand, and mentions every top-level key of a recorded response fixture in its doc comment, read through a fixtures helper in the core base crate. The timestamp tests check that createdAt and updatedAt are ISO strings and that a declared createdAt field is typed only once.

## Nested named type imports
Lines: 1927-2081
These tests, tied to two gap codes in the header comment, build a module whose entity and event payloads reach a recursive named struct and an SExpr member. They check that the entities file imports SExpr, that the events file imports the named types and SExpr, that a payload key not marked required is optional, and that a module with no such types imports neither.

## Native open records and qualified names
Lines: 2084-2256
The last test module checks several native contract shapes. Open records keep presence, nullability and a typed catchall in TypeScript and Zod. A nullable named alias is emitted and imported. Names that match core contracts are not shadowed by imports. Qualified names such as Contract.Row become export namespace blocks with import-style references in both projection modes, and Zod references go through a module binding. The barrel exports the lexical roots, and encoded literal enums keep their members with quotes and backslashes escaped.

The module root re-exports EntityFieldInfo and calls these generators from generate_internal; the kernel host module and the client codegen call them too.
