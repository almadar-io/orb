## What this file is for
Lines: 1-48
This file composes a whole app from its per-orbital files. It handles the rules that no single orbital can see. Global page routes and inline trait names must stay unique, exactly one identity entity must survive, organisms act as namespaces whose colliding entities, collections and routes move under a prefix, organism config is unioned, and every navigation list is narrowed to the pages the app owns. The program/compose operation is this work followed by compose_behaviors, which produces pages and layout.

The file works on JSON style Value objects so field order and optional fields stay the program's own, and its header says golden cases recorded from the replaced TypeScript implementation are kept as fixtures.

The imports bring in the Value type, the OsGrants type, ordered and hashed collections from std, and compose_behaviors with its input type from the sibling module. ComposeLookups is a struct with a lifetime parameter and five optional fields, each a borrowed trait object of a closure, written as Option of a reference to dyn Fn. This lets the caller hand in registry questions, such as which organism an orbital came from, without the file owning any registry. When a lookup is absent the matching behavior is skipped. ComposeAppOptions carries the app name, layout, wiring and a timestamp for ledger records. Both derive Default.

```mermaid
flowchart LR
A[ComposeLookups] --> C[compose_app]
B[ComposeAppOptions] --> C
C --> D[compose_behaviors]
```

## JSON helpers and naming rules
Lines: 49-264
The first helpers read Values safely. str_of and arr_of take a borrowed Value and a key and return a borrowed str or slice. The lifetime v ties each result to the input, so no copy is made, and arr_of returns an empty slice when the key is missing. is_schema tells a whole program from a single orbital by the presence of an orbitals array.

as_definitions flattens program files into a list of orbitals by cloning. definition_refs does the same by borrowing. take_definitions moves the orbitals out with take and leaves stubs that hold only the name, which avoids copying big orbitals. The predicates is_entity_reference_any, inline_entity and inline_entities_of separate object-form entities from string references. is_page_reference and is_route_page separate pages that name a route from references and protocol pages.

orbital_route_slug and humanize_key turn names such as ExpenseDashboardOrbital into expense-dashboard and team-members into Team Members, with explicit char loops over a Vec of chars. first_free_name and first_free_route probe numbered suffixes using an open ended range, map and find, ending in expect because the range is endless.

## Structural rewrites
Lines: 265-356
rewrite_inline_trait_name walks a Value tree recursively and matches on the Value enum, with arms for arrays and objects. It renames a trait wherever the keys name, ref or trait hold the old name, and in traits lists. rewrite_own_route changes the path of a page and any navigate effect, but skips the address key so an http address path stays put. Both take mutable references, so the tree is changed in place.

merged_shape converts to JSON and calls a merge function from the core base crate, then converts back. The inner Option and Result are swapped with transpose so one question mark handles the errors. rewrite_trait_refs_in_tree and rewrite_trait_ref_token build a new tree instead, renaming each string that starts with the at-trait prefix and keeping its dot or bracket tail, using strip_prefix, find with a char array, and let else.

## Surface dedupe
Lines: 357-488
dedupe_composed_surface is the backstop for global uniqueness. It takes a mutable slice of orbitals and returns the renames as a Value. It keeps seen sets for routes, page names and trait names. For each orbital it works on a clone named node and writes it back only if mutated is true, which keeps the borrow of the slice simple.

For routes, the first orbital to claim a path keeps it, and a later claimant gets a free route built from its slug, with rewrite_own_route applied. For page names a later duplicate is prefixed with the orbital name. For traits, a duplicate is renamed with the orbital prefix, the trait id is recorded for the ledger, and at-trait tokens are rewritten across the tree. The json macro builds the rename records. The roster order of the orbitals decides who wins.

```mermaid
flowchart LR
A[orbitals] --> B[routes]
A --> C[page names]
A --> D[trait names]
B --> E[renames Value]
C --> E
D --> E
```

## Field comparison walks and identity vocabulary
Lines: 489-900
FieldBinding is a small struct holding borrowed strings. is_field_binding says whether a node refers to a field of the identity, of a named entity, or of the scope entity, in string form or in the object/get form. EQUALITY_OPS is a const array. collect_field_comparison_literals walks the tree and gathers the literals that a field is compared against with equality or array/includes into a BTreeSet, which keeps results sorted.

The next helpers find owner fields. collect_owner_compared_fields finds fields compared to the user id, collect_owner_stamped_fields finds persist writes that stamp the user id into a field, and collect_persisted_fields lists the fields a persist writes for one entity. field_vocabulary reads the closed value list of a field, recursing through array items, and with_unioned_vocabulary adds missing values.

identity_vocabulary_delta reports which literals other orbitals compare the user field against that the identity entity does not list. union_demoted_role_vocabularies widens the winning identity entity, and it returns an Err string when the demoted shapes cannot be reconciled instead of silently dropping literals. The function rewrite_demoted_identity_expects begins at the end of this part.

## Rewriting expects and retargeting relations
Lines: 901-1159
Within rewrite_demoted_identity_expects, every expects entry of kind identity that names a demoted entity becomes an entity requirement carrying the entity's own field shapes, plus any persisted fields, and the viewer identity requirement receives the merged shape. The question mark operator passes errors upward, and position finds where the viewer requirement sits.

retarget_owner_relation_fields rewrites relation fields that point at a demoted entity so they point at the winner, and returns the changed entity with a list of tuples describing each change. The Option return lets the caller know when nothing changed. retarget_demoted_owner_relations first builds a map of candidate fields from policies and from stamped writes, then applies the rewrite to inline and auxiliary entities.

dedupe_composed_identity is the public entry. Roster order picks the winning identity entity, later ones lose their identity flag, and a stray expects of an unknown identity is also handled. It then runs three steps named in comments as FIX-K vocabulary union, FIX-L expects rewrite and FIX-N owner relation retarget, and returns all four result lists in one object. An early exit returns empty lists through a small closure.

```mermaid
sequenceDiagram
participant D as dedupe_composed_identity
participant U as union vocabularies
participant E as rewrite expects
participant R as retarget relations
D->>U: losers and winner
D->>E: loser names
D->>R: loser names
```

## Navigation narrowing and landing pages
Lines: 1160-1485
nav_item_href and is_nav_items_field recognize navigation knobs, which are config fields of type NavItem list with an array default. collect_owned_surface walks a tree to gather the route paths and trait names it owns. narrow_nav_items_to_owned_pages removes nav items whose href is not owned from each trait config and records the drops.

imported_page_paths follows an orbital import to the source orbital through a lookup closure, respects the omit list and the remap of page paths, and recurses with a seen list to stop loops. collect_owned_pages combines both sources. narrow_config_nav_items does the same narrowing on the app level config.

link_landing_pages adds a nav entry for the first page of each organism's landing orbital when nothing links to it yet. It collects linked paths, maps each path to its owner index, chooses a landing orbital per organism using the order lookup, skips the first booted organism and pages with parameters, and inserts the new item in an order that matches the orbital order. humanize_key supplies the label.

## Organism namespacing helpers
Lines: 1486-1733
organism_prefix turns an organism name such as std-something into a CamelCase prefix, and snake_prefix makes the snake case form for collection names. route_shape replaces parameter segments with a colon so routes can be compared by shape, route_root takes the first segment, and under_root tests a prefix match.

page_paths and declared_entities collect a file's routes and entities. move_routes rebuilds a tree with every matching route moved under a base path. It changes navigate effects and href values, and path values inside pages only. rename_collection changes a collection name on entities. ENTITY_VALUED_KEYS is a const array of keys whose string value names an entity.

rename_token renames at-entity tokens. rename_entity_walk is a recursive rebuild of a tree that renames an entity everywhere it can appear: tokens, fetch, spawn and persist operands, entityRefIds keys, type strings including the list form, resource names, expects entries and entity defaults. It returns a new Value instead of mutating, a pure function style that keeps the input intact.

## Atom entity slots
Lines: 1734-1844
is_call_site_declaration spots config entries that have both a type and a default. rename_atom_entity_slots handles a trait that references an atom. When the atom's own linkedEntity is the renamed one and the call site does not override it, the call site gets the new name. Entity typed config knobs and typeArgs for type parameters of kind Entity are also renamed. The atom comes from a lookup, so the Option parameter turns the whole step into a no-op when no atom is found.

rename_entity_in clones the orbital tree, applies this slot renaming to its traits and to the traits inside pages, then runs rename_entity_walk over the result.

## Ledger rename and entity rename blockers
Lines: 1845-2188
ledger_rename updates one ledger entry by id, setting its current name and appending a record with the old name, the new name and the time. It returns the ledger unchanged when the entry is missing or already has that name. declaration_ids uses a nested function visit to find the ids of declarations with a given name and a fields array. rename_entity_in_file applies the rename to every orbital of a program and then updates ledger entries.

entity_rename_blockers lists traits bound to an entity whose atom is not marked entityRebindable, because such a trait cannot follow a rename. namespace_organisms is the largest function here. It returns a Namespaced struct holding the files, the renames, and the unrenamable collisions. It first builds an order of organisms and records which organism owns each entity, collection and route. A first pass finds implicit entities, meaning an atom's own linkedEntity, claimed by two organisms with different keys, and reports them as unrenamable.

A second pass handles each organism in order. A colliding entity name gets the organism prefix, unless blockers exist. Routes whose shape is already owned by another organism are moved under a base path, and colliding collections get a snake case prefix. The first organism to claim a name keeps it, and the later one is moved.

```mermaid
flowchart LR
A[order organisms] --> B[implicit owners]
B --> C[rename entities]
C --> D[move routes]
D --> E[rename collections]
E --> F[Namespaced]
```

## Config helpers and the ledger merge
Lines: 2189-2403
rename_nav_hrefs, rename_listen_sources and rename_route_links are small tree rewriters that follow a route or trait rename into nav config, listens sources and links. merge_ledgers unions the ledgers of schema inputs by id, first one winning, using a BTreeMap so entries come out sorted, and returns Some only if a ledger was seen. The bool then method turns that flag into an Option.

CONFIG_FORWARD_PREFIX is a const string. config_forward_knob checks that a token is a valid at-config name. config_forward_tokens gathers tokens from a default, forwardedFrom and nestedForwardedFrom using a nested function. collect_orbital_forwarded_config_keys finds which orbital knobs trait knobs forward. union_organism_configs merges config blocks, and for nav lists it appends items whose href is not yet listed.

## Composing the surface
Lines: 2404-2649
compose_orbital_surface clones its inputs and calls compose_orbital_surface_owned, which takes ownership. This owned and borrowed pair appears several times in the file, so callers who can give files away avoid a copy. The function returns Result of Value with a String error.

It namespaces organisms when a lookup exists, takes the definitions out of the files, dedupes the surface, and then follows trait renames into listens and route renames into links of the same organism. It updates nav hrefs in program configs, dedupes identity, collects owned pages and narrows nav items, renames ledger entries for renamed traits, and hoists NavItem knobs that are forwarded up from orbital config. It then unions configs, narrows them, and adds landing nav entries. The result object carries the orbitals, config, ledger and a record for each step: surfaceRenames, identity, navItemsNarrowed, configNavItemsNarrowed, landingNavAdded, organismRenames and unrenamableCollisions.

```mermaid
flowchart LR
A[namespace] --> B[dedupe surface]
B --> C[dedupe identity]
C --> D[narrow nav]
D --> E[union config]
E --> F[surface Value]
```

## OS grants
Lines: 2650-2706
union_os_grants converts two osGrants values into the typed OsGrants through JSON, calls its union method for each set, and converts back, leaving out empty families. A set that is not a valid osGrants object yields an Err. with_upstream_os_grants takes the files by value, and for an orbital import it merges the upstream orbital's grants into the importing orbital. A program level osGrants is removed from the file and unioned into each of its orbitals. It uses closures, map and try_for_each, with the question mark inside the closure to carry errors.

## Reach and the app from files
Lines: 2707-2803
declared_reach collects the inbound and egress declarations of the files and of the programs their imports come from, adding each item once. compose_app_from_files and compose_app_from_owned_files are the public pair. The owned form runs with_upstream_os_grants, declared_reach and the surface composition, and then calls compose_behaviors with the surface orbitals, the layout and the wiring from the options. The ledger, config, inbound and egress are put on the schema, and the output holds the schema, layout, wiring and the surface outcome records. The layout and wiring metadata are converted from their serde form into Value.

## compose_programs
Lines: 2804-2950
behavior_name takes the last path segment of a specifier, and import_source reads an orbital import's reference to find the behavior and orbital name through the uses list. APP_HEADER_KEYS is a const array of thirteen header keys that the composer does not own, such as theme, locales and publicDir, which the composed program takes from the first program that declares each.

compose_programs is the program/compose entry. It converts each program, loads the source of every imported behavior once into a HashMap through the load_source callback, and builds the lookups as closures over that map: organism_of, organism_order_of, atom_trait_of, imported_orbital_of and imported_program_of. It runs compose_app_from_owned_files, copies missing header keys onto the schema, merges messages, and applies a theme and overrides when given.

```mermaid
sequenceDiagram
participant P as compose_programs
participant L as load_source
participant A as compose_app_from_owned_files
P->>L: each uses specifier
P->>A: programs and lookups
A->>P: schema
```

## Messages and overrides
Lines: 2951-3115
merged_messages merges the message catalogs per locale into nested BTreeMaps, the first program winning a shared key, and returns an error string for a wrong shape. reads_config_knob, body_reads_config_knob and orbital_knob_is_read decide whether anything still reads a knob, which matters because reads can be folded away when a program resolves.

apply_compose_overrides applies the caller's overrides. The key grants is unioned into the osGrants. Any other key must have the form Trait.knob, and it is looked up among the orbitals and traits. Zero matches or several matches are errors. It also refuses a knob nothing reads, a forwarded knob that must be set through its orbital, and a value whose kind differs from the current default, using a local closure that maps each Value variant to a kind name. A matching Value variant list is exhaustive, so a new variant forces an update here. An orbital knob also updates the trait knobs that forward it.

## Tests
Lines: 3116-3577
The test module defines a jv macro that turns a serde_json literal into a core Value. fixtures reads the golden files from the crate's tests directory using CARGO_MANIFEST_DIR. Recorded is a tuple struct that answers lookups with exactly the answers recorded from the original, and panics on a call the original never made. The run function rebuilds the lookups as closures and dispatches on the recorded function name, and the first test, every_recorded_composition_matches_the_original, compares all golden results and collects failures into one message.

The other tests cover specific behaviors. They check that an http path equal to a route path is not renamed, that a duplicate route is, how route slugs and labels follow the original rules, and how osGrants union handles modes, kv stores and anchored entries. Further tests check that composition keeps per-orbital grants, the app header from the first declaring program and merged messages, and that overrides reach knobs, orbital knobs and grants. They also check that overrides are refused for unknown knobs, kind mismatches, and knobs the program no longer reads.

The rest of the crate reaches this file through the composition module, which re-exports compose_app_from_files, compose_orbital_surface, compose_programs, the dedupe functions, identity_vocabulary_delta, union_os_grants, ComposeAppOptions and ComposeLookups. compose_behaviors calls back into merge_ledgers and as_definitions here.
