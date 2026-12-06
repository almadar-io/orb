## What this file is for
Lines: 1-23
This is the single embed of the pattern to component mapping, event contracts and props schema that the code generation shells consume. The module comment explains the history: three JSON files used to be baked into each shell's source, and a partial sync made codegen and the validator drift apart. Now they live once, here, and every consumer imports this module. All the data comes from the installed core package through the language_data module, not from the binary.

The imports are the crate's from_json_str, the cfg-gated std prelude, serde's Deserialize, HashMap and OnceLock. A small function named language returns the loaded language data after its preflight checks, which is where each JSON text is read.

```mermaid
flowchart LR
A[language data] --> B[parse once]
B --> C[ComponentMapping]
B --> D[EventContract]
B --> E[RegistryPattern]
```

## Component mapping and prop schema types
Lines: 25-148
ComponentMapping holds the component name, import path, category, a deprecated flag, an optional replacement and an optional client for game-specific patterns. The struct derives Deserialize with rename_all camelCase, and fields use serde(default) so missing values become false or None.

RegistryPayloadField and CallbackArg are small records for emit payloads and callback parameters. PropTypeSchema is recursive: it has a list of types, optional enum values, an optional boxed items schema, optional nested properties, required keys, and flags for cyclic, nullable and drawable slots. The Box is needed because a struct cannot contain itself without indirection. PropDecoder names a typed decoder that a compiled app applies to a value reaching a prop.

PropSchema is the definition of one prop: required, types, description, a kind marker, callback arguments, numeric enum values, an emit payload schema, element shape, nested properties, a cardinality for entity props, an optional decoder, required fields and a default JSON value. serde(rename) attributes map camelCase JSON names to snake_case Rust fields where the container's rename_all does not apply.

## Patterns, events and the parsed files
Lines: 150-249
RegistryPattern describes a pattern type: its type name, category, description, props schema, an optional fields_contract from the component's JSDoc tag, and optional accessible_name props. The doc comments say the fields contract is the capability that field enrichment keys on, never a list of pattern names. PayloadSchema, RegistryEvent and EventContract describe emitted events, with the contract also listing required events and flags for entity-aware and config-driven components.

Three private wrapper structs, ComponentMappingFile, EventContractsFile and PatternRegistryFile, match the shape of each JSON file, with one map field. Three accessor functions, component_mappings, event_contracts and pattern_definitions, each hold a function-local OnceLock, parse the text from the language data on first use, and panic with a message saying to reinstall the core package if the installed file is corrupt. The static OnceLock inside a function is Rust's idiom for lazily built shared data.

## Lookup functions
Lines: 251-309
get_component_mapping, get_event_contract and get_pattern_definition return Option of static references from the maps. get_fields_contract and get_accessible_name use the question mark operator on Option and as_deref to return a slice or string slice without cloning. is_registered_pattern checks the component mapping map, and get_all_patterns lists its keys.

binds_single_record answers true when a pattern's entity prop declares a record cardinality, which is declared registry data and not a name list. get_props_schema returns the props schema through Option::map with a field reference.

## Tests and how the crate uses this file
Lines: 311-349
Five tests check that mappings, event contracts and pattern definitions load. They use known patterns such as stat-card, table-view and form, check a component name and category, check that the form contract requires the SAVE event, and check that a props schema contains expected props.

The field_stamp module in the same folder calls get_fields_contract, the pattern_props tables use the registry's patterns function, and the shells re-export this module. The std lint reads component names from it, according to the module comment.
