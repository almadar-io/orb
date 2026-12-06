## What this file is for
Lines: 1-92
This file belongs to the inline phase and has two jobs. It parses reference strings such as Alias.traits.TraitName into a typed value, and it defines InlineContext, the lookup table that maps an import alias to the orbitals loaded under it. The error type, InlineError, comes from the parent module and is not defined here.

ParsedReference is an enum with six variants: Entity, Trait, Page, Theme, Service and Orbital. Each variant carries named fields, an alias and for most a name. An enum models a closed set of cases, and the compiler forces every match over it to handle each variant. It is pub(crate), so it is visible only inside this crate.

parse_reference takes a string slice and returns Result of ParsedReference or InlineError. It splits on dots into a Vec of string slices, rejects fewer than two parts, takes the first as the alias, and matches the second part against entity, traits, pages, theme, services and orbitals. Each arm checks the exact part count and returns InlineError::InvalidReference with the original string on a mismatch. The final wildcard arm handles any other keyword the same way.

```mermaid
flowchart LR
A[reference string] --> B[parse_reference]
B --> C[ParsedReference]
B --> D[InvalidReference]
```

## AliasEntry and InlineContext
Lines: 94-163
AliasEntry holds one imported behavior: its orbitals, a source_label used in error messages, the behavior_name that scopes its local type names, and an optional source_path. The orbitals sit in std::rc::Rc of a Vec. Rc is a single threaded reference counted pointer, so cloning an entry shares one inlined import across every orbital that uses it instead of copying it. The long doc comment explains why all orbitals are stored, not only the first: traits and pages may live in the second or later orbital of an organism registry.

InlineContext owns the working state. aliases is a HashMap from alias to AliasEntry. trait_origins is an Rc around a RefCell, which allows mutation through a shared reference by checking borrow rules at run time. defer_config_subst, explained in its doc comment, stops an import's own config defaults from replacing the at-config bindings, so a consumer's override is not clobbered. collect_references switches on recording of reference pairs, and referenced_orbitals lists the alias and orbital name pairs that call sites reference. The new constructor sets everything empty using Default::default for the cells.

## Origins and registering aliases
Lines: 165-226
trait_origin finds where a trait came from. The question mark after the Option expression returns None early if neither a source declaration nor an id exists. It looks up a recorded origin in the shared map by path and id, borrowing the RefCell, and otherwise builds a new SourceTraitOrigin, a type from the loader. record_trait_origin stores an origin with borrow_mut when the current path, the trait id and the origin are all present, matched together as a tuple of Options.

add_alias wraps one orbital for tests, marked allow(dead_code) because only test code calls it. add_alias_multi accepts anything that converts into an Rc of Vec through the Into bound on an impl Trait parameter, a generic argument written inline. set_behavior_name updates an existing entry through get_mut.

## Finding the orbital that owns a trait
Lines: 228-538
A family of lookups answers questions about an imported trait: local_types_for_trait_orbital, get_entity_for_trait_orbital, get_aux_entities_for_trait_orbital, get_expects_for_trait_orbital, get_trait_orbital, get_types_for_trait_orbital, get_bound_entity_for_trait_orbital and get_orbital_config_for_trait. They share one rule: try the trait_ref_id first, then fall back to a name scan, so imports without ids behave as before. The doc comments give reasons for each: expectations and auxiliary entities must travel with an import because uses inlines traits and never whole orbitals.

find_orbital_for_trait is the shared private helper. Its signature carries a lifetime parameter a, tying the returned references to the borrowed AliasEntry, so the compiler knows the results cannot outlive it. It matches TraitReference variants with patterns like Reference with ref_id: Some(rid), and name matching also accepts a reference string ending in dot plus the name.

get_bound_entity_for_trait_orbital resolves the entity the trait's own binding names across primary and auxiliary entities, falling back to the primary. get_trait_by_ref_id, get_page_by_ref_id and get_entity_by_extends_id do lookups by id alone and return None, not an error, so callers fall back to name.

```mermaid
flowchart LR
A[trait lookups] --> B[find_orbital_for_trait]
B --> C[ref_id scan]
B --> D[name scan]
C --> E[owning orbital]
D --> E
```

## Referenced orbitals and sibling entities
Lines: 588-660
reference_orbital records an alias and orbital pair once, checking contains before push. sibling_bound_entity finds the entity a sibling trait is bound to. Two closures do the work: declared searches an orbital's primary then auxiliary entities by chaining std::iter::once with the auxiliary iterator, and declares_trait checks for an inline trait with matches!. It looks first in the orbital declaring the parent, then in the other referenced orbitals. If two orbitals declare the entity with different serialized field lists, it returns InlineError::AmbiguousSiblingEntity, and the question mark and Result of Option type separate not found from conflicting.

## Direct getters
Lines: 662-867
get_entry returns a reference or UnknownAlias, using ok_or_else. get_entity takes the first orbital's entity, and returns EntityNotFound if it is still a Reference or Extends, since the loader should already have made it inline. get_trait scans all orbitals and matches inline names and reference names. get_trait_beside prefers the orbital that declares a named neighbor trait. get_page, get_theme, get_service and get_orbital follow the same pattern, each returning its own not found error with the source label. get_orbital returns a clone of an already inlined orbital.

## How the rest of the crate uses it
Lines: 867-867
The inline phase builds an InlineContext per orbital, registers aliases from the loader, and calls these getters while resolving each reference. qualify::LocalTypes, ReferencePair and SourceTraitOrigin are defined elsewhere.
