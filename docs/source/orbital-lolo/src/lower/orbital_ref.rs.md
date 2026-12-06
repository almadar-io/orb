## What this file is for
Lines: 1-17
This module lowers an orbital reference declaration, the form where an orbital is named as an alias dot orbitals dot an upstream name, into a placeholder shape in the .orb output. It is not the resolved orbital. The compiler's inline phase later splices in the upstream traits, pages and entity and clears the reference. Everything except traits stays empty here, so validation, codegen and the runtime can see only that the orbital still needs resolving.

The file begins with use super::*, plus Located and IndexMap imports. Language idea: a glob import from the parent module shares one namespace across sibling files of the lowering stage.

## Small conversion helpers
Lines: 18-71
Four private helpers follow one convention: an empty collection becomes None. pairs_to_map turns a slice of key, value, span triples into an optional IndexMap, dropping the span because spans travel in a separate source map and never in the emitted .orb. names_to_option copies a slice of strings, spanned_names_to_option drops spans from name pairs, and list_pairs_to_map does the same for list-valued pairs such as roles and mounts. They take slices by reference and clone items, since the AST is only borrowed.

## Recording spans
Lines: 73-178
lower_orbital_reference takes many borrowed inputs: the parsed Orbital, file-level uses, alias tables, entity names, the event aliases, and a mutable LoloSourceMap, plus a base path string. It uses expect on the reference because the dispatcher already checked it, which panics only on a programmer error.

It inserts the orbital's own span at the base path, merges uses with merge_uses, and lowers the config overrides with lower_config_fields_to_map. A series of for loops then records a span for every override key under paths such as base.fields(k), base.pages(k), base.config(name) and base.traits(name).config(key). The comment explains the key shape must match byte for byte the paren-style paths the compiler's validators build, so a diagnostic can point at the exact .lolo key. A mutable borrow of the source map is passed in and filled as a side channel.

## Extending, retyping and trait overrides
Lines: 180-245
The extend and retype lists lower each added field with lower_field against the consumer's own entity names, collecting into a pre-sized Vec with with_capacity and returning early on error with the question mark operator. The trait overrides become an IndexMap from trait name to OrbitalRefTraitOverride. For each, retired header words are turned into an error located at the word's span. Call-site overrides are lowered by lower_call_site_overrides in the trait module, and the dispatch is converted by passing a function path to Option map.

```mermaid
flowchart LR
A[Orbital AST] --> B[lower_orbital_reference]
B --> C[OrbitalRefObject]
B --> D[sibling traits]
B --> E[CoreOrbital]
C --> E
D --> E
```

## Building the reference object
Lines: 247-302
The rebind tags are cloned with unwrap_or_default, retired words are rejected, and the import listens spelling is checked. Then an OrbitalRefObject is built with every remap, the optional flags persistence, collection, shared, identity and browser, the lowered traits, and the lowered listens. The persistence enum is translated with a match from the AST type to the core schema type, and the booleans such as page_modifiers use bool then for lazy Option creation.

```mermaid
sequenceDiagram
participant Caller
participant Lower as lower_orbital_reference
participant SourceMap
Caller->>Lower: Orbital and alias tables
Lower->>SourceMap: insert key spans
Lower->>Caller: CoreOrbital placeholder
```

## Sibling traits and the result
Lines: 304-369
Sibling traits authored inside the reference body are lowered with lower_trait_decl and an empty set of intrinsic fields, since the upstream entity is unknown at this stage. The call is wrapped with located so errors carry the trait's span. The function finally returns a CoreOrbital with the name, uses, the expects declarations, a synthetic entity reference ending in dot entity, the traits, the reference object, optional os grants and the types table, with everything else None or false.

The dispatcher lower_orbital in the parent module calls this function, and the compiler's inline phase consumes the placeholder. Those parts are defined elsewhere.
