## What this file is for
Lines: 1-65

This file implements orbital-import materialization in the compiler's inline phase. A program can write an orbital as a reference to an orbital of another file, and this module takes the upstream orbital, which has already been fully inlined, and splices its whole closure of traits, entities and pages into the consumer orbital. The header comments say the compiled path must match a JavaScript twin in observable output, so every rename and id rule here is written to agree with that resolver.

The imports show where the file sits. It lives under the inline module, pulls shared walkers from sibling files such as rewrite, identity_normalize, context and the trait module, and takes its schema types from orbital_core_base. Modules and visibility are visible in the imports: the use super paths reach parent items, and the items this file exports to its siblings are marked pub(crate), which means visible inside this crate only.

Two small functions open the code. take_os_grants uses let-else, a pattern that binds a value or leaves the function early, to merge an import's operating-system grants into the hosting orbital. expected_entity_names walks the expects declarations with an iterator chain and a match on the ExpectDeclaration enum, returning borrowed string slices so no names are copied.

```mermaid
flowchart LR
A[Upstream orbital] --> B[resolve_orbital_reference]
C[Import object] --> B
B --> D[Consumer orbital]
B --> E[Diagnostic record]
```

## Diagnostics and the config fold
Lines: 66-197

OrbitalRefDiagnostic is a plain data struct that derives Debug, Clone and Default. It carries what one resolved reference hands to the schema-level passes that run later: the path, the reference text, the events rename map, the local orbital name, the entity renames, and the entity expectations the import inherited. The comments explain that resolve_orbital_reference sees only one orbital, so it records facts here for passes that can see the whole schema. UsesConfigSite is a tiny struct that records a call site once per use.

fold_declared_config_override is the single owner of the declared-config times call-site-override fold. It takes two optional references to IndexMap values and returns an Option. Option::map applies a closure only when the declared map exists, and inside it every declared knob is cloned and its default and reference id are replaced when the override names that knob. An override key naming an undeclared knob simply disappears from the result.

reopen_overridden_forwards handles an upstream that is itself an extension. It uses a mutable slice and iter_mut to visit every trait config, and where a knob that was forwarded from a config token is overridden by this call site, it puts the forward back so a later pass resolves it to the override. forward_consumer_app_knobs is the last hop: a folded knob whose default is exactly a config token takes the consumer's declared default. Its chain of let-else statements shows early continue as a style for flat control flow.

## Names and ids of a materialized import
Lines: 198-329

import_prefix decides the prefix every imported name takes. It returns a borrowed string with an explicit lifetime parameter, so the result can point at the local name without copying. When the local name equals the last segment of the reference, the prefix is empty and the import reproduces the upstream names as declared. Otherwise the local orbital name is the prefix, which keeps two imports of one upstream disjoint.

materialized_primary_entity computes the final name and the derived id of the primary entity before anything else resolves. It returns an Option of a tuple and matches EntityRef::Inline with let-else, giving None when the upstream entity is not inline. The long comment explains why the answer is needed early: a pre-pass in another file must know the pair for orbitals that are not yet resolved.

SiblingImportInfo is a crate-private struct deriving Default. It records, for one import, the local name, a map from upstream trait names to final name and id pairs, the page remaps, and every import of the same upstream. sibling_page_remaps collects the page remaps of other imports of the same alias into a HashMap of sets, and keeps a path only when every import maps it to the same local path, using two calls to next on an iterator to test that a set holds exactly one item. effective_page_remap builds the remap that actually moves a page.

## Obligations carried by an import
Lines: 330-493

rename_imported_obligation rewrites one upstream expects declaration so it is owed under the import's renames. It takes a mutable ExpectDeclaration, the upstream orbital, the import object, the kept trait map and the omitted pages. It defines small closures inside the function, event, fields and retrait, that capture the import object by reference; a closure is an anonymous function that can use variables from its surroundings.

The core is a match on the ExpectDeclaration enum with arms for State, Transition, Event, Page and Entity, plus a wildcard arm. Each arm renames what its variant carries and returns a bool: false means the import omits what the obligation is about, so the caller drops it. The Entity arm renames shape fields, invariants and the four access policies.

entity_expect_orphaned_by_trim answers a narrower question: once omit or only removes every trait linked to an entity, the expectation for that entity is no longer needed. Finally materialized_trait_subs, whose doc comment is spread above it, computes for every kept upstream trait its final prefixed name and derived id. It applies only or omit, using the only_closure helper defined later, and calls derive_materialized_id with an IdKind. The result is a HashMap that the pre-pass and the main function share.

## Opening resolve_orbital_reference
Lines: 494-606

resolve_orbital_reference is the heart of the file. It is marked with an allow attribute for clippy's too_many_arguments lint, and the long parameter list is documented one parameter at a time: the orbital to mutate, the import object, the context, the alias-level configs, the consumer entity ids, the sibling import table, the consumer's own config, a mutable diagnostics vector, an optional orbital index, and a vector of deferred merges. The mutable references show how Rust lets a function return results through borrowed output parameters while the Result return type reports failure.

The body begins by building a diagnostic path, parsing the reference with parse_reference and a let-else on the ParsedReference enum, and loading the upstream orbital from the context. It merges operating-system grants and, when the upstream declares types, qualifies them through a LocalTypes helper. When the context is collecting references, it pushes a ReferencePair record, cloning an Rc handle to the shared orbital list; Rc is a reference-counted pointer for shared ownership in single-threaded code.

## Trimming traits and planning renames
Lines: 607-900

Step one trims the trait set. The code clones every upstream trait that survives only or omit into a kept vector and records removed names in a HashSet. A loop then runs to a fixed point: a kept trait whose every embedder was removed is itself removed, because render children travel with their parents. The same idea removes merged fields that only a removed trait referenced.

The code then applies the traits override surface, sorted by name so the result is deterministic, through apply_overrides_to_trait and apply_post_subst_overrides_to_trait imported from the trait module. Next it decides which auxiliary entities belong to the import, excluding names that another orbital of the alias owns as its primary, and removing auxiliaries that only removed traits read.

Step two builds subs, a single IndexMap from every old name to its new prefixed name covering traits, the primary entity and auxiliary entities, plus entity_renames and in_closure_targets for entities the author retargets. The comment notes that one map serves embed rewriting, entity-root rewriting and listen-source rewriting. An embedders_of map is built from it so config forwards can find every trait that embeds a given child.

```mermaid
flowchart LR
A[Upstream traits] --> B[Trim omit only]
B --> C[Kept traits]
C --> D[Build subs map]
D --> E[Rename passes]
```

## Out-of-orbital entities and the entities map
Lines: 901-1188

This stretch decides how entities that the imported closure uses but does not own are handled. The code builds an upstream universe: entity names declared by other orbitals of the same alias, with their full definitions, their primary-or-auxiliary status, and a pooled list of every field any copy carries. A mutable closure, pool_fields, accumulates those fields.

It then collects a referenced list of every site where the kept closure touches such an entity: relation targets, entity slots in guards and effects, trait linked entities and page primary entities. The long comment records a ruling: an entity that is only ever auxiliary is component state and is cloned per import, while an entity that is the primary of another orbital, or an identity roster, must be mapped by the author, since cloning it would fork identity checks.

The entities override map is then applied. For each entry the code checks whether the key is an expected entity, an in-closure auxiliary or part of the universe, looks the target up in consumer_entity_ids, and inserts it into subs so a rebind is just one more rename. A match with guards on Option values handles three cases. When the rebind is real, a DeferredMerge is pushed that queues the upstream fields onto the target, keeping only merged fields the traits use.

## Cloning aux entities and role vocabularies
Lines: 1189-1270

Auxiliary-only out-of-orbital entities the author did not map are now cloned into the import. Each gets a prefixed name, a fresh derived id with IdKind::Entity, entries in subs, entity_renames and entity_ids, and a field rename pass, so two imports of one upstream get two disjoint copies.

The role section computes role_fields, a map from each upstream identity field to its declared values, using identity_entities_of and vocabulary imported at the top. When the upstream has no roster, the vocabulary comes from an expects identity declaration instead. The author's roles override is read as a map from old role words to lists of new ones.

A second loop over the cloned auxiliaries renames relation targets and role literals. The comment explains why it is a separate pass: renaming in the first loop would see a partial entity_ids map for a target declared later.

## Pages and the per-trait pipeline
Lines: 1271-1460

Step five builds path_map from upstream page paths to local paths, then nav_path_map, which extends it with remaps that sibling imports contribute. An omit entry that starts with a slash names a page to drop, collected into omitted_pages. reopen_overridden_forwards runs, and parent_configs snapshots every kept trait's config before the loop mutates it; the comment explains that this avoids borrowing the kept vector mutably and immutably at once.

Step six is a per-trait loop over iter_mut in a fixed order: embed tokens, entity roots, source-entity copy, role literals, field renames, listen sources, navigate targets, config forwards, then events. The config forward runs against every surviving embedder, then along a multi-hop chain from the first embedder, then a no-embedder fallback, each time merging the delta into the trait's own config. The comment notes this replaced an earlier first-embedder-wins break. After the forwards, field renames and role literals run again over the config, because a forward can introduce a literal that still names pre-rename fields.

```mermaid
sequenceDiagram
Loop->>Embedder: forward from embedder
Embedder->>Loop: resolved knobs
Loop->>Folded: fall back to orbital rung
Folded->>Loop: remaining knobs
```

## Dead knobs and page materialization
Lines: 1461-1641

After the loop, the folded config is filtered: a knob survives only if some kept trait, or a page address, still forwards it, so an omit that strands a knob does not leave a dead one. The filter uses a closure with any over parent_configs and a helper, sexpr_references_config, from the trait module.

Then pages are materialized. For each inline upstream page the code skips omitted routes, clones the definition, remaps the path, records the source page, applies page modifiers through a function in the page module, and prefixes the name. It re-derives the id with IdKind::Page and rewrites the page's trait references with retain_mut, which both filters and edits in place, and finally rewrites the primary entity.

The mounts override then adds consumer sibling traits to a page as plain Reference values. A mount that names a kept imported trait follows the prefix, while a sibling keeps its own name, and a duplicate check avoids mounting something twice. The enum TraitReference has two shapes, Inline and Reference, and the code matches on both.

## Splicing the primary entity
Lines: 1642-1800

Step seven writes the results into the orbital. The upstream primary entity is renamed, given its derived id, and passed through the field rename, relation-target rename and role-literal passes. The extend override appends new fields, skipping names that already exist or that a fields rename introduced, and resolving a relation target in the consumer scope rather than upstream's.

The retype override replaces the type and default of fields the upstream already declares. It uses a HashSet to skip duplicates and takes values from the old slot with Option::take, which moves a value out and leaves None behind, so documentation, mock data and key marks survive. The persistence, collection, shared, identity and browser overrides come next, using the |= operator on booleans, and mock values are applied in sorted key order.

Fields merged from other orbitals that no kept trait references are removed from the primary entity, then the entity and auxiliary list are assigned onto the orbital. The listens override then begins: it checks that a declared source trait is either imported or a body sibling, and builds an error value with candidate names when it is not.

## Finishing the splice and the expectations
Lines: 1801-2060

The listen routing is completed by adding each declared listen to the target trait's listens list. Siblings declared in the reference body are taken out with std::mem::take, which swaps in an empty vector and returns the old one. Their embed tokens and listen sources are rewritten through embed_subs so a sibling that embeds an imported trait lands on its materialized name, while a sibling that names its own sibling keeps its name. Arc::make_mut gives a mutable view of a shared Arc value, cloning it only if other owners exist.

The orbital's traits become the kept ones followed by the siblings, built with an iterator chain, and pages, config and types are assigned. Orbital-level emits, listens and exposes are cleared, since they name upstream vocabulary and nothing reads them.

Expectations travel with the import. Each upstream expects entry goes through rename_imported_obligation, relation targets are renamed, entity names follow the import's mapping, and an identity roster's role values are remapped. merge_expectation, defined in the parent module, folds the result into the orbital. The function ends by setting an id only when the orbital has none, pushing an OrbitalRefDiagnostic and returning Ok.

```mermaid
stateDiagram-v2
[*] --> Trimmed : omit only
Trimmed --> Renamed : subs map
Renamed --> Forwarded : config forward
Forwarded --> Spliced : assign to orbital
Spliced --> [*]
```

## Ids and embedder chains
Lines: 2061-2192

derive_materialized_id gives a cloned node a deterministic id. With an empty prefix it returns the source id unchanged. Otherwise it feeds the source id, or a seed string when there is none, into derive_id from orbital_core_base. The comment explains why the seed starts with the kind prefix: derive_id inherits its parent's kind, so an entity must not be seeded with an orbital id. The seed is declared before the match so it outlives the borrowed string slice that points to it, a lifetime detail Rust enforces.

embedder_chain_via_first_hop walks outward through embedders, taking the first embedder at each hop, and returns references into parent_configs. It carries an explicit lifetime parameter tying the result to that map, and it uses a visited set and a bound so a cyclic graph cannot loop forever.

only_closure grows a set to a fixed point: starting from the named traits it adds everything they embed until nothing new appears. embedded_trait_refs_of scans transition guards and effects, ticks and config defaults for at-trait tokens with collect_sibling_trait_refs, imported at the top.

## Binding inherited entity expectations
Lines: 2193-2291

bind_inherited_entity_expectations is a schema-level pass that runs after every reference is resolved. Its doc comment states the rule: an import's upstream may expect an entity of a sibling, in the upstream's own words. An explicit entities entry binds it. Without one, if exactly one sibling import provides an entity of that upstream name, the expectation follows that provider, and several providers are an ambiguity reported elsewhere.

The function builds an entity id map across all orbitals, then a plan list of tuples, a type alias named Plan. Providers are collected from the diagnostics, sorted and deduplicated, and a match on the provider count, 0, 1 or more, decides. The second loop applies the plan: it renames expectations, traits, the primary entity and auxiliary entities, then recomputes effect rows through a function in effect_row. Splitting plan from apply avoids mutating the schema while reading diagnostics.

## Rename helpers for entities and fields
Lines: 2292-2491

rename_entities_in_trait renames entity names across a trait: the linked entity with its id, every identifier in propositions, guards and effects through rewrite_identifiers, ticks, payload entity refs, entity ref ids and entity-typed config values. td.state_machine.edit takes a closure, a pattern that lets the state machine type guard its own invariants while being changed.

rewrite_entity_fields_in_config rewrites config defaults through two rewriters, one for field paths and one for bare field names. Its long comment explains why it must run twice: a forward can bring in a literal naming pre-rename fields after the trait's own pass ran, and the function is idempotent, so a second run is safe.

rewrite_entity_fields_in_trait applies the fields override to propositions, guards, effects, ticks, listens, config and the entity contract's requires and provides lists. rewrite_entity_fields_in_entity renames field keys, the four access policies and the index definitions, splitting an order string at the colon so a direction suffix survives.

## Role literals and relation targets
Lines: 2492-2700

rewrite_role_literals_in_entity and rewrite_role_literals_in_trait apply the roles override. They share one shape: an early return when the map is empty, then calls to rewrite_role_literals over each policy, guard, effect, listen mapping, config default and the trait's copy of its source entity. The repetition shows how the code keeps one owner, rewrite_role_literals, for the real work.

rename_relation_targets_in_fields renames the entity target of every relation field and resets the id sibling to the renamed target's own id, because a stale upstream id would trip an id-integrity check. It recurses through array items and object properties using std::slice::from_mut to treat one field as a slice of length one. The doc comment names the error codes that motivated it.

entity_names_read_by_trait collects every candidate entity a trait reads: its source entity and relations, its linked entity, and every entity slot in guards, effects, ticks, listens and config. It returns a sorted, deduplicated vector. record_referenced, which follows, is the tiny guard that records a site and name pair once.

## Collecting references and source entities
Lines: 2701-2780

collect_relation_targets_referenced is the read-only twin of the relation rename walker. It visits the same positions, relation targets, array items and object properties, and records those naming a member of the upstream universe. Keeping a read-only twin next to the mutating walker means the two share one idea of where entity names can appear.

rename_entity_refs_in_entity is a thin wrapper over the relation rename so every call site reads the same. rename_source_entity_definition handles a trait's copy of the atom's original entity. The long comment explains the defect it prevents: if the copy kept the upstream name while the linked entity was renamed, a validator would see a false rebind and report an error on traits that were never rebound. The function takes the Arc to the copy with Arc::make_mut and renames only the name and relations, leaving provenance untouched.

## Rewriting listen sources
Lines: 2781-2900

rewrite_listen_sources points a materialized trait's listens at the renamed traits. It builds a closure that calls rewrite_import_source, edits every listen's source, and also moves addresses written inside config values and effects through map_config_event_addresses and map_effect_event_addresses from the rewrite module.

rewrite_import_source is a match on the ListenSource enum. A Trait source is looked up in subs. An Orbital source has two cases: it names the upstream orbital being spliced, in which case it is resolved through this call's own maps and the orbital name becomes the local name, or it names another imported orbital of the same alias, which is resolved through the schema-wide table. An Any source is left alone. The comment explains the order: the self case is checked first so two imports of one upstream cannot clobber each other.

```mermaid
flowchart LR
A[ListenSource] --> B[Trait kind]
A --> C[Orbital kind]
A --> D[Any kind]
B --> E[subs lookup]
C --> F[Own or sibling table]
```

## Renaming events
Lines: 2901-2996

rename_events_in_trait applies the events override, a map from upstream event names to local ones, to every position where an event name can appear. It rewrites event addresses in config, identifiers in guards and effects through rewrite_identifiers, structured event fields through rewrite_trait_event_fields, and config knobs typed event. It returns a Result because rewrite_trait_event_fields can fail, and the question mark operator would pass that failure up.

A scoping detail matters: an event address in config is renamed only when its trait is one of this import's kept traits, tested against the set of final names. For knobs that hold lists of records with an event member, fold_event_typed_members does the rename. The comment says a struct-member form is reused, not copied, from the trait module.

## Navigate target rewriting
Lines: 2997-3121

This group rewrites page paths written inside navigate effects. navigate_path_segments splits a path, and navigate_param_stripped_prefix returns the prefix of a path whose last segment is a parameter. rewrite_concat_prefix uses that to map a prefix built with str/concat from an upstream path to the local one.

rewrite_navigate_targets is a recursive function over SExpression, an enum with Array, Object and String shapes among others. It recognizes a navigate form with two or more items, rewrites a literal target through the path map, or rewrites the literal head of a str/concat target, and recurses into the remaining items so payload and breadcrumb arguments are covered. rewrite_trait_navigate_targets applies it to transitions and ticks only, since navigate is an effect and never a guard.

## Test fixtures and first tests
Lines: 3122-3385

A cfg(test) module begins here, compiled only for tests. It imports from_json_value and json so fixtures can be written as JSON literals and deserialized into schema types. The first test shows that a folded entity knob takes the call site's reference id while an untouched knob keeps its own, with a control case for an unstamped override.

The fixture builders are upstream_orbital, which defines an orbital named UpOrbital with traits A, B and C where A embeds B and listens on it, ctx_with_upstream, consumer_orbital, kept_trait and trait_names. Helper functions like these keep each test short. The first tests check that the unconditional prefix renames every trait, that an import keeping the upstream name reproduces names unprefixed, and that a trait listen source follows the prefix and carries the derived id.

## Dispatch, omit and config tests
Lines: 3386-3600

resolve_with_trait_modes builds an import whose traits override sets a dispatch mode on named traits. The tests that follow show that the override changes only the named traits, and that an override without a mode keeps the atom's declared mode.

Another test shows that omitting a trait a survivor still embeds leaves the embed token unrewritten, so a std lint can flag it later; the test serializes transitions to a string and searches it. A further test shows an unknown config override key is dropped from the folded config while a declared knob keeps its default. The setup of self_read_knob_upstream, whose trait defaults read their own orbital knobs inside an expression, begins here.

## Config rung tests
Lines: 3601-3880

The tests around resolve_self_read_reference check that a trait knob whose default is an expression reading the orbital's own knob does not lose the orbital's config, that a reference override replaces the default inside that expression, and that omit or only keeps the config of the surviving trait.

Two tests pin the schema rung. One shows that when the upstream orbital declares no config, the alias's own app-level config still resolves a forward, giving 42. The other shows that a config keyed under an unrelated alias is never consulted, so the raw token string stays. Together they pin the rule that the consumer's own top-level config is not a rung for an import.

## Id and auxiliary clone tests
Lines: 3881-4160

ids_are_deterministic_across_two_runs resolves the same import twice and compares ids. seed_derived_ids_carry_the_callers_kind checks that a primary entity gets an id starting with ent_ and a trait one starting with trt_ from the same seed shape.

The aux-only fixtures define a main orbital whose trait fetches PanelData and a sibling orbital that declares PanelData only as an auxiliary entity. The test aux_only_out_of_orbital_entity_auto_clones_even_when_persistent asserts a LocalPanelData clone appears, proving that persistence is not the discriminator. The employee fixtures set up the opposite case, where the entity is another orbital's primary.

## Entity reference ids and disjoint imports
Lines: 4161-4500

orbital_import_rewrites_entity_ref_ids_for_cloned_aux_entity stamps a side map on a trait, keyed by the aux entity name with an upstream id, then asserts after materialization that the key is the clone's name and the value is the clone's own id, and that no stale key or id survives. The test comment calls it the defect found on a disjoint-import example.

Next, a primary out-of-orbital entity is not cloned. Another test imports one upstream under two local names and asserts the trait names, trait ids and entity ids differ. Two embedder tests follow: the pulled sibling's forward resolves against its embedder's declared config, and a three-deep chain through a middle trait that declares nothing still reaches the outermost value.

## Cycle guard and Stage B fixtures
Lines: 4501-4755

embedder_chain_via_first_hop_terminates_on_cycle feeds a cyclic embedder map and asserts the chain has length two, showing the visited set works. embedder_config_forward_wins_over_orbital_rung checks the precedence of embedder over orbital rung, the same as at the pull site.

A banner comment opens the Stage B tests. stage_b_main_orbital is a large fixture: an orbital with config knobs, a primary entity with a read policy and a relation to Other, an identity auxiliary, two embedders of one sibling, a fetcher with a dead knob, an app layout trait and a page. stage_b_other_orbital declares the entity Other. Together they exercise roles, entities, mounts and forwards.

## Expectation tests and fixture helpers
Lines: 4756-5057

Three tests check how expectations travel. An entities binding renames relation targets inside inherited expectation shapes, while a relation to an unbound entity stays as declared. A binding renames targets for entities the import only expects. An only import drops an entity expectation when every trait linked to that entity was left out.

The fixture machinery follows. stage_b_ctx builds the context. canonical_json, imported from orbital_core_eval, gives a stable key order. stage_b_fixture_inputs rebuilds the consumer schema before materialization and an upstream map, and assert_or_write_fixture writes or compares a JSON file under tests/fixtures. Setting UPDATE_FIXTURES to 1 rewrites the files, and the comment says the JavaScript twin reads the same file, so the two implementations are held to byte equality.

```mermaid
flowchart LR
A[Rust test] --> B[Fixture file]
C[JS twin test] --> B
B --> D[Same expected output]
```

## Entities remap tests
Lines: 5058-5400

an_entities_retarget_queues_the_upstream_fields_onto_its_target checks that a retarget produces one deferred merge for the target, carrying the field name from the upstream. The control test shows an unmapped entity queues no merge.

entities_remap_rewrites_relation_fetch_token_and_page_primary_and_repoints_entity_id is the full proof: the relation target and its id follow the consumer entity, the fetch token and the bare entity token in a guard both follow, and the page's primary entity follows the prefix. It then writes or checks a parity fixture. The forward_consumer_app_knobs test shows a token that names a consumer knob takes its default while an unknown knob and a literal are left alone.

Helpers ref_with_config and resolve_into prepare two-level tests, where a page shell is extended twice and the outer value must reach the shell's trait through the middle level.

## Two-level extension and consumer knob tests
Lines: 5401-5700

The two-level tests show three properties. An outer extension sets a knob that the shell forwards or reads inside an expression through a middle extension, and the outer value wins over the middle's. A knob no outer extension sets keeps the middle value. When neither sets it, the shell's default stays.

A regression test reproduces a calendar sync knob: the call site overrides a knob with a token naming the consumer's own app knob, and the test asserts both the orbital config and a kept trait's config carry the resolved boolean instead of the raw token. extend_fields_appends_scalar_and_relation_and_writes_fixture appends a number field and a relation field resolved in consumer scope. Role tests follow, where a single target role rewrites the read policy literal.

## Forwarding, omit and sibling mount tests
Lines: 5701-6050

A test shows that a navItems knob holding an upstream page path is data, so the pages remap leaves it verbatim. Another shows every embedder forwards its own knob to the shared sibling, which the old first-embedder break would have dropped. A third shows that omitting the only forwarder of an orbital knob drops the knob while a knob forwarded by a surviving trait remains.

sibling_rides_along_unprefixed_and_mounts_on_the_remapped_page builds a sibling trait in the consumer, passes pages and mounts maps, and asserts the sibling is unprefixed, is mounted on the remapped page and that a bad page key is diagnosed, then writes a fixture. The listens tests begin: ref_with_listens, resolve_with and resolve_with_siblings are helpers, and the first test routes a host sibling into an imported trait.

## Listens, errors and event value tests
Lines: 6051-6300

More tests cover the listens override. A source naming an imported trait follows the prefix. host_embedding builds a sibling that embeds a trait by name, and tests show an embed of an upstream name lands on the materialized trait, while an embed of its own sibling keeps its name.

Error cases check structured_code values: ORB_O_LISTEN_SOURCE_UNKNOWN names candidate traits, and ORB_O_LISTEN_TARGET_UNKNOWN fires for a target outside the imported set. A source of orbital kind is not checked here, since the validator owns it. record_action_style_knob_event_member_is_renamed_via_events checks a list knob whose element has an event member.

imported_event_values builds a trait with a scalar event knob and a list knob and returns both resolved values. The tests that follow show a trait-addressed value follows the prefix, an orbital-addressed value naming the upstream follows the import, an events rename applies after the address, and an address into another orbital is left alone.

## Extend field tests
Lines: 6301-6560

The extend tests check four edges. A new scalar field is appended to the primary entity. An extended field that collides with an upstream field is not added twice. One that collides with a rename target from the fields override is not added twice either. A relation field resolves its target in consumer scope and takes the id from consumer_entity_ids, never from the upstream.

a_field_rename_follows_into_declared_index_paths_and_leaves_other_fields_alone builds an entity with indexes, renames two fields and asserts that field lists and order-by strings follow, including the direction suffix, and that an empty substitution map changes nothing. The typed_upstream fixture, with a types table and a Badge type, opens the type tests.

## Type qualification tests
Lines: 6561-6700

resolve_typed imports an orbital whose upstream declares a local type and sets the behavior name for the alias. The test an_orbital_level_uses_qualifies_the_behaviors_local_types asserts the type is renamed to a qualified Atom::Badge in entities and traits, and the plain name no longer appears. The control test shows the consumer's own same-named type stays unqualified beside the qualified one.

parsing_upstream and resolve_parsing check that a json/parse shape in effects and pattern props is qualified, three occurrences in all, while a shape naming an undeclared type is left alone. These tests tie back to the code at the start of resolve_orbital_reference that calls LocalTypes::declared_by and local.orbital.

## How the crate uses it
Lines: 6701-6785

The last fixtures cover parameterised traits. parameterised_upstream builds a trait with a type parameter and a type argument bound to Badge, and resolve_parameterised calls resolve_orbital_type_param_sentinels from the rewrite module after the import. The two tests show that a parameterised trait keeps its type argument bound to the qualified type with no leftover sentinel, and that a trait without type parameters is unchanged.

Beyond the tests, the code in this file is used by the rest of the inline phase as comments in the file describe. inline_orbital in the parent module calls resolve_orbital_reference for every reference-form orbital and then its own trait inlining. A pre-pass computes the sibling import table and the primary entity ids with materialized_primary_entity and materialized_trait_subs. Later schema passes such as bind_inherited_entity_expectations and reconcile_event_id_renames consume the OrbitalRefDiagnostic values, and sibling files use the pub(crate) helpers fold_declared_config_override, forward_consumer_app_knobs, import_prefix, only_closure, effective_page_remap and take_os_grants. Where the definition of a caller is not in this file, that part is defined elsewhere in the crate.
