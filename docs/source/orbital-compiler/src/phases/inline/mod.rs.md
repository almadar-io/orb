## What this file is for
Lines: 1-101

This is the root module of the inline phase of the Orbital compiler. The phase runs between Enrich and Resolve and turns every external reference in a schema into a full local definition. An orbital that says it uses another behavior under an alias, and then refers to Alias.entity, Alias.traits.Name, Alias.pages.Name, Alias.theme or Alias.services.Name, comes out of this phase with the entity, trait, page, theme and service copied in and adjusted. The module doc comment lists those five reference shapes.

The file declares a long list of private submodules with mod, such as context, entity, orbital, page, rewrite, service and splice, and exposes a few of them with pub(crate). The trait submodule is stored in a file called trait.rs, so it is declared with a path attribute and the raw identifier r#trait, because trait is a Rust keyword. Raw identifiers let a keyword be used as an ordinary name.

After the declarations come use statements that pull helpers from those submodules into this namespace, and pub use lines that re-export a few names to the rest of the crate. A pub(crate) re-export is visible to the whole crate but not to outside crates. Test-only imports are gated with cfg(test) so a normal build does not warn about unused items. The file also defines RENAME_UNSTAMPED, an empty string constant, so rename records carry no wall-clock time and a resolve stays a pure function of its input.

```mermaid
flowchart LR
A[inline mod] --> B[context]
A --> C[entity]
A --> D[trait]
A --> E[orbital]
A --> F[rewrite]
A --> G[7 more submodules]
```

## The InlineError enum
Lines: 102-420

InlineError is a public enum that derives Error from the thiserror crate. Each variant carries an error attribute holding a format string, and thiserror writes the Display implementation from it. The Loader variant uses the from attribute, which also generates a From conversion from LoaderError, so the question mark operator can turn a loader failure into an InlineError without a manual map. LanguageData does the same for a language data error.

Most variants name one way inlining can fail: an unknown alias, a missing trait, page, service or orbital, a duplicate trait name, a lambda trait that keeps its own state machine, an emit collision, conflicting or ambiguous type names, a lazy import used eagerly, a page whose access is weakened, and config knobs wired with the wrong type. Many variants carry a path field, a source-tagged location such as orbitals[name=X].traits[5], so the command line tool can route the error to the right owner.

Two methods sit in an impl block. structured_path matches on self and returns a borrowed string slice from whichever variant has a path, or an empty string from the catch-all arm. structured_code matches again and returns a static string, a stable diagnostic code, for example ORB_T_DUPLICATE_NAME, falling back to INLINE_ERROR. Match on an enum must be exhaustive, and the underscore arm is what makes these two total.

```mermaid
classDiagram
InlineError <|-- Loader
InlineError <|-- DuplicateTraitName
InlineError <|-- LazyEagerRef
InlineError <|-- AmbiguousTypeName
InlineError <|-- LanguageData
InlineError <|-- 20 more variants
```

## Inline codes registry
Lines: 421-473

Some codes raised by structured_code are not owned by the validator's ErrorCode type, so this file owns them. InlineCode is a plain struct with three static string fields: code, category and description. A static string has the lifetime of the whole program, so these values can live in constants.

Twenty constants follow, such as BEHAVIOR_NOT_FOUND, LAZY_NO_PAGES and T_LISTEN_KEY_DROPPED, each built with a struct literal. INLINE_CODES is a public constant slice of references to all of them. A slice is a view of a run of items, so one list can be walked by tools such as orb reference without allocating. A test far below checks that the codes are unique and disjoint from ErrorCode.

## Config, session and reference records
Lines: 474-745

InlineConfig carries the loader configuration, a skip_inline flag for tests, and an optional InlineSession. It derives Debug, Clone and Default, and Default fills every field with its own default.

InlineSession is a tuple struct wrapping Rc of RefCell of InlineSessionState. Rc is a reference counted pointer for single threaded sharing, and RefCell moves the borrow check to run time, so many clones of one session can mutate shared state through borrow_mut. The state holds the file loader, an ImportMemo of already inlined imports, and a ReferenceSink. Debug is written by hand so the state is not printed. Methods collect_references, take_references and take_reference_answer switch recording on and drain it, using std::mem::take to move a vector out and leave an empty one.

The reference types follow. ReferenceKind is an enum serialized in lowercase with serde. ReferenceCallSite is an untagged enum, so it serializes as whichever inner value it holds. ReferenceDeclaration, OrbitalDeclaration, TraitDeclaration, ReferencePair, ReferenceAnswer, ImportedFile, DeclarationAddress and ReferenceEntry describe a reference and the declaration it resolves to, using Rc so many references share one imported orbital list. relative_file_key and FileKeys build stable file keys, with a lifetime parameter on FileKeys because it borrows the root path. InlinedImport stores one inlined import so it is reused, and ImportMemo is a HashMap alias of path to InlinedImport.

```mermaid
flowchart LR
A[InlineConfig] --> B[InlineSession]
B --> C[InlineSessionState]
C --> D[ImportMemo]
C --> E[ReferenceSink]
E --> F[ReferenceEntry]
```

## The inline_schema entry point
Lines: 746-900

inline_schema is the public function the rest of the compiler calls. It takes a mutable schema, the config and an optional source path, creates two empty diagnostic vectors and delegates to inline_schema_with_orbital_diagnostics, which does the real work and also fills those vectors. Taking a mutable reference means the schema is edited in place and the caller keeps ownership.

The larger function begins with early exits. If skip_inline is set it returns Ok. If any orbital is a lazy reference it returns LazyNotSplit, because lazy imports must be split off first. It then calls ensure_stamped to give declarations their ids, and normalize_identity_tokens to rewrite id carrying tokens to current names.

Next it borrows the session. borrow_mut on the RefCell gives a guard, and a destructuring let pulls loader, imports and references out of it as separate mutable references. get_or_insert_with creates the loader lazily. It then builds an ImportChain, resolves trait value references, clones the schema config, and precomputes entity ids and listen targets so references resolve in any order.

```mermaid
flowchart LR
A[inline_schema] --> B[ensure_stamped]
B --> C[normalize tokens]
C --> D[borrow session]
D --> E[precompute ids]
E --> F[per orbital loop]
```

## Per orbital loop and post passes
Lines: 901-1139

The loop calls inline_orbital for each top level orbital. A failure does not abort the loop: the first error is stored in first_error and the loop continues, so siblings still get inlined and validators do not report invented follow up errors. A match arm with a guard turns an UnknownAlias into LazyEagerRef when the alias was imported lazily. After each orbital the code records its entity ids with the entry API, resolves type parameter sentinels, recomputes effect rows, and collects the names of pulled siblings and sorted configuration provenance.

When the loop ends the first error is returned. Then a series of whole schema passes runs in a fixed order: reject_ambiguous_type_names, address_imported_traits, settle_shadowed_auxiliaries, resolving type sentinels, dropping ledger rows for dropped entities, uniquifying pulled siblings, merging source ledgers, re deriving instance ids, reconciling event renames, dropping colliding auxiliaries, binding expectations, binding host entities, resolving sigil types, pruning unused os grants, and writing provenance into the metadata. Each step has a comment giving the reason for its position.

The function ends with debug_assert, which is checked only in debug builds, that no orbital still carries a reference field.

```mermaid
flowchart LR
A[inline each orbital] --> B[reject types]
B --> C[settle auxiliaries]
C --> D[uniquify siblings]
D --> E[merge ledgers]
E --> F[7 more passes]
```

## Ambiguous type names
Lines: 1140-1226

reject_ambiguous_type_names enforces that a named type is one program wide name. It builds scopes by chaining an iterator: the program level types first, then each orbital's types, using Iterator::chain and filter_map, each item a tuple of optional orbital name, owner label, path and the types map. It keeps a HashMap from name to the first owner and shape seen.

For each type name, a closure called declared_by builds an owner label, adding the declaring file when the loader knows one. A match on seen.get compares shapes. A match arm with a guard returns AmbiguousTypeName when the shapes differ, does nothing when they are equal, and inserts when the name is new. The map borrows the name strings from the schema, so the function declares a lifetime relationship only through the compiler's inference.

payload_field_spelling is a recursive helper that renders a PayloadField as text, including allowed values, item types, nested properties, a question mark for nullable and a required marker. differing_members compares two field lists and lists which members differ, or says the order differs, so the error message is specific.

## Dropping colliding auxiliaries
Lines: 1227-1377

drop_unreferenced_colliding_auxiliaries solves a mismatch between granularity. A uses import brings in individual traits, but auxiliary entities travel with their whole orbital, so importing one trait can bring unrelated entities that collide with the consumer's own primary entity. The function drops such an auxiliary only when its name collides with another orbital's primary and nothing in the importing orbital's resolved traits mentions it.

The test of mention is done on a JSON string of the traits, built lazily once with std::cell::OnceCell and get_or_init, then checked by trait_blob_mentions, which looks for the quoted token so Task does not match TaskDraft. The Vec method retain keeps an element when the closure returns true. Dropped ids are remembered in a map to the owner's id.

retarget_dropped_entity_ids then re points entity typed config values from the dropped id to the primary's id, using small closures retarget and retarget_trait and a match over TraitReference and PageRef. drop_spliced_wrapper_ledger_rows removes ledger rows of wrapper traits that splicing removed, unless some live node still uses the id.

```mermaid
flowchart LR
A[collect primary ids] --> B[retain auxiliaries]
B --> C[trait_blob_mentions]
B --> D[dropped ids]
D --> E[retarget ids]
```

## Qualifying pulled sibling traits
Lines: 1378-1626

Trait names must be unique across an app. uniquify_cross_orbital_pulled_siblings handles the case where two orbitals compose the same atom, and each pulls a sibling trait with the same name. It counts in how many orbitals each trait name appears, then renames only the colliding pulled names by prefixing the orbital name, so single use names stay clean.

The ledger is passed as an Option of a mutable reference and re borrowed with as_deref_mut each time, which is how an optional mutable reference is reused. The first copy of a stamped sibling keeps its id and its ledger row is renamed. Every further copy gets a new deterministic id from derive_id and a cloned ledger row, since one row cannot hold two current names.

qualify_lazy_orbital_traits applies the same renaming to a lazily loaded behavior. prefix_orbital_traits does the rename: it edits inline traits through Arc::make_mut, which clones a shared value only if another owner exists, rewrites listens that point at the old name, ledger rows, trait embed tokens, page references and expectations, and returns a map of old to new names. follow_qualified_listens updates listens in other orbitals that name a renamed trait by orbital and trait.

```mermaid
sequenceDiagram
Caller->>uniquify: pulled names
uniquify->>prefix_orbital_traits: colliding names
prefix_orbital_traits-->>uniquify: renames
uniquify->>follow_qualified_listens: qualified renames
```

## Precomputing reference form imports
Lines: 1627-1846

Reference form orbitals, written as an orbital that equals Alias.orbitals.Y with a body, must be resolvable in any order. precompute_reference_form_primary_ids loads each alias shallowly through the loader, which caches by path, finds the named upstream orbital, and computes the primary entity name and derived id that the real resolution will later produce. A let else statement skips anything that cannot be resolved here, since the real pass will report the actual error.

flattened_primary_entity handles an import of an import by recursing, with a MAX_IMPORT_DEPTH of sixteen as a guard against cycles. derive_materialized_id, defined elsewhere, builds the final id.

precompute_reference_form_listen_targets returns a tuple: a HashMap keyed by alias and orbital name to a SiblingImportInfo, and an ImportedTraitNames map. It records each import's local name, its kept traits with their final names and ids, and page remaps. The entry is rebuilt by removing the previous value and unwrap_or_default, then pushing, so several imports of the same upstream accumulate.

## Flattened traits and listen addressing
Lines: 1847-2043

flattened_traits returns the traits an orbital will carry once its own import flattens, with the ids inlining will give them, plus the orbital's effective id. It collects its own traits with filter_map and a match, then recurses into the upstream and keeps each upstream trait unless an only or omit list excludes it, prefixing the name with the import prefix.

inline_entity_ids builds a map of entity name to id across a batch of orbitals using flat_map over primary and auxiliary entities. ImportedTraitNames is a type alias, a new name for a nested HashMap type.

address_imported_traits fixes listens that name an imported trait by its local import name and its upstream name. It builds a set of names already present, then defines a closure called resolve that takes a mutable ListenSource and rewrites the trait name and id when the name is absent and found in the imported map. The closure is reused for listens and for event typed config values. Finally the file defines DeferredMerge, a cloneable struct that holds a rebind merge waiting for a schema wide retry.

## inline_orbital setup
Lines: 2044-2170

inline_orbital is the central function that inlines one orbital. The attribute allow clippy too_many_arguments is there on purpose, since the function threads many shared mutable collections through recursive calls: the loader, the import chain, a recorder for provenance, diagnostics, deferred merges, the import memo and the reference sink. Each parameter has a comment saying why it exists.

The body first captures the source declaration of each inline trait, using expect on a serialization that cannot fail. It then rejects duplicate use aliases with a HashSet insert, whose boolean result says whether the value was new.

If the orbital has no uses, the function takes an early return branch. At the top level it resolves config defaults that forward to the orbital's or app's config, applies inline config defaults, splices lambda trait references, and resolves page addresses, then returns Ok. For an import, substitution is deferred so the consumer's overrides can still replace the config bindings.

## Loading and memoizing imports
Lines: 2171-2433

When the orbital has uses, an InlineContext is created and given the loader's trait origins and the current source path. Each non lazy use is loaded through the loader. The code records reference pairs for diagnostics, remembers call site config overrides, and folds the alias's own app config with the call site override, forwarding consumer knobs.

An import is inlined once per file and per override, keyed by canonical path, with a suffix describing the config override. If the memo has it, the stored result is replayed: provenance, diagnostics and deferred merges are copied back, and the Rc is cloned, which is cheap. Otherwise it clones the loaded orbitals, takes os grants, notes the lengths of the recorders as marks, and runs a closure that recursively calls inline_orbital with is_top_level false on each imported orbital. The closure returns a Result, so the code ends the recording before the question mark.

After that, deferred merges that land inside the alias are applied and the rest are kept for the importer. The result is stored in the memo. Finally add_alias_multi registers the alias in the context.

```mermaid
sequenceDiagram
inline_orbital->>Loader: load file
inline_orbital->>ImportMemo: lookup key
ImportMemo-->>inline_orbital: hit or miss
inline_orbital->>inline_orbital: recurse into import
inline_orbital->>InlineContext: add_alias_multi
```

## Orbital references and entity auto merge
Lines: 2434-2692

An orbital written as a reference to Alias.orbitals.Y is resolved after every alias is loaded. parse_reference gives a ParsedReference, an enum with a variant per reference kind. Option take moves the reference out of the orbital, leaving None, and resolve_orbital_reference materializes the orbital from it.

The next block is the auto merge of imported entity fields. For each trait reference of the shape Alias.traits.Name, the code finds the imported trait's bound entity and decides whether its fields should travel. With an explicit linkedEntity rebind the full field set merges. Without a rebind, only intrinsic machinery fields merge, and only when the entity name matches the caller's. A tuple pattern with match produces both decisions at once.

A local struct PendingMerge holds each merge, and a HashSet keyed by alias, name and rebind target prevents duplicates. Required data fields are excluded so the missing field validator can still fire, and fields renamed away by a call site fields clause are removed from the referenced set. The merges are collected first and applied afterwards, which is how the code satisfies the borrow checker, since reading orbital.traits and mutating orbital.entity cannot overlap.

## Applying merges and auxiliary entities
Lines: 2693-2908

The pending merges are applied in a for loop with a match on the target. With no target, the fields merge into the caller's primary entity. With a target name, merge_into_named_entity tries this orbital alone, and every such merge is also pushed into deferred_merges so the schema wide retry can carry it to other orbitals' copies of the same entity.

The next block registers auxiliary entities for traits imported without a rebind. A trait keeps its own bound entity, and that entity must exist in the consumer so lookups and persistence resolve. The comments record an older bug: the whole source auxiliary list used to travel, which brought phantom copies, so travel is now gated on references.

A local struct TravelCandidate and a map by name collect each candidate with a union of referenced fields across all trait references that travel it. A closure called union_reference, which captures the map by mutable reference, adds an entity and its referenced fields. The loop also pulls type aliases the trait uses. Later, merged fields nobody references are filtered out and the surviving entities are pushed as EntityRef::Inline.

## Expectations and type parameters
Lines: 2909-3128

Two blocks propagate expectations. The first carries an imported trait's expects declarations to the consuming orbital, because uses inlines traits rather than orbitals, so an organism's contract would otherwise be checked only standalone. ObligationRenames, defined later, describes how the reference renames the trait, events and fields, and carry_obligation applies them. merge_expectation unions the results, since the parser forbids duplicates. The second block binds a spec file's strict expectations to the importing orbital.

The long third block resolves struct alias type arguments. The doc comments explain lexical scoping: a double colon argument resolves against the orbital where it was authored, which for an imported trait is the source. The code merges the needed alias shapes into this orbital's types map and carries the source's unconsumed type_args forward, using entry and or_insert_with so arguments the reference supplied itself win.

It returns TypeImportRefused when a behavior's type would be imported, or ConflictingTypeAlias when a local name has a different shape. Returning early from nested loops uses the Err variant through return.

## Trait, page and service inlining
Lines: 3129-3275

With imports resolved, the function inlines the entity with inline_entity, then collects entity ids for rebinding and gathers the os grants of every trait's home orbital, calling reference_orbital to record the dependency.

inline_traits returns a five element tuple: the new traits, a rename map no longer used, pulled auxiliary entities, pulled sibling names and receiver mounts. The destructuring let names the unused element with an underscore prefix. The results replace orbital.traits, the sibling names go into the optional sink, and pulled auxiliary entities that are not yet known are added with a HashSet check.

Pages are inlined next, then page addresses are resolved at top level, and mount_pulled_receivers is called. Services are inlined, lambda scope splicing happens at the top level only, and a theme given as an import reference is replaced by the actual theme. The function ends with Ok of unit.

```mermaid
flowchart LR
A[inline_entity] --> B[inline_traits]
B --> C[inline_pages]
C --> D[inline_services]
D --> E[splice lambdas]
E --> F[resolve theme]
```

## Receiver mounts and entity id maps
Lines: 3276-3351

mount_pulled_receivers makes sure that a pulled event receiver trait is mounted on every inline page that mounts its owner trait. It builds a map from trait name to id with filter_map, then loops over pages. A let else skips pages that are not inline. Two closures built with iter().any check whether the owner and the receiver are already mounted, comparing by name or by id with is_some_and. If the owner is mounted and the receiver is not, a TraitReference::Reference value is pushed, with every optional field set to None except reference and ref_id.

collect_orbital_entity_ids builds an IndexMap from entity name to id for the primary and auxiliary entities, so a rebound linkedEntity name keeps its id sibling pointing at the consumer's node. IndexMap, from the base crate, keeps insertion order, which makes output deterministic.

## Event id reconciliation
Lines: 3352-3587

An events rename changes an event key and keeps its id, so one id can end up naming several things. reconcile_event_id_renames repairs this. EventIdRenameSite is a small struct for a declaration whose key disagrees with its ledger row. declared_event_keys returns pairs of borrowed strings, with a lifetime tied to the trait definition, from emits and state machine events.

The function first collects sites and a map from id to the set of declaring instances. An id declared by only one instance gets its ledger row renamed in place. An id declared by several instances is given a fresh id per instance using derive_id with the orbital and trait name, so the result is deterministic. Three passes then swap the ids within each instance, swap listens in other traits by key, and compute which old ids are still live, before updating the ledger.

swap_instance_event_ids does the swap through a closure called swap over an Option of String, and the edit methods on the state machine, emits and listens containers.

```mermaid
stateDiagram-v2
Declared --> Renamed : key differs
Renamed --> InPlace : one declarer
Renamed --> Derived : many declarers
Derived --> Retired : old id unused
```

## Merging source ledgers and walking ids
Lines: 3588-3830

Inlining copies nodes from imported schemas, along with ids whose ledger rows live in the source schema. merge_source_ledgers copies into the consumer ledger only rows for ids that are referenced but neither declared nor already present, which keeps the merge free of orphan rows. Event rows take as parent the consumer trait that declares the event, instead of the source atom.

collect_declared_ids walks orbitals, entities, traits, emits, data entities and pages, using small nested functions decl_entity and decl_trait, and returns a HashSet. collect_referenced_ids walks the reference positions: linked entity ids, listen ids, relation entity ids, page reference ids and trait reference ids. It defines a closure add, a nested recursive function field_relations, and a closure walk_trait_ref that matches on TraitReference. Exhaustive matching on EntityRef and PageRef variants makes sure every reference position is considered.

```mermaid
flowchart LR
A[collect_declared_ids] --> C[merge_source_ledgers]
B[collect_referenced_ids] --> C
D[source ledger union] --> C
C --> E[consumer ledger]
```

## Obligations that travel with a trait
Lines: 3831-3958

This section starts the code that moves expectations. ObligationRenames is a struct with a lifetime parameter a, holding references to the source orbital, the trait name, the local name, an optional new entity name, the events and fields rename maps, and the set of held entities. Because it only borrows, it is cheap to build per trait reference.

carry_obligation takes an ExpectDeclaration by value and returns an Option of the adjusted declaration. It uses closures for renaming events and rewriting field paths, and a rename_trait closure that returns None for an obligation about another trait of the source orbital, so that obligation only travels with a reference to that trait. A big match on the declaration kind handles State, Transition, Event, Page, Config and Entity. Strict page obligations and config obligations are dropped by returning None, and an entity obligation about the linked entity gets its policies, shape and invariants rewritten and renamed. A match guard decides which Entity arm applies. owned_entity checks whether an orbital declares an entity.

## Merging expectations
Lines: 3959-4211

merge_expectation unions one incoming ExpectDeclaration into a list. It is pub(super), visible to the parent module only. A nested function union_shape adds missing fields and sets required when any contributor requires it, so the strictest need wins.

A large match on the incoming variant covers Identity, Entity, Event, Page, State, Transition and Config. Each arm looks for an existing entry with iter_mut and find using matches!, and if one exists it merges in place, otherwise it pushes. The patterns bind existing fields by reference with names like existing_strict, and merge with operators such as the or assign operator for booleans, and with Option take and or for values. Entity merges fill unstated policies, union invariants without duplicates, and combine access waivers field by field. State and transition merges combine propositions with an and expression, or store a structurally equal one once. Page expectations with a protocol are kept separate unless fully equal.

## Tests: merging and codes
Lines: 4212-4331

From here the file is mostly unit tests inside a module declared with cfg(test) and mod tests, which means it is compiled only for cargo test. The module imports everything from the parent with use super star, so tests can call private functions.

The first tests check merge_expectation. One builds ExpectDeclaration values from JSON with from_json_value and a closure, merges two transitions and asserts that the ensures lists were joined once and that a strict contributor keeps it strict. Another checks that protocol page expectations stay separate when the traits differ, but a route page with one path unions its traits.

fixtures_dir uses the env macro for CARGO_MANIFEST_DIR. The code uniqueness test loops over INLINE_CODES and checks that each code is new, has a description, and does not belong to ErrorCode::ALL. A structured_code test loops over a tuple array of loader errors and their expected codes.

```mermaid
flowchart LR
A[merge tests] --> B[merge_expectation]
C[code tests] --> D[INLINE_CODES]
C --> E[structured_code]
```

## Tests: uniquify and entity rewrites
Lines: 4332-4592

The tests build orbitals from serde_json::json values converted with from_json_value. One test checks that renaming a pulled sibling rewrites the at trait tokens in transition effects and in config defaults, and that no dangling token remains in the serialized schema. A second test uses a ledger and checks that the first copy of a stamped sibling keeps its source id, while the second copy gets its own derived id and ledger row.

Then come tests for rewrite_entity_refs, which rewrites fetch targets and binding roots from one entity name to another. They check that a prefix of a longer name is not rewritten, that plain strings without the sigil are not touched, and that the rewrite reaches nested lists and objects. The tests use a tiny helper s that builds an SExpression string, and SExpression::Array and Object values to walk results with if let patterns and assert_eq.

## Tests: apply_overrides_to_trait
Lines: 4593-4831

These tests exercise apply_overrides_to_trait, which applies call site overrides to a copied trait. make_trait builds a minimal TraitDefinition by naming every field, which shows the full shape of the struct. The tests check that a name override renames the trait, that the same name is a no op, that no name keeps the old one, and that a name and a linkedEntity override both apply, including rewriting a fetch effect.

Two tests check the dual carry id rule. When a rebind target has a node in the consumer, linked_entity_id is replaced by the consumer's id. When it has none, the stale foreign id is cleared rather than left dangling. The function takes many positional arguments, mostly None in these tests, and returns a Result that is unwrapped with expect.

## Tests: ledger merge and name collisions
Lines: 4832-5219

merge_source_ledgers_preserves_cross_file_id builds a consumer schema from JSON containing a trait that points at a foreign entity id, supplies a source ledger union as a HashMap of LedgerEntry, runs the merge and asserts the row now exists.

make_orbital_with_trait builds an Orbital by naming every field, and make_modal_ctx builds an InlineContext with one alias. modal_ref builds a TraitReference::Reference with optional name and linkedEntity. Two tests cover dispatch overrides: a call site client word makes a resolved trait dispatch client only, and a server word overrides an atom that declares client. They call inline_traits and read the result tuple through a closure.

The collision tests check that two references with no name override produce DuplicateTraitName, that distinct name overrides succeed, that one override plus one plain name succeeds, and that an inline trait and a reference with the same name collide. The tests use match on the Result to inspect error variants.

## Tests: services and entity helpers
Lines: 5220-5575

The services tests use ServiceRef::Object, a service reference with override fields. make_rest_service and make_orbital_with_service build fixtures, and make_llm_service_ctx registers an alias. Tests check that an object with no overrides resolves to the upstream definition, that a baseUrl and description override replace upstream values while the name does not change, that an unknown alias yields UnknownAlias, and that a reference without the services segment yields InvalidReference. Pattern matching with matches! checks the error variant.

The entity helpers come next. make_modal_entity_def builds a five field ModalRecord with runtime persistence, using a closure make_field to cut repetition. make_orbital_with_entity and make_modal_entity_ctx wrap it, and make_extra_field builds a field for the extends tests. These helpers show how EntityRef::Extends carries a base reference, an optional rename and extra fields.

## Tests: entity extends and reference parsing
Lines: 5576-5943

The extends tests run inline_entity on EntityRef::Extends values. With no extras the result matches the base. With a name the entity is renamed. With extra fields they are appended after the inherited ones, and an extra field with an inherited name replaces it and lands at the extras position, which is the rule that the user wins on conflict. An unknown alias gives UnknownAlias.

A rewrite_entity_refs no op test follows, then tests of parse_reference for the five reference shapes, and one invalid case set that checks that bare alias names and incomplete paths are rejected.

test_inline_player_schema is an integration style test. It parses player.orb from a fixtures directory with parse_file, builds an InlineConfig with a LoaderConfig and a struct update with Default, runs inline_schema, and checks that the entity, trait and page were inlined and the page path overridden.

## Tests: identifier and event rewriting
Lines: 5944-6415

These tests cover rewrite_identifiers, which takes an entity substitution map and an event substitution map. They check that several entities rewrite in one walk, that emit arrays are rewritten including the three element shape that carries a payload, that the walk continues into the payload, that a button's action property is rewritten as an event valued prop, and that a plain content string is not.

A local wrapper rewrite_trait_event_fields resolves event scope renames and applies them, returning the list of EventIdRename values. Tests build a trait with events and transitions and check that keys and transition events are renamed. stamped_event_trait builds one from JSON with ids. Further tests prove that references are matched by id and not by name, that listens and emits follow an id, and that an unstamped declaration gives a typed error with code ORB_ID_UNKNOWN_REF rather than a name match.

stamped_emit_only_trait uses ensure_stamped and Arc::unwrap_or_clone to extract a definition, and the last tests show that an event the trait only emits can be renamed and that renaming a declared event leaves it alone.

## Tests: overrides with events, fetch and persist
Lines: 6416-6823

The first test runs apply_overrides_to_trait with an events argument and checks that the structured transition event and the emit expression were both renamed. The rest are named for GAP-COMP-11, where a linkedEntity rebinding must rewrite fetch and persist shapes.

rewrite_identifiers is tested on a fetch with the entity at slot one, a fetch with a trailing criteria object, a persist create with the entity at slot two, and persist update and delete. persist_row builds a persist expression, and rewrite_persist_data_keys is tested to rename data keys only when the persist targets the bound entity. A persist batch has an array of rows in slot two, and the test checks it is left untouched. A nested fetch inside render ui is rewritten by the recursion, and an unrelated entity stays.

The last test builds a full trait with fetch and persist effects, applies a linkedEntity override and checks both effects were rewritten, which ties the pieces together.

## Tests: multi orbital lookups and ids
Lines: 6824-7231

Imported behaviors often contain several orbitals. The comment block explains an earlier bug in which only the first orbital was searched. Tests build a two orbital behavior with make_multi_orbital_behavior and register it with add_alias_multi, then check that get_trait finds a trait in orbital zero and in orbital one, and that a missing trait gives TraitNotFound carrying the behavior's from path as label.

Next are the id keyed lookups. get_trait_by_ref_id must find the right trait when two orbitals declare traits with the same name but different ids, and get_entity_for_trait_orbital should prefer the id over the name, falling back to the first match when no id is given. The struct update syntax with dot dot make_trait copies the other fields.

A page lookup test builds two orbitals with struct literals and checks get_page finds a page in orbital one. The last helpers, make_field and field_names, support the merge tests that follow.

## Tests: merge_imported_entity_fields
Lines: 7232-7865

Most of these tests call merge_imported_entity_fields with a caller entity, an imported entity, a flag for intrinsic only, a required data set and a referenced field set. They show the rules: caller fields win on a name collision, new fields are appended, a complete overlap changes nothing, and two imports contribute different fields in order.

One test checks merge_into_expected_entity_shape: an expectation for an entity named Post takes the intrinsic fields of a composed atom, but not its data fields. Another confirms that a self relation on an imported entity is retargeted to the caller by name and by id, preventing an ID_NAME_MISMATCH. The last test shows that fields added by a merge carry merged_from with the imported entity name, while fields the host declared carry none.

The fixtures repeat a full EntityDefinition struct literal with every field written out, which is verbose but makes the struct layout explicit.

## Tests: entity lookup and rename merges
Lines: 7866-8250

get_entity_for_trait_orbital_finds_correct_orbital builds two orbitals with distinct entities and traits, registers them under one alias, and checks that asking for a trait returns its own orbital's entity, with None for an unknown trait.

Then a group of tests drives the real loader. write_pickup_atom writes a small orb file into a temporary directory, created with tempfile::tempdir, which is deleted when it goes out of scope. pickup_consumer_schema builds the consumer with an optional field rename. pickup_schema_with_uses and inline_pickup are helpers that configure LoaderConfig with a base path. write_shared_entity_organism and shared_entity_consumer produce an organism whose orbitals share an entity. aux_fields and linked_entities read results. The first tests show that a retargeted shared entity gets the fields the importing trait writes, and that without a retarget the import keeps its own copy.

## Tests: nested imports, forwarded knobs and siblings
Lines: 8251-8600

diagnose runs inline_schema_with_orbital_diagnostics and returns the orbital reference diagnostics. import_of builds a reference form orbital as JSON. write_nested_import_solution and nested_consumer test that an imported program's own entity retarget resolves against its own sibling imports. write_same_file_shared_entity tests that a sibling entity in the same file is shared through the import instead of copied.

A two level forward test writes exp.orb with an app knob and a trait that forwards its headline to it, and sol.orb that composes it. headline_default reads the resolved default. The first test shows that the forward resolves in its home, giving the declared default. The control test shows that a knob re exposed by the middle program can still be overridden by the importer.

Two further tests check that a pulled sibling comes from the orbital declaring its parent, and that composing the first orbital's trait still pulls its own sibling.

## Tests: aliases and pending merges
Lines: 8601-9014

duplicate_use_alias_is_rejected loops over two sets of uses and checks the error code ORB_O_DUPLICATE_USE_ALIAS and the path of the second declaration. A matching test shows that one file under two aliases is accepted. The pattern e at DuplicateUseAlias binds the whole value and checks its shape at once.

The pending merge tests follow. With a fields rename of pickups to stars, the old name must not merge back; without a rename, pickups merges and carries merged_from PickupData. Next are the tests about rebind landing sites. write_toolkit_atom writes an atom with a primary entity, an auxiliary entity and two traits. Helpers toolkit_trait_ref, toolkit_uses_decl and make_entity build the consumer.

The tests show that a rebind lands on an auxiliary registered by a later no rebind import, that it lands on a sibling orbital's primary entity through the schema wide retry, and that a target absent from the schema merges nowhere. In the last case inline still succeeds, and a validator reports the error.

## Tests: unresolved targets and the refs atom
Lines: 9015-9400

The unresolved target test checks that nothing merges onto any entity and that no entity named NoSuchEntity is invented. The comments explain that the field usage filter also keeps an unreferenced auxiliary behind.

Then the file introduces a section on reference gated auxiliary travel, following an owner ruling in September. write_refs_atom writes a big JSON atom with one orbital, a primary entity MainWidget and many auxiliary entities, each built for one case: one that a trait persists into, one bound by a hoisted child, an untouched one, one bound by a rebindable trait, entities with merged fields, a union entity read by two traits, and an embed source. It also declares traits for each case.

refs_trait_ref and refs_uses_decl construct the consumer's references, and aux_names lists auxiliary entity names from an orbital. The raw string literal syntax with r followed by hash marks and quotes lets the JSON contain double quotes without escapes.

## Tests: which auxiliaries travel
Lines: 9401-9875

The first tests check that an auxiliary travels when it is a persist target or a hoisted child's binding, and does not travel when nothing references it, and that a pre rebind binding does not travel once the trait is rebound elsewhere. inline_refs_consumer is a helper that writes the atom, builds a consumer and returns the inlined orbital.

G-ORB-536 tests check that a child retargeted with its parent's rebind does not carry the pre rebind entity, with a control that an unrebound parent travels the entity with the field it reads. G-ORB-531 tests use write_board_atom, an atom whose primary entity is persistent with a store, a policy, an index and a derived field. They show that a trait import carries the source primary entity it names with its whole definition, that an unreferenced primary stays behind, that the host's own same named entity is neither duplicated nor overwritten, and that a second import of the same trait does not duplicate the entity. Helpers board_trait_ref, inline_board_consumer and aux_named support them.

## Tests: field unions and the shared primitive
Lines: 9876-10093

These tests follow the owner ruling that a traveled auxiliary keeps its declared fields plus the merged fields that importing trait references actually use. refs_consumer_schema and inline_refs_schema build and run a consumer. A single import reading fieldA keeps fieldA and the declared id and drops fieldB and fieldC. Two imports reading fieldA and fieldB keep the union. A rebound away trait drops its unreferenced merged field, while a field named by a persist from another trait is kept.

shared_primitive_own_vs_cross_entity checks trait_referenced_fields_of_entity, which is the one definition of field usage used by both the merged field validator and this travel filter. For an own entity it finds the entity bindings, and for a cross entity it finds the persist target's fields instead. The comment says the two call sites are in validation and in this file. The test module closes at the end of this range.

## Settling shadowed auxiliaries
Lines: 10094-10266

After the tests module, the file continues with more production code. settle_shadowed_auxiliaries drops auxiliary copies that are only narrower views of an entity some orbital owns as primary, runs the deferred merges onto the owners, then drops again. A copy that only lacked a field a deferred merge brings becomes a narrower view once the merge lands, while a copy with an unmatched shape remains a conflict.

move_copy_merges_to_owners moves merged fields from a copy onto the owning orbital's entity, so the order in which orbitals inline does not decide where a field lives. It collects the moves first and applies them later, again to satisfy the borrow checker.

drop_shadowed_auxiliaries is pub(crate). It builds a map of owned entities, defines a closure narrower_view that compares collection and every field's name and type, and uses retain to drop qualifying copies, recording id to id in a HashMap. repoint_entity_ids then uses nested functions fix, fix_field and fix_trait to rewrite every id reference from the dropped copy to the owner.

```mermaid
flowchart LR
A[settle_shadowed_auxiliaries] --> B[move_copy_merges_to_owners]
A --> C[drop_shadowed_auxiliaries]
A --> D[merge_into_named_entity]
C --> E[repoint_entity_ids]
```

## Tests: shadowed auxiliaries
Lines: 10267-10448

A second test module, shadowed_auxiliary_tests, has its own cfg(test) attribute. Its fixtures orbitals and with_ids build orbitals from JSON, with an owner entity and a narrower auxiliary copy.

Tests show that a copy of an entity another orbital owns is dropped, that its id references land on the owner, and that unrelated entities and unknown ids keep theirs. Controls cover a copy with a shape the owner lacks, which stays a conflict, and owners and unowned auxiliaries, which are untouched.

Other tests call settle_shadowed_auxiliaries with a DeferredMerge built by merge_of: a copy that only lacked a field the deferred merge brings is dropped after the merge, a merge that landed on a shadowing copy moves to the owner and keeps its merged_from value, and an authored field on a copy does not move.

## Tests: ambiguous types and event renames
Lines: 10449-10668

ambiguous_type_name_tests builds programs where several orbitals declare a type named Badge, using helper functions program and badge, and loader, which creates an ExternalOrbitalLoader with Default. Tests check that different shapes are refused with ORB_T_AMBIGUOUS_TYPE_NAME naming both orbitals, that the message names both files, which the test records with record_type_origin, and names the differing member with both types, that a member present on one side is named as only in the first or the second, that identical redeclarations and distinct names pass, and that a program level type conflicts with an orbital type.

event_rename_reid_tests covers reconcile_event_id_renames. Helpers trait_json, orbital_json and schema build JSON fixtures with a ledger. One atom composed twice under different renames gets an id per instance, the re derivation is deterministic, a single renamed composition renames its ledger row in place, an unrenamed composition keeps the atom id, and a listen on the old id in another trait follows the renamed event by key.

## Tests: ledger rows and qualified types, and how the crate uses the file
Lines: 10669-10855

merged_ledger_row_tests check merge_source_ledgers for events: a copied event row takes the consumer trait that declares it as parent, a row nobody declares keeps its source parent, and a declared event nothing references copies no source row.

qualified_local_type_tests check that two composed behaviors can each declare a type with the same name and different shapes. The consume helper writes atoms to disk, builds a host orbital that uses them, and runs inline_schema. The types end up qualified as AtomA::Badge and AtomB::Badge, payload fields and let binding types read the qualified name, and the composing program's own types stay unqualified.

For the rest of the crate, this file is the public face of the inline phase. Other parts of the compiler call inline_schema, or the diagnostics variant, from the resolve step, build an InlineConfig with an optional InlineSession, and read InlineError through structured_code and structured_path. Validation reaches helpers through the re-exports, and the code list is shown by orb reference through INLINE_CODES. The detailed work lives in the submodules this file declares: context, entity, trait, page, service, orbital, rewrite and the others, which this file orchestrates.
