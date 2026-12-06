## What this file is for
Lines: 1-15
This file holds loaders for project supplied inputs that the validate and compile commands consume: extra patterns, the services registry and component mappings. Every function is pub(crate), so the rest of orbital-cli can call them but nothing outside the crate can.

load_extra_patterns takes the path of the schema and an optional explicit path, and returns an Option of ExtraPatterns, a type from orbital_compiler. Returning Option rather than Result means any problem is reported as a warning on standard error and then treated as no extra patterns.

## Loading extra patterns
Lines: 16-93
If an explicit path is given and exists it is used, otherwise a warning is printed and the function returns None. Without one, it looks for patterns.json next to the schema and then under design-system, using the question mark operator on Option to return None when the schema has no parent directory, and find on an array iterator to pick the first existing candidate.

The file is read and parsed with from_json_str from orbital_core; each failure prints a warning and returns None, using match on Result. The loop then reads the patterns object. Each pattern name goes into a HashSet of types, and its property names go into a HashMap of sets. Two formats are handled: a legacy props array of objects with a name, and a propsSchema object whose keys are the names. The code uses iterator adapters, filter_map and collect, to build the set. An empty result gives None; otherwise it prints how many were loaded and returns ExtraPatterns.

```mermaid
flowchart LR
A[explicit path] --> C[patterns.json]
B[schema directory] --> C
C --> D[ExtraPatterns]
```

## Language data preflight and the services registry
Lines: 94-142
require_language_data is the one preflight every compiler backed command runs first. It calls ensure_language_ready and turns its typed error into an anyhow error by prefixing the error's code. ensure_language_ready calls orbital_core::language_data::preflight and uses inspect_err to print a fix message that points at orb update, without changing the error. It is read only and never installs anything.

load_services_registry returns a ServiceRegistryData. It runs the preflight first, then branches: without an explicit path it clones the registry baked into the installed core package, and with one it reads the file and parses it, wrapping failures with messages. Both projections come from one source so they cannot drift. The let else form handles the no path case.

```mermaid
sequenceDiagram
participant C as Command
participant P as patterns
participant L as language_data
C->>P: load_services_registry
P->>L: preflight
L-->>P: Ok or error code
P-->>C: ServiceRegistryData
```

## Project patterns and how the crate uses them
Lines: 143-178
load_project_patterns finds the same patterns.json by the same rule, but returns the raw serde_json Value, to be sent to the TypeScript shell as projectPatterns. A match with guard cases selects an existing explicit path, a missing explicit path that returns None, and discovery. The question mark operator on Option appears throughout. It counts the entries under patterns with map_or and returns None when there are none, otherwise prints the count.

The utils mod file re-exports load_extra_patterns, load_project_patterns, load_services_registry and require_language_data, and the validate, compile and verify commands call them.
