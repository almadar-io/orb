## What this file is for
Lines: 1-82
orbital.rs defines the Orbital struct, the unit of a program, and the declarations that connect orbitals: imports, lazy pages, expectations, and the inline-or-reference forms of entities, pages and orbitals. It is a submodule of the schema types module. It imports from_json_value from the crate's json_value module for a hand written deserializer, and the parent's names through a glob.

UseDeclaration is an import: a from path, an alias (renamed as on the wire, since as is a Rust keyword), optional config overrides in an IndexMap, and a lazy flag. LazyPage records a page served by a lazily used behavior: its route, owning orbital, the relative path of its own .orb file, link targets, protocol, ordering information, the traits it places, and a list of LazyTrait. LazyTrait records a trait's name, its DispatchMode (a type from another module), its listens, and whether it has a background tick. Empty vectors are skipped on write with skip_serializing_if equal to Vec::is_empty.

## Expect declarations
Lines: 83-248
ExpectDeclaration models a consumer-side requirement, that a sibling orbital provides something. It is an internally tagged serde enum with a lowercase kind field. It has seven variants, each with named fields: Identity, Entity, Event, Page, State, Transition and Config. Entity is the largest, carrying a name, shape, persistence, flags for shared, browser and self, four policy expressions, waivers and invariants. The self flag is stored in a field named own and renamed to self on the wire.

Each variant has a strict flag, set when the obligation was written in an expects-only orbital, meaning a spec; an unprovided strict obligation is an error. The enum carries an expect attribute that suppresses the clippy large_enum_variant lint with a written reason. expect, unlike allow, itself warns if the lint no longer fires.

is_strict matches every variant in one or-pattern and binds strict, so a new variant would force an update here. Orbital::is_spec returns the spec field; this impl block sits here, before the struct is defined further down the file, which Rust allows.

```mermaid
classDiagram
ExpectDeclaration <|-- Identity
ExpectDeclaration <|-- Entity
ExpectDeclaration <|-- Event
ExpectDeclaration <|-- Transition
ExpectDeclaration <|-- Config
ExpectDeclaration --> 2 more variants
```

## EntityRef
Lines: 249-365
EntityRefExtends inherits an imported entity, optionally renaming it and appending fields; it uses deny_unknown_fields. After the inline phase, it is rewritten into an inline entity.

EntityRef is an enum with three forms: Extends, Inline and Reference with a string. It derives Serialize with serde untagged, so each form is written as its own shape. Deserialize is written by hand: it reads a serde_json::Value, then matches. A string becomes Reference, an object with an extends key becomes Extends, any other object becomes Inline, and anything else is an error built with the Error::custom helper. Reading through a Value and then from_json_value lets the choice depend on a key, which untagged derive cannot do reliably when the shapes overlap.

Helper methods are_reference, as_reference and as_inline show how to expose enum variants through Option and matches!.

## PageRef
Lines: 366-502
PageRefObject is a reference to an imported page with overrides: path, protocol, address expression, linked entity, a trait list, ids, and modifiers such as access, indexing, title, description, translation, image, label, icon and roles. These types, such as PageAccess and PageMeta, are defined in the page module.

PageRef is an untagged enum with Inline, Object and Reference. The comment says Inline must be first because it is the most specific pattern: untagged enums are tried in order and the first that parses wins. Its methods is_reference, reference_string, as_inline and path_override return borrowed data. path_override uses as_deref to turn Option of String into Option of str.

## Orbital references
Lines: 503-680
OrbitalRefObject is the call-site form of an orbital import: a reference, rebinds of entity, fields and pages, page modifiers in a BTreeMap, omit and only lists, config, event and role remaps, entity remaps, mounts, extend, mock and retype lists, persistence and collection overrides, entity flags, per-trait overrides, and extra listens. It derives Default so it can be built with struct update syntax. The comment says it is transient: lowering creates it and the inline phase clears it.

OrbitalRefTraitOverride is the override surface for one imported trait: linked entity, config, events, fields, listens, emits scope and a dispatch mode. OrbitalRefListen uses serde flatten, which merges the fields of the inner ListenDefinition into the same JSON object as the trait name.

## The Orbital struct and how it is used
Lines: 681-802
Orbital is the feature unit, an entity plus traits plus pages. It uses deny_unknown_fields. Its fields are the name, id, uses, expects, a spec flag, a theme, services, the entity as an EntityRef, auxiliary entities for imported atom entities, the trait list, pages, emits, listens and exposes lists, an optional reference that must be empty in any resolved program, config knobs, os grants, domain context, design hints and a map of struct aliases flattened to PayloadField lists. A BTreeMap gives deterministic output order.

Other modules build on this file: OrbitalSchema in the parent holds a Vec of Orbital, the inline phase in the compiler rewrites the reference forms into inline ones, and validators read the expectations. Types such as ThemeRef, ServiceRef, TraitReference and DomainContext are defined in sibling modules.
