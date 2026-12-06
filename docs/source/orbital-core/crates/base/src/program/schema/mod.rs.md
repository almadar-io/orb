## What this file is for
Lines: 1-26

This is the root of the schema module, the Rust types for Orbital schemas. They mirror the TypeScript OrbitalSchema and can read .orb files. The file does little itself: it declares child modules and re-exports their public items, so the rest of the crate writes one short path.

It declares embed_tokens, format, fingerprint, behavior_value, quote, row_route, sexpr and types. pub mod makes a module public, and pub use re-exports a name as if it were defined here. A glob re-export, pub use types::star, lifts everything public from the types module. It also imports the crate's Result type and Arc.

```mermaid
flowchart LR
A[schema mod] --> B[types]
A --> C[sexpr]
A --> D[format]
A --> E[fingerprint]
A --> F[3 more modules]
```

## Parsing
Lines: 28-48

parse_schema reads an OrbitalSchema from JSON text. If the text holds a def key, it goes through program_from_json, which resolves shared records. Otherwise it creates a serde_json Deserializer and calls serde_path_to_error::deserialize, which wraps a failure with the JSON path of the bad node, for example orbitals, index, traits, index and so on. The question mark operator converts the error into the crate's error type through a From impl.

parse_schema_file is only compiled with the std feature. It reads the file to a string and calls parse_schema. The cfg attribute removes the function otherwise, which keeps the crate usable without the standard library.

## Normalizing fn shapes
Lines: 50-136

normalize_fn_shapes rewrites every flat fn lambda to the grouped form, as the comment says, and is idempotent. It walks the places where S-expressions live: transition guards and effects, tick guards and effects, reference trait config defaults, and entity field defaults. It matches on TraitReference: an Inline trait is mutated through Arc::make_mut, which clones the data only if the Arc is shared, and a Reference trait normalizes config defaults.

state_machine.edit takes a closure that gets the machine mutably. normalize_entity_ref_defaults matches on EntityRef, and normalize_field_default recurses into items and properties. Optional values are handled with as_mut and if let.

## Tests and how the crate uses it
Lines: 138-155

One test parses a minimal schema and checks its name, version and empty orbitals list. The lolo lowerer calls normalize_fn_shapes so emitted files are canonical, and the compiler calls it after inlining so raw .orb input is canonical before validation and code generation.
