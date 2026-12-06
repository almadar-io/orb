## What this file is for
Lines: 1-63
This is the root of the lower module in the orbital-lolo crate. It turns a parsed lolo program, the Program AST, into an OrbitalSchema from orbital-core, which is the in-memory form of a dot orb file. The module doc says the lowering is mechanical and, for canonical input, byte identical to a hand-written dot orb. Most of the work is delegated to the child modules declared here.

The top of the file gathers imports: the AST, LowerError and Located, the registry of behavior contracts, check_program for type checking, and a long list of schema types from orbital_core_base. Then come the module declarations: checks, config_knob_read, emit_listen, entity, orbital_ref, page, payload_contract, projection, render_prop_types, trait, tree_fold and type_helpers. Only entity is declared pub(crate), the rest are private. The name r#trait uses a raw identifier because trait is a Rust keyword.

A block of pub(crate) use lines re-exports selected functions from the child modules, so sibling files can write super::lower_emit instead of a long path. This is how modules and visibility are organised: private modules, with a curated crate-visible surface.

```mermaid
flowchart LR
A[mod.rs] --> B[checks]
A --> C[emit_listen]
A --> D[entity]
A --> E[orbital_ref]
A --> F[page]
A --> G[6 more modules]
```

## Public entry points
Lines: 65-214
LowerOptions is a public struct with a list of behavior packages and an optional source path. It derives Debug, Default and Clone. Derive macros generate trait implementations from the struct's fields.

A family of public functions wraps one another: lower_to_orb, lower_to_orb_with, lower_to_orb_with_prior, lower_to_orb_with_prior_with, lower_to_orb_with_map, lower_to_orb_with_map_with, and lower_to_orb_with_prior_and_map. All funnel into lower_to_orb_with_prior_and_map_with, which checks the language data, loads the shared contracts with LoloContracts::load_shared, and converts load errors with map_err and a match. It then calls the private lower_impl. This layering means each variant only adds a default, an Option::None for the prior schema or a discovered option set.

discovered_options finds installed behavior packages from the current directory and the user store, and treats discovery errors as hard errors. lower_impl rejects legacy app headers, resolves field projections, lowers names only, calls bake_list_shapes, collects synthetic trait names, stamps identity through orbital_core_base::stamp, and captures each trait's source declaration. Arc::make_mut gives a mutable view of a shared trait definition, copying only when it is shared.

```mermaid
sequenceDiagram
participant Caller
participant Public as lower_to_orb
participant Impl as lower_impl
participant Core as orbital_core_base
Caller->>Public: Program
Public->>Impl: Program and contracts
Impl->>Core: stamp_schema_identity
Impl->>Caller: schema and source map
```

## Lowering the whole program
Lines: 216-449
stamp_schema_identity is a public wrapper over the canonical minter in orbital_core_base, which moved there so the compiler can use it too. lower_to_orb_names_only is the main driver. It records imports in the source map, runs check_program as phase zero, and builds the alias table with resolve_type_alias. It runs reclassify_struct_unions, collects entity-shaped bodies and event aliases, and gathers the set of entity names and shared entity names across all orbitals, including expects declarations and import rebinds.

For each orbital it clones the file-level tables, merges the orbital's own aliases on top, and calls lower_orbital with a path string such as orbitals[0] for the source map, wrapping errors with located. After lowering it bakes tree fold definitions. After the loop it lowers the app-level config, types config wiring, and runs the cross-orbital checks check_listens_integrity, check_button_transitions, check_emit_payload_literals, check_behavior_contracts and type_call_site_message_keys. Finally it builds the OrbitalSchema, normalizes fn shapes, runs check_orbital_config_knobs_read for each orbital, and qualifies message keys.

## Message keys and themes
Lines: 451-572
qualify_message_keys serializes the schema to a serde_json value, qualifies every i18n key with the program name through helpers in orbital_core_base::messages, reports the first invalid key as MessageKeyInvalid, and reads the value back with from_json_value. Round-tripping through JSON is the pragmatic way this function rewrites many nested strings at once.

lower_theme_decl converts a ThemeDecl enum into a ThemeRef: a quoted key stays a reference and an inline block becomes a ThemeDefinition. theme_map returns None for an empty list. typed_theme_axis is generic over T with the bound serde::de::DeserializeOwned, meaning T can be built from JSON without borrowing from it. It turns flat key and value pairs into a typed struct by building a JSON object and deserializing. motion_shapes, lower_theme_tokens and lower_theme_variant fill the token structs, leaving authored-elsewhere axes as None.

## Type alias tables
Lines: 574-739
TypeAliasResolved is a crate-visible enum with two cases: Enum with its values, and Type with a TypeExpr and an optional type parameter name. EventTypeResolved is a struct holding an event alias's payload type, scope, description and type parameter. collect_event_type_bodies and collect_entity_type_bodies build lookup maps from the file's TypeAlias list by matching on the TypeBody enum.

reclassify_struct_unions is a post-pass over the alias map. The parser cannot tell an enum written as A or B from a union of struct aliases, because both have bare names, so after all aliases are known, this function rewrites enums whose members are all types into a Type with a Union. It collects rewrites in a Vec first and applies them after the loop, which avoids mutating the map while iterating it, a borrow checker rule. A mix of type names and plain words gives AmbiguousUnion. resolve_type_alias maps each TypeBody variant to a TypeAliasResolved.

## Lowering expects declarations
Lines: 741-897
lower_expects_decl converts an ExpectsDecl into an ExpectDeclaration. It defines a closure lower_shape that lowers an optional list of fields and uses transpose to swap Option and Result. It matches on the ExpectsKind enum: Identity, Entity with its persistence and access policies, Event with a payload lowered through emit_listen::lower_emit, Page with a protocol word checked by page::check_protocol_word, State, Transition and Config. The strict flag says whether the declaration is a hard obligation.

For Config it lowers one knob and uses ok_or_else to turn a missing key into an Internal error. is_spec_orbital returns true for an orbital that has only expects lines, which owns nothing and can never provide what it asks for.

## Spec orbitals and the types table
Lines: 899-1130
lower_spec_orbital builds a CoreOrbital for a spec: all expects are strict, a placeholder entity stands in because the IR requires one, and traits and pages are empty. vocabulary_values and vocabulary_entry turn a union of words into a payload field carrying its values.

orbital_types builds the types table that is stored on each orbital, a map from alias name to a list of PayloadField. It loops over every alias and matches on its resolved form: object shapes via struct_payload_properties, open objects and primitives via source_payload_field, enums as vocabulary entries, named targets, maps, arrays and tuples, tagged unions via union_payload_variants, and string literals. The match uses binding patterns like te at an or-pattern, which both names the matched value and tests several shapes at once. An empty result becomes None. spec_placeholder_entity builds the empty entity.

## Uses and orbital lowering
Lines: 1132-1435
merge_uses combines file-level uses with an orbital's own, where a local alias wins a collision, and lowers each config override with the self-reference guard turned off because an override legitimately forwards a knob of the same name. It uses filter, chain and map, collecting into a Result.

lower_orbital is the per-orbital lowering. A reference orbital goes to orbital_ref::lower_orbital_reference, and a spec goes to lower_spec_orbital. Otherwise it records spans in the source map, lowers the primary entity and the extra entities, rejects an entity named like a trait's generated State or Event union, merges uses, lowers expects and works out the intrinsic field names for each entity. Each trait is lowered with lower_trait_decl and given the intrinsic set of the entity it binds to, falling back to the primary one.

Top-level body expressions become a synthetic trait named __Composition with one INIT transition, so the compose pass in the compiler can find behavior calls. Pages are lowered by lower_page_decl, and the CoreOrbital is assembled with the lowered config at the declaration site.

```mermaid
flowchart LR
A[lower_orbital] --> B[lower_entity]
A --> C[lower_trait_decl]
A --> D[lower_page_decl]
A --> E[merge_uses]
A --> F[orbital_types]
```

## Tests: themes, entities and sealed types
Lines: 1437-1800
The tests module starts with a helper lower that parses and lowers a source string. Tests check a minimal orbital, round trips of an app theme and an inline theme through the formatter and parser, drawing-axis theme tokens, and rejection of unknown diagram keys and values. Entity tests check persistence modes, shared and runtime tags in any order, that a bare shared entity is an error, and that a nullable field is not required.

The sealed field tests use a source template with the word KIND replaced by runtime or persistent, showing that a sealed type is allowed only on a runtime entity and that a misspelled sealed type is an unknown type. Then come tests that lowered transitions, set effects, render-ui with null and emit payloads have the expected shape. The tests rely on assert_eq and on panic! in the other branch of a match.

## Tests: timeouts, enums, bindings and navigation
Lines: 1801-2175
A for-seconds state lowers to a timeout tick with an after-entry value and a synthesized TIMEOUT emit, while a state with no bound has none. An enum alias lowers to a string field with values. A union of type names that are not records is a type union, and a mix of a type name with a bare word is refused. Let bindings and top-level compose forms lower fine.

The explicit-binding tests check EntityFieldNeverSet: a read with no setter fails, a shared entity defers the check, an explicit set passes, the id field and an unlinked trait are skipped. The navigate tests show L1 no longer checks navigate reachability, which L2 handles with project-wide knowledge.

## Tests: emit payloads and set values
Lines: 2176-2564
Emit tests cover a complete payload, a missing required field, an extra field, a type mismatch, a struct literal into a tagged union payload, a scalar literal into one, and a binding that skips the type compare. Set-value tests cover a literal string to a string field, a number to a string field, a call-key field that needs a cast, and a primitive union alias where members are accepted and others are not. A let annotated by a union alias naming a sealed type is checked by serializing the schema and searching the JSON text. These tests use raw string literals, written with r and hash marks, to avoid escaping quotes.

## Tests: widths, listens payloads and s-expressions
Lines: 2566-2700
A width field such as u8 lowers to its width and unlowers back to the same name, and i64 lowers to int. A local listens payload typed by a primitive union alias lowers to a union with variants string and number, and a union with an SExpr member keeps that member. These tests inspect the lowered schema structure with let-else and expect.

## Tests: enums, payloads and config
Lines: 2701-2936
A set of a value outside a declared enum gives EnumValueNotMember with the closest suggestion, and a member passes. Payload tests show that at-payload types are resolved from the listens block, that a wrong type is a mismatch with value source at-payload dot count, and that a config knob type is checked. Nested payload paths defer to L2 to avoid false positives, resolve_top_segment rejects nested paths, and an emits block without a payload skips the required-field check.

## Tests: expects and how the crate uses this file
Lines: 2937-3192
The last tests cover expects. One lowers every form: identity, entity, trait event and page. Another checks that page protocol words are validated against the protocol table. An orbital of only expects lines is a spec with strict obligations and no traits, while expects beside a real entity stay lenient. An empty orbital still needs an entity. Further tests cover event payloads, config obligations with a format and relower round trip, annotations being refused, duplicate knobs, entity storage marks and access policies, and alias-qualified entity names from a used spec, including the ambiguity error.

Elsewhere in the crate, other modules such as the parser entry, the formatter and the CLI call the public lower_to_orb family. The child modules call back into this file for helpers like merge_uses, orbital_types and lower_expects_decl. Types such as Program and LoloContracts are defined elsewhere.
