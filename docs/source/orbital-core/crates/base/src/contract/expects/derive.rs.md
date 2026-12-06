## What this file is for
Lines: 1-25
This file holds derive_expectations, the one public function that computes an orbital's expects declarations from the whole program it sits in. It is a child module of the expects module, and its single glob import, use super::star, brings in everything the parent declares and the helper modules re-export, such as Value, HashMap, Walk and the diagnostic types. The parent file's header explains the goal: the declarations are derived, never authored, by walking the program's JSON.

The signature takes the program as a serde_json Value, an orbital name and an optional BehaviorLoader, a type alias defined in the parent for a borrowed function that resolves an imported behavior by its uses path. It returns Result of DerivedExpectations or a String. The comment says the function is pure and that an incompatible shape union is an error. A let else looks the orbital up by name and, when it is absent, returns Ok with one UnknownOrbital diagnostic. An unknown orbital is data to report, not a failure.

```mermaid
flowchart LR
A[program JSON] --> B[derive expectations]
C[behavior loader] --> B
B --> D[expectations]
B --> E[diagnostics]
```

## Entity owners and imported contributions
Lines: 26-92
Two HashMaps record which orbital owns each entity name and its definition, filled from every orbital's inline entities, with the first owner winning through a contains_key check. The tuple pattern in if let matches only when both the entity name and the orbital name exist.

When a loader is given, a second pass looks at each orbital's uses list. The chain of get, and_then, into_iter and flatten turns an optional array into an iterator that may be empty, and filter_map with the question mark inside a closure that returns Option builds a map from alias to path, dropping bad entries. For each trait of that orbital, a match finds a reference string, skipping inline traits with continue. parse_imported_trait_ref splits the text into an alias and a trait name, and the loader returns the behavior. contributed_entities_of says which entities that trait brings along. If the call site rebinds the linked entity, only auxiliary entities count, otherwise the bound entity too. Names not already owned are recorded under the importing orbital and in a contributed set, which later stops false diagnostics.

## Identity and page owners
Lines: 93-146
The identity entity, the one flagged identity true, is searched in three places in order: each orbital's primary entity, then every inline entity, then through imports using imported_identity_of with a fresh visited set. Each step runs only if the previous found none, using Option's is_none checks.

A BTreeMap from page path to owning orbital is built, keeping the first owner with entry and or_insert_with. BTreeMap keeps keys sorted, so output is stable. Then the orbital's own entity definitions and names are collected, and a Walk struct is created. Walk borrows the maps and holds the results so far: user fields, entity references and page references. Borrowing the maps with references avoids copying them.

## Walking the orbital
Lines: 147-281
Four policy keys of each own entity are walked. Then each relation field adds an entity reference to its target, and entities listed under reference are added as well. The code reads JSON with long chains of get and as_array, because the program is plain serde_json data and not typed structs.

Each trait of the orbital is visited. A string trait is skipped. A linked entity is added as a reference and its config is walked. For an inline trait the walk covers the guards, transition guards and effects, initial effects, ticks, and listens with their guards and payload mappings. A final loop looks at every listen whose source kind is orbital. A let else with a tuple of three Options pulls out the source orbital, trait and event, and continues when any is missing. A listen to the orbital itself is skipped. A listen naming an orbital the program lacks becomes an EventSourceUnknown diagnostic. Otherwise an event declaration is built with the json! macro and added if not already present.

```mermaid
flowchart LR
A[policies] --> W[Walk]
B[relation fields] --> W
C[trait effects and guards] --> W
D[listens] --> E[event expectations]
```

## Assembling the result
Lines: 282-420
Authored expects are copied first. An authored identity expectation naming another roster is renamed to the identity this program binds, and two authored identity entries are merged with merge_expectation_shape, whose error is returned with the question mark operator. If the walk saw @user fields, the identity entity's own reference set is folded in.

For user fields, the shape is made from the declared field in the authored identity or in the identity entity, with or_else as the fallback. A field found nowhere becomes an IdentityFieldNotDeclared diagnostic. The identity declaration is built as a serde_json Map and added through add_expectation. Page references become page declarations. Entity references become entity declarations whose shape copies the provider's field definitions verbatim, and a missing field gives an EntityFieldNotDeclared diagnostic unless the entity was contributed by an import.

Event declarations are appended if absent. At the end, every JSON value is converted to a typed ExpectDeclaration with from_json_value, and collect into Result of Vec stops at the first failure. The function returns DerivedExpectations with the declarations and the diagnostics.

The rest of the crate uses this function through the expects module, which re-exports it with pub use. The code that calls it for a program is defined elsewhere.

```mermaid
sequenceDiagram
participant C as caller
participant D as derive expectations
participant W as Walk
participant M as merge
C->>D: schema and orbital name
D->>W: walk policies and traits
W-->>D: refs and user fields
D->>M: add expectation
D-->>C: DerivedExpectations
```
