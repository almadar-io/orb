## What this file is for
Lines: 1-27
This file is a child module of the expects module. Its header says it covers what an orbital imports and contributes: imported traits, contributed entities and the page a navigate reaches. It starts with use super::star, which brings in the parent's items, and from_json_value. Most functions are pub(super), which makes them visible to the parent module and its other children but not to the rest of the crate, a way to share helpers inside one module tree.

name_of reads the name field of a JSON value as Option<&str> with get and and_then. orbitals reads the orbitals array and returns a slice, with unwrap_or of an empty slice as the fallback, so callers need no checks. behavior_name_of takes the last path segment with rsplit and removes a .orb suffix. is_inline_trait says a JSON object with a name and no ref key is an inline trait, using is_some_and.

```mermaid
flowchart LR
A[name of] --> B[orbitals]
B --> C[is inline trait]
```

## Parsing and contributions
Lines: 28-119
parse_imported_trait_ref splits text like Alias dot traits dot Trait into the alias and the trait name. It walks a split iterator with next and the question mark operator, which returns None early when a part is missing. A small closure, pascal, checks that a word starts with an uppercase letter and is all alphanumeric. The final expression uses then_some on a bool, giving Some of the pair only when there are no more parts, the middle part is the word traits and both names look Pascal-cased.

contributed_entities_of finds the entities a behavior brings when one of its traits is composed. It loops over orbitals and traits, skipping those that do not match, and returns the trait's linked entity or, failing that, the orbital's primary entity, plus the orbital's auxiliary entities. The comment ties it to a compiler gap number. The return type is Option of a tuple of Option of String and a Vec of String.

imported_identity_of finds the identity roster a reference-form orbital brings in. It is recursive and takes a mutable HashSet of already-seen names, so a cycle of imports is cut off: seen.insert returns false when the value was already present. It loads the upstream behavior with the loader, finds the named orbital, and returns its identity entity or recurses. If the import renames the entity, the copy has its name replaced by indexing the JSON value mutably.

## Page lookup and small helpers
Lines: 120-185
find_matching_page_path finds the page a navigate target reaches, in a fixed order: an exact match, then a parameterised route one segment longer than a trailing-slash prefix, then a route pattern match through path_matches_pattern, then any page below the prefix. It borrows a BTreeSet of paths and returns Option<String>. Closures with filter split paths into non-empty segments, and zip compares prefix segments pairwise. The order makes the result deterministic.

navigate_target_of reads a navigate effect and returns its target text unless it starts with an at sign, meaning a binding. For a computed target it converts the JSON to an SExpression and takes the static prefix with extract_static_path_prefix.

walk visits a JSON node and all descendants. Its second parameter is &mut dyn FnMut(&Value), a trait object for a closure that may change captured state. It calls visit and recurses with for_each over array items or object values. collect_persist_payload_keys collects the keys of a persist payload, recursing through arrays. plain_string returns a string that does not begin with an at sign.

```mermaid
flowchart LR
A[navigate target of] --> B[find matching page path]
B --> C[exact]
B --> D[parameterised]
B --> E[pattern]
B --> F[prefix]
```

## How the crate uses it
Lines: 185-185
These helpers are used by the sibling files in the expects module. derive_expectations calls orbitals, name_of, parse_imported_trait_ref, contributed_entities_of and imported_identity_of, and the walk file calls find_matching_page_path, navigate_target_of, collect_persist_payload_keys and plain_string. Callers outside the module cannot see them.
