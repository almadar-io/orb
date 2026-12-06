## What this file is for
Lines: 1-22

This is the root of the types module of the Orbital Intermediate Representation, the OIR. It defines the top-level OirModule and declares the child modules that hold the rest of the IR types, then re-exports their public items so callers can write one path. It sits in orbital-core under program and ir.

The imports show where the pieces come from: schema types for fields, services and themes, an IndexMap collection, serde derive macros, a Shared pointer type and a HashMap. The cfg attribute at the top imports the standard prelude when the std feature is off, a pattern for crates that can build with or without the standard library.

OirConfigFieldType pairs an OirType with an optional list of enum values, so code generators can emit literal unions instead of plain strings. The serde rename attribute maps the Rust field field_type to the JSON key type, and skip_serializing_if leaves out a missing list.

```mermaid
flowchart LR
A[OirModule] --> B[OirEntity]
A --> C[OirTrait]
A --> D[OirPage]
A --> E[OirType]
```

## The OirModule struct
Lines: 24-105

OirModule is one per .orb schema. Its derive line gives Debug, Clone, Serialize and Deserialize, and rename_all camelCase makes every JSON key camel case. The core fields are name, version, optional description, and vectors of entities, traits and pages. The rest are optional additions: themes, a default theme, services, browser services, egress origins, program credentials, inbound routes, os grants, expected entities, locales, site metadata, named types and metadata.

Most optional collections carry skip_serializing_if with Vec::is_empty plus default, so a missing key on the wire reads as an empty vector and an empty vector is not written. That keeps the JSON small and the format backward compatible. named_types is a BTreeMap, a sorted map, so output is stable.

## Lookup and shaping methods
Lines: 107-279

close_named_types is generic over an error type E and takes a closure bound by impl Fn that looks up an alias and may fail. It collects every TypeRef name used in entity fields, event payload schemas and trait config, then works through a pending stack with while let, registering each shape and queuing the names that shape refers to. The question mark operator returns the first lookup error.

await_render_rows flattens each transition's await_render into AwaitRenderRow values, matching on OirTransitionFrom. initial_page and not_found_page pick pages. new builds an empty module, taking impl Into of String so callers can pass string slices. invoked_services chains the iterators of transition effects and tick effects. distinct_entities keeps the first of same-named entities using a HashSet whose insert returns false on a repeat. find_entity, find_trait and find_page search by name, and resolve_entity_ref and resolve_trait_ref prefer an exact id and fall back to an exact name.

## Collection policy inheritance
Lines: 282-345

resolve_collection_policy_inheritance takes a mutable borrow of the module. It defines a local type alias for a tuple of four optional policy expressions, builds a map from collection name to directives for entities that declare any, and then copies those onto other entities bound to the same collection that declare none. The doc comment explains the reason: one table cannot honestly carry two different visibility rules, and without this a trait over the same collection would get no policy at all, which means allow-all. The let else form skips entities with no match. find_page_by_path finishes the impl.

```mermaid
sequenceDiagram
resolve->>OirModule: resolve_collection_policy_inheritance
OirModule->>OirEntity: declares_access_policy
OirModule->>OirEntity: copy four policies
```

## Child modules and re-exports
Lines: 347-385

The file declares private child modules entity, oir_type, shape, traits, transition, page, union_arms and value, and then re-exports their public items with pub use. The effect is that the rest of the crate sees one flat namespace of OIR types. pub(crate) use limits one function, deserialize_type_contract_version, to the crate. Three test modules are declared under the test configuration.

How the crate uses it: the compiler builds OirModule values, validation and shells read them, and the serde derives let orb pass the module to shells as JSON.
