## What this file is for
Lines: 1-20
This is the main entry point for composing several orbital definitions into one application schema. It applies event wiring, picks a layout strategy and generates pages. It is a port of the TypeScript compose-behaviors builder and must give byte identical output, so it works on raw Value objects instead of the typed Orbital schema, to keep field order and optional-field presence the same as JavaScript.

It imports EventWiringEntry and LayoutStrategy from its sibling modules, and uses the thiserror crate for error types.

## Errors and types
Lines: 21-101
ComposeError is an enum deriving Error from thiserror. Each variant has an error attribute holding its message. Json wraps serde_json Error with from, which generates a From impl so the question mark operator converts automatically. The others are MissingArgument, InvalidArgument and UnknownOperator.

ComposeBehaviorsInput mirrors the TypeScript shape, with serde rename attributes to give camelCase names, and skip_serializing_if to omit None options. It holds app_name, a Vec of Value orbitals, and optional layout strategy, event wiring and entity mappings. LayoutMetadata, WiringMetadata and ComposeBehaviorsResult carry the answer: the schema as a Value, the strategy with page count, and the connection count.

```mermaid
classDiagram
class ComposeBehaviorsInput
class ComposeBehaviorsResult
class LayoutMetadata
class WiringMetadata
ComposeBehaviorsResult --> LayoutMetadata : layout
ComposeBehaviorsResult --> WiringMetadata : wiring
```

## Page generation
Lines: 102-232
get_entity_name takes an Option of a reference to a Value and uses the question mark operator on options to bail out early. It accepts a string reference, stripping the .entity suffix, or an inline object with a name. get_orbital_name defaults to Main.

build_page and build_dashboard_page build objects by inserting keys in a fixed order, and drop primaryEntity when it is None to mimic JSON stringify dropping undefined. generate_pages matches on the strategy. Single makes one page from the first orbital, Dashboard makes the DashboardPage at the root, and Sidebar, Tabs and WizardFlow share one arm with an or pattern and make one page per orbital, with the first at the root path and others at a kebab case path. parse_layout_strategy_string maps the strings to variants and returns InvalidArgument for others.

## compose_behaviors
Lines: 233-370
compose_behaviors destructures its input and first merges ledgers and finds the highest schemaVersion with a fold, calling helpers in compose_app. If an input already has an orbitals array it is unpacked by as_definitions.

Then five steps run. Event wiring clones the orbitals and applies the wiring when it is not empty. The strategy is detected when it is missing or auto, otherwise parsed, and the question mark returns an error early. Pages are generated, and each orbital gets a page unless it already has pages or is a reference import. Finally the schema object is built with name, version, orbitals, and the optional schemaVersion and ledger. The result reports page and connection counts.

```mermaid
flowchart LR
A[merge ledgers] --> B[apply wiring]
B --> C[pick strategy]
C --> D[generate_pages]
D --> E[build schema]
```

## Value-based wiring
Lines: 371-467
apply_event_wiring_value repeats the typed wiring on raw values, adding an external emit to the source trait and an external listen to the target, without duplicates. It uses the json macro from the module root. ensure_array_field replaces a missing or non-array field with an empty array.

find_inline_trait_mut returns a mutable borrow with a lifetime a tied to the orbital slice. An inline trait is an object with a name and no ref. A closing comment notes that returning a borrow from inside a loop relies on modern borrow checker behavior, and suggests indices if a toolchain regresses. The composition module re-exports compose_behaviors and its types for the rest of the compiler.
