## What this file is for
Lines: 1-24
This file is a child of the registry module. It holds the embedded UI patterns with their props and payload shapes, the installed behavior names and the built-in theme names. Everything comes from installed packages, not from data baked into the binary. A glob import of the parent, use super::*, supplies HashMap, HashSet, OnceLock, Deserialize and PayloadTypeWhen, and the file also imports from_json_str and from_json_value.

patterns_json returns the raw patterns registry text from the language data after its preflight. builtin_theme_names returns a static slice of strings: the data-theme keys of every installed core preset, in the form name-light and name-dark. It builds the list once in a function-local OnceLock from the theme module's installed presets. The comment says these, plus any theme names declared inline by an orbital, form the set the theme-reference validator accepts.

```mermaid
flowchart LR
A[patterns registry JSON] --> B[PatternsFile]
B --> C[EmbeddedPattern]
C --> D[patterns]
D --> E[get_pattern]
D --> F[is_known_pattern]
```

## Payload, callback and required types
Lines: 26-114
EmbeddedPayloadField describes one field of an emit or listen payload and mirrors a trait's payload schema entries, so later phases can compare a component's documented bus shape with a trait's declared emits payload. It has a name, a type, a required flag, optional knob-conditional types, a kind and a payload-for pairing. The field named type uses the raw identifier r#type, because type is a Rust keyword, and the JSON key renames use serde(rename) where the Rust name differs.

EmbeddedCallbackArg describes one positional argument of a React callback prop, with an optional boxed nested schema of type EmbeddedPatternProp, so an object-typed argument keeps its structure instead of becoming a shapeless object.

RequiredFlag is an untagged enum, a bool or a list of names, because the registry writes both shapes. A manual Default impl returns the false form. required_on_parent is true only for the bool true form. The comment explains an earlier bug where the list form counted as required on the parent, which wrongly demanded an optional relation on every form-section field. as_names returns the required sub-keys as a slice, and an empty slice for the bool form.

## Pattern props and patterns
Lines: 116-263
EmbeddedPatternProp is the large struct for one prop in a pattern's props schema. Its fields cover types, enum values, a required flag, a kind marker with a long comment listing the event related kinds and callbacks, an item kind, an event field, a notification flag, emit and listen payload schemas, callback arguments, per-element shape through a boxed items field, nested properties, required fields for entity-row props, and a payload-for sibling pairing. Boxed and map-held nested props make the type recursive. Most fields use serde(default), so they are absent-tolerant, and several use rename for camelCase JSON keys.

EmbeddedPattern holds the type, category, an IndexMap of props schema, which keeps the insertion order of the JSON, an entity-aware flag and an optional fields contract. PATTERNS is a public static OnceLock of a map of patterns. PatternEntry wraps an Option of EmbeddedPattern and has a hand-written Deserialize impl with an explicit lifetime. It deserialises a raw JSON value and keeps the pattern only if it parses, so one bad entry does not break the whole registry, and the raw value lives only for its own parse, so the whole registry is never held as one JSON tree. PatternsFile wraps the map of entries.

patterns parses the registry once per process with get_or_init and filter_map drops entries that did not parse. is_known_pattern and get_pattern are thin lookups.

## Known behaviors
Lines: 265-316
A comment says behavior packages are installed, not baked, so a behavior name is known when an installed package ships a file with that name. Three functions are compiled only with the std feature. is_known_behavior calls installed_behavior_index_contains, which reads the current directory, finds the user store, discovers packages and asks each package for its names. Failures return false through let else. package_behavior_names keeps a static OnceLock around a Mutex of a map from registry root to a set of names, so each package's names are computed once. It locks, returns a clone on a hit, and otherwise computes the names with indexed_names from the behavior_index module, stores a clone, and returns the set.

The Mutex gives safe shared mutation across threads. The expect messages say the lock is poisoned, which can only happen after a panic while holding it.

```mermaid
sequenceDiagram
participant C as Caller
participant P as package_behavior_names
participant K as Cache
participant I as indexed_names
C->>P: package
P->>K: lookup root
K-->>P: miss
P->>I: compute names
I-->>P: set of names
P-->>C: names
```

## How the crate uses this file
Lines: 316-316
The registry module declares this file as a private child and re-exports patterns, get_pattern, is_known_pattern, builtin_theme_names and the embedded pattern types. The pattern_props tables in the sibling folder are built from patterns, and the validator uses is_known_behavior and the payload schemas when it checks render-ui bindings.
