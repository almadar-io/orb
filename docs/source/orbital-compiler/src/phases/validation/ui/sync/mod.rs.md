## What this file is for
Lines: 1-34
This is the module root for the sync folder of the UI validation phase. The header says the folder holds pattern and service definitions synced from a TypeScript source of truth, and that generated files must not be edited by hand. The module itself mostly declares and re-exports.

The pub mod lines declare submodules: action_affinity, content, icons and services. The comment says content is hand written. The line pub use orbital_core_base::language::pattern_props as patterns makes a module from another crate appear here under a new name, so older paths keep working while the data lives in the base crate.

The pub use lines then lift chosen functions and constants to this level, so a caller can write sync::is_form_pattern and not a longer path. This shows how Rust modules control visibility: items are private by default, and pub use is a re-export.

```mermaid
flowchart LR
A[sync] --> B[action_affinity]
A --> C[content]
A --> D[icons]
A --> E[services]
A --> F[patterns]
```

## ExtraPatterns
Lines: 35-60
ExtraPatterns holds patterns loaded from a project local file. It has a set of type names and a map from a pattern type to its set of valid prop names. It derives Debug, Clone and Default, so an empty value is cheap to make.

contains_pattern and get_valid_props are methods on a shared reference to self. The second returns an Option of a reference into the map, so no copy is made and the caller cannot keep it past the life of the struct. The validator merges these with the core patterns.

How the crate uses it: the render-ui validators import patterns, icons, content and services helpers through this module. The submodules themselves are separate files.
