## What this file is for
Lines: 1-153
traits.rs defines the trait side of the schema. A trait is the behavior unit of an orbital: a state machine bound to an entity, with emits, listens, ticks and a config schema. The file holds TraitDefinition, the inline-or-reference enum TraitReference, config fields, and a check for retired keys. It is a submodule of the schema types module, and it imports from_json_value for its hand written deserializer.

TraitTypeParamDef describes one trait-level type parameter declared like (V : Type): a name, a kind string and an optional default. It derives PartialEq and Eq.

TraitReference is an enum with two variants. Inline holds an Arc of TraitDefinition, so cloning a reference shares the definition. Reference is a struct variant with fourteen optional fields: the ref name, ids, a local name, a linked entity, call-site config overrides as ConfigField entries, event renames, field renames, a listens replacement, an emits scope, type arguments and a dispatch mode. The doc comments describe what the inline phase of the compiler does with each.

Its impl has three accessors: trait_name, which picks the reference or the name with Option::or, trait_ref_id and trait_decl_id. All of them match on the enum and return borrowed strs through as_deref.

```mermaid
classDiagram
TraitReference <|-- Inline
TraitReference <|-- Reference
Inline --> TraitDefinition : Arc
Reference --> ConfigField : config
Reference --> ListenDefinition : listens
```

## Hand written serde for TraitReference
Lines: 154-273
Serde cannot derive the wanted wire format for this enum, so both directions are written by hand. TraitReferenceFields is a private struct, with pub(super) fields, that mirrors the Reference variant for reading. It uses deny_unknown_fields, so an unknown key gives a field-level error. TraitReferenceFieldsRef mirrors it for writing, with fields that are references with a lifetime parameter, so serializing borrows from the enum instead of cloning.

The Serialize impl matches self. An Inline trait serializes as the bare TraitDefinition, by dereferencing the Arc twice and calling serialize. A Reference builds the borrowing mirror and serializes that. The result is a flat object with no variant tag, byte for byte like the older untagged derive.

## Retired keys
Lines: 274-360
RETIRED_TRAIT_KEY_CODE is the string ORB_SCHEMA_RETIRED_TRAIT_KEY. RETIRED_TRAIT_KEYS is a const slice of pairs: a retired key and a sentence telling the author what replaces it. The retired keys are local, category and scope, each replaced by dispatch or by deleting the key.

RetiredTraitKey records a path, an optional trait name, the key and its replacement, with static strs. detail builds a readable sentence with format!, and message prefixes the code. retired_keys_of scans one JSON object for any retired key using iter, filter and map into a collected Vec. retired_trait_keys walks orbitals and their traits in a document with enumerate, using let-else and continue to skip missing arrays, and returns every occurrence with a path like orbitals[0].traits[1].category.

## Deserializing and the entity contract
Lines: 361-430
The Deserialize impl for TraitReference reads a serde_json::Value first. The doc comment gives the reason: dispatching on one discriminator instead of serde's untagged trial means an error names the real offending field. It requires an object, returns an error for the first retired key, then decides the form. An object with a ref key, or one with no stateMachine, is a reference, read into TraitReferenceFields with from_json_value and copied field by field into the variant. Otherwise it is read as a TraitDefinition and wrapped in Arc::new.

EntityFieldContract holds the fields a rebind target must provide: the entity fields the trait reads in requires, and the ones it writes in provides. Both arrays are always written, because the TypeScript validator requires both keys even when empty.

## TraitDefinition
Lines: 431-599
TraitDefinition is the full trait. It uses deny_unknown_fields. Its fields cover the name and id, a rebindable marker, an inferred entity contract, an inferred effect row of type EffectRow from elsewhere, a description, the linked entity and its id, two id side maps for entity and trait embed references, emits and listens held in Shared Vec, dropped listens, the state machine in a Shared handle, optional ticks, config as an IndexMap of ConfigField, data entities, a declared dispatch mode, provenance metadata from the inline phase, the resolved source entity in an Arc, type parameters, and a transient type args map that the compiler consumes. The comments mark which fields are derived by the lowerer and which are cleared before output.

The impl follows. propositions_mut delegates to the state machine.

## Trait analysis methods
Lines: 600-720
ticks_in_background_at_rest finds the initial state with find and map, then asks whether any background tick names no state or names the initial one. The pattern None or Some of an empty slice covers the no-state case.

reads_dispatch_memory defines a closure reads that parses a binding string with OirBinding::parse, a type from the crate's ir module, and checks whether its root is PrevEvents or PrevStates. It then chains guards, effects and ensures with chain and flatten, and uses any_string, from methods.rs, to test every string of every expression.

dispatch_mode calls crate::dispatch_mode::compute, so compiled and runtime paths use one rule; its other arguments are unused, named with an underscore. touches_server asks whether any live transition or non-background tick has an effect that runs on the server, using sexpr_runs_server_effect from another module and skipping transitions whose guard is statically false.

referenced_entity_field_names uses the canonical walker collect_entity_field_refs over guards, effects, tick guards, tick effects and config defaults, then combines referenced and set fields into one HashSet with into_keys and extend.

## Metadata, dispatch mode and ConfigField
Lines: 721-920
SourceBehaviorMetadata and SourceDeclarationMetadata record where a trait was imported from. DispatchMode is a Copy enum with Client, Optimistic and Server, lowercased on the wire.

ConfigField describes a config knob. Its field_type is a string. It carries a default that uses the present-null deserializer from the parent module, label, description, synonyms and tier annotations used by studio tools, literal union values, a union flag, items and properties for compound types, a required marker, a ref id, a projection, forwarded-from provenance, a nested forwarded list, an in-memory only forward_source marked with serde skip, a payload companion name, and a wired flag. The comments explain how each survives the inline phase, so a resolved program can still show where a value came from.

is_declaration_form returns false for a wired entry or for an unknown-typed entry with no annotations, and true otherwise. That is how the compiler tells a new knob from a plain call-site override.

The rest of the crate uses this file everywhere that touches behaviors: Orbital and PageDefinition hold TraitReference values, the compiler's inline phase resolves references into TraitDefinition values, and the kernel reads dispatch and tick helpers from here.
