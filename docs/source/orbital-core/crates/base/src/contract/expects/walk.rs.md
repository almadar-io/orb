## What this file is for
Lines: 1-16
This file is a child module of the expects module. Its header says it walks a program's effects to collect the expectations they imply. It uses use super::star to reach the parent's items.

Walk is a struct with a lifetime parameter 'a. It holds the orbital name, the orbital's own entity definitions, a set of its own entity names, borrowed maps from entity and page to the owning orbital, the set of page paths, and three result collections: user fields, entity references and page references. The borrowed maps are shared with the caller, so the walk needs no copies. All fields and methods are pub(super), visible only inside the expects module. The result collections use BTreeSet and BTreeMap, which keep keys sorted.

```mermaid
classDiagram
Walk --> DerivedExpectations : feeds
Walk : user fields
Walk : entity refs
Walk : page refs
```

## Recording references
Lines: 17-41
The impl block is written as impl Walk<'_>, an anonymous lifetime, since no method needs to name it. add_entity_ref records that the orbital uses an entity. It returns early when the entity is the orbital's own. A match on the owner lookup has a guard arm: only when the entity is owned by a different orbital does it continue, and the catch-all returns. Then entry with or_default creates a set of field names for that entity, and the field is added if given.

add_page_ref resolves a navigate target to a page path with find_matching_page_path, using let else to stop when nothing matches. If the matched page belongs to this orbital, it is not an external need, so it returns. Otherwise the path is recorded.

## Visiting nodes
Lines: 42-151
visit looks at one JSON node. A string that starts with an at sign is parsed as a binding with OirBinding::parse. The code uses then on a bool and flatten, which means no parse is attempted for ordinary strings. A match on the binding root has three cases. A user root adds the first path segment to the user fields. An entity root with a path of two or more segments is a relation read, so it finds the orbital's own relation field with that name and records a reference to the target entity and the field read. A local root names another entity directly. A pattern guard, if binding.path.len() >= 2, separates the entity cases.

A navigate node adds a page reference. For an array whose first item is persist, the entity target is the third item, and the payload keys of the fourth are recorded as fields. For fetch, the target is the second item and the include list of the options adds fields. These positions are defined by the effect forms and are not checked here.

walk calls the free function walk from the imports file with a closure that calls self.visit. The closure borrows self mutably, which works because walk itself takes the node by reference and not self. walk_config handles trait config: an entry that looks like a declaration with a type and a default is walked through its default, otherwise the entry itself.

```mermaid
flowchart LR
A[visit] --> B[binding]
A --> C[navigate]
A --> D[persist]
A --> E[fetch]
B --> F[add entity ref]
C --> G[add page ref]
```

## Adding expectations
Lines: 152-212
expectation_key_matches decides whether two expectation values are about the same thing. Pages match on path. Identities match when names are equal or either has no name. Entity and identity kinds can match each other when both have the same name. A small closure, named, tells whether a kind is entity or identity.

add_expectation puts a derived expectation into a list. It first looks for one of the same kind that matches the key, then for any that matches, using position and or_else. If none exists, the new value is pushed. If one exists and both are named kinds, their shapes are merged with merge_expectation_shape, an error being returned with the question mark operator. A derived identity upgrades the kind, an unnamed existing identity takes the derived name, and a non-empty merged shape is stored. The existing value is cloned before changing so the borrow of the list ends.

The rest of the crate uses this file through derive_expectations in the sibling derive file, which creates a Walk, calls walk and walk_config, and calls add_expectation. Code outside the module cannot reach these items.
