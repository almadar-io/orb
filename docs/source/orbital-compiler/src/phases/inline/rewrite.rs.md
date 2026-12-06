## What this file is for
Lines: 1-132
This is the rewrite toolbox of the inline phase in orbital-compiler. When one orbital or trait is composed into another, the inliner clones the upstream definition and then has to retarget names inside it: entity names, event names, config knobs, field names, role literals and type parameters. Every one of those retargetings is a walk over an SExpression tree, and this file holds the walkers. The module comment names the two big jobs, identifier rewriting and config-binding substitution.

The imports show what it leans on. The evaluator crate supplies parse_iso and IsoShape, the embedded module supplies get_pattern for the pattern registry, and several validation modules supply shared position rules such as persist_entity_index, user_field_of, EQUALITY_OPS and all_sources. Reusing the validator's own rules keeps the rewriter and the checker agreeing on what a shape means.

The first function is fold_event_typed_members, which is a thin wrapper that hands a lookup closure to map_event_typed_members. That function is the real worker. It takes a mutable SExpression, an optional field schema, and a trait object closure of type dyn FnMut that maps a string to an optional replacement. The closure is the language idea to notice: passing behaviour as a mutable trait object lets one walker serve both the event-rename pass and the address-rename pass. The walker matches on the SExpression enum. Arrays recurse per element, and objects are checked member by member against the declared properties. A union schema is handled specially, because its properties are variants, so each variant's members are visited once using a HashSet of seen names.

The rule is type directed and never name directed. A member is touched only when its declared type is event or EventAddress, which is what the small helpers is_event_typed and is_event_type_name test. Binding strings that start with an at sign and the empty string are skipped.

```mermaid
flowchart LR
A[fold_event_typed_members] --> B[map_event_typed_members]
B --> C[is_event_typed]
B -->|recurse| B
B --> D[Closure f]
```

## Event address mapping
Lines: 133-304
This section deals with listens addresses such as Trait.EVENT or Orbital.Trait.EVENT. map_effect_event_addresses walks a trait's emit effects and rewrites an address only where the emitted event's declared payload schema has an event-typed position. It first builds a HashMap from event name to payload schema using filter_map and collect, then defines a local closure on_value that splits the string with split_event_address, skips the Any source, calls the caller's mapper and joins the result back.

map_emitted_addresses finds emit arrays by their head string and descends into the payload, and map_payload_addresses recurses through objects and arrays using the PayloadField list as a guide. The type alias AddressMap names a boxed-style trait object signature, a dyn FnMut with a lifetime parameter, so call sites can write a short name. A type alias gives a name to a type and creates no new one.

map_config_event_addresses and map_config_fields_event_addresses repeat the same on_value closure, one for a trait's config and one for a bare knob map, and both end in map_fields_event_values. That function loops over config fields, rewrites scalar event defaults, and for knobs with items or properties clones the schema before borrowing the default mutably. The clone avoids holding two borrows of the same field at once, which the borrow checker would reject.

```mermaid
sequenceDiagram
participant T as TraitDefinition
participant M as map_config_event_addresses
participant F as Caller closure
T->>M: config knobs
M->>F: split address
F-->>M: new event and source
M-->>T: joined address
```

## Identifier substitution and entity slots
Lines: 305-535
rewrite_identifiers is the entry point used all over the inline phase. Its long doc comment lists the patterns it recognizes: the at-entity binding root, emit event names, fetch entity names and persist entity names. It first runs a cheap probe closure, names_a_sub, through any_string, so a tree that names no substitution is returned untouched. That early exit matters because the program tree is shared, and the later tests check that nothing is copied when nothing changes.

visit_entity_slots is the one position rule for where an entity name may appear. It takes a mutable closure and calls it on each name slot: the root of an at-binding, position one of fetch, and position two of persist create, upsert, update and delete. For persist batch it calls visit_batch_op_entities, a function with four small nested helper functions named head, wrapped, tuple and list. Those helpers walk through lists, array map lambdas, concat, prepend, append and flatten, and through let, if and do wrappers, to find op tuples. Nested fn items are a Rust way to keep helpers private to one function.

collect_entity_slots is the read-only twin. Instead of writing a second copy of the position match it clones the node, runs the mutating visitor on the clone with a recording closure, and then recurses. The comment says why: one position rule, no drift between two copies.

```mermaid
flowchart LR
A[rewrite_identifiers] --> B[visit_entity_slots]
C[collect_entity_slots] --> B
B --> D[visit_batch_op_entities]
```

## Role literal remapping
Lines: 536-900
When an imported orbital remaps roles, comparisons such as at-user.role equals approver must follow the remap. rewrite_role_literals walks an expression and tries two shapes. try_rewrite_role_equality handles an equality node with one operand a direct user role field and the other a literal found in the roles map. With one target the literal is swapped in place. With several targets the whole node becomes array/includes, wrapped in not for a negated operator. The function returns an Option of a new node, so None means untouched.

try_rewrite_role_includes handles an array/includes node whose haystack is all string literals, expanding each through expand_role_members, which dedupes while keeping first-seen order. A list marker head is kept. Dynamic haystacks such as a nested object get call are left alone. Both mirror a validator function, and the comments say the two must stay shape-identical.

direct_role_user_field uses an explicit lifetime parameter so the returned str borrows from the role_fields map. RoleListSite is a struct deriving PartialEq that records where a role list lives inside a config knob. role_source_field, resolve_role_collection and collect_role_list_sites find those sites by following config reads and lambda parameters through an ItemScope map, so lists held in knob defaults are found too.

```mermaid
flowchart LR
A[rewrite_role_literals] --> B[try_rewrite_role_equality]
A --> C[try_rewrite_role_includes]
C --> D[expand_role_members]
B --> E[direct_role_user_field]
```

## Role lists held in config
Lines: 901-1028
This part finishes the config role list handling. expand_role_list_in_place expands the members of a list and keeps the list marker. visit_role_lists_at walks a knob value along a recorded path of object keys and applies a closure to each list found.

role_list_sites is the single detector shared by the import remap and the validator. It scans transitions, ticks, listens and the defaults of other knobs, since a role check can hide in another knob's default such as a detail action. It then dedupes using PartialEq. rewrite_role_literals_in_config_lists applies the remap for each site, skipping knobs listed in schema_only_keys, which belong to the consumer's own vocabulary. An empty roles map returns at once.

```mermaid
flowchart LR
A[role_list_sites] --> B[Sites]
B --> C[rewrite_role_literals_in_config_lists]
C --> D[visit_role_lists_at]
D --> E[expand_role_list_in_place]
```

## The identifier walk and event props
Lines: 1029-1222
rewrite_identifiers_inner does the real recursive rewrite. It first calls visit_entity_slots with a closure that substitutes through the entity map. It then matches on every SExpression variant. Scalars do nothing. For arrays it renames the event in an emit form when the event is in the map, then recurses into every item, including any payload tail.

For objects it applies type-directed event renaming. A constant ENTITY_VALUED_PROPS lists props that hold entity names. The code reads the pattern type, looks up the pattern in the static tables PATTERN_EVENT_PROPS and PATTERN_EVENT_LIST_PROPS and in the registry through get_pattern, and renames any prop whose registry kind is event, event-ref, event-listen or callback. It also renames the emit option map slots using the language registry, and event-list props through value_leaves_mut so both branches of a conditional list are renamed. When the pattern is unknown it does not guess. Option combinators such as and_then and is_some_and carry most of the logic.

## Field renames at the call site
Lines: 1223-1423
A fields remap renames entity fields. ROW_ALIAS_SIGILS lists the roots whose dotted suffix names a field. rewrite_entity_field_paths first checks cheaply whether anything matches, then calls an inner walker. The inner function rewrites sigil strings, preserving nested paths and index suffixes by splitting at the first dot or bracket, rewrites object get calls, and rewrites struct descriptor members named key, name or field. Slice patterns such as the three string match on items.as_mut_slice show Rust's destructuring of slices.

rewrite_persist_data_keys renames the data literal keys of a persist that writes the bound entity, using shift_remove and insert on the ordered map. rewrite_bare_field_name_config_default handles knob defaults that are themselves field names, a bare string or a list of strings, and deliberately touches only config defaults, never guards or effects, to avoid false matches.

## Rebinding by identity
Lines: 1424-1531
Entities carry stable ids, and these functions use the ids to recover names that went stale after a rename. stale_entity_rebind_subs reads the trait's entity_ref_ids side map and returns extra token-to-new-entity substitutions for every token tied to the bound entity id. consumer_known_entity_rebind_subs handles secondary entities by building an id to name HashMap from the consumer's roster and mapping stale tokens to the consumer's name. Both return an IndexMap, which keeps order and makes output deterministic.

rewrite_entity_refs is an older positional wrapper kept under an allow dead_code attribute that silences the unused warning. The page module in this crate imports stale_entity_rebind_subs from here.

```mermaid
flowchart LR
A[entity_ref_ids] --> B[stale_entity_rebind_subs]
A --> C[consumer_known_entity_rebind_subs]
B --> D[Substitution map]
C --> D
D --> E[rewrite_identifiers]
```

## Marking literal lists
Lines: 1532-1681
A string-headed array can look like an operator call, so a literal list in an array-typed slot is wrapped with a list head. mark_literal_list_in_place does the wrap only when the declared type is bracketed, the array is non-empty, it is not already marked, and no binding appears in the tree, which sexpr_tree_contains_binding checks with the canonical is_binding method. mark_config_literal_lists extends this through the whole declared shape using items and properties. element_admits_string excludes numeric and struct element types, where a string head is a call. The helpers mark_field_literal_lists, mark_object_members and literal_list_elements_mut recurse.

strip_literal_list_marker is re-exported with pub(crate) use from the evaluator's lower module, a re-export that gives readers of inert data the inverse operation.

## Defaults and unset knobs
Lines: 1682-1846
SECRET_KNOB_TYPE is a constant naming the secret knob type, whose reads stay as config reads. bind_unset_optional_knobs binds optional knobs with no default to null so that a null comparison folds. without_callsite_captures filters a config object with an impl Fn closure parameter, which is generic static dispatch, and excludes callsite payload captures.

apply_inline_config_defaults is the standalone path. It collects declared defaults into an effective config, marks literal lists, binds unset optionals, coerces trait-knob conditions, computes declared list types, records provenance, rewrites bindings and resolves config reference event names. coerce_trait_knob_conditions rewrites the condition slot of if and when forms that read a trait-typed knob into a plain boolean, using a nested fn walk, before the general substitution bakes in the raw token.

```mermaid
stateDiagram-v2
[*] --> Collected : declared defaults
Collected --> Marked : literal lists
Marked --> Coerced : trait knob conditions
Coerced --> Substituted : config bindings
Substituted --> [*]
```

## Declared types for knobs
Lines: 1847-1994
Some knobs need their declared type preserved when read by an operator, because a literal inferred from its items could be narrower than the declaration. literal_reads_narrower decides this by matching on the OirType enum, peeling optionals and checking maps, field references and structs with optional fields. declared_list_types builds a side map from knob to the declared type as JSON text. It treats date and datetime knobs, list and record literals, and context bindings such as at-pages differently, and asks the resolve phase for the carried type.

declared_local and declared_read build the let form that binds the literal to a local with its declared type as the third item. rewrite_trait_config_bindings applies rewrite_config_bindings to every expression of a trait through rewrite_trait_expressions, first wrapping os target reads.

## OS targets and trait expressions
Lines: 1995-2105
wrapped_os_targets finds calls to os operations, uses the kernel's requirement_target_positions to learn which argument positions are targets, and replaces a plain literal knob read there with the declared read, so the grant check can tell a composer-set target from one the atom wrote itself. It returns Option of a new tree and uses get_or_insert_with so the clone happens only on first change, a copy-on-write habit. target_knob_read and target_knob_type supply the declared type, reading a named alias by name.

rewrite_trait_expressions is the shared traversal. It takes impl FnMut so any rewrite can visit propositions, guards, effects, tick guards and effects, and listens guards and keys. It uses the edit method on shared containers, which clones only when the data is shared. The qualify module in this crate calls it too.

## Config binding substitution
Lines: 2106-2316
rewrite_config_bindings replaces at-config reads with the knob's value, returning early when no key could match. rewrite_config_bindings_inner carries two extra pieces of state: a consumed flag saying whether a typed operator reads the value, and an in_progress Vec of knobs being substituted. The Vec stops cycles, so a knob that reads itself is substituted once.

For string leaves it splits the knob name from a trailing path and resolves object paths through resolve_object_path. For arrays it works out the head operator, whether it is a let, whether it is a value operator, and where lambdas sit. Operands that an operator draws its result from stay plain literals, while operands read by an operator are replaced by declared reads through take_declared. A let binding of a declared knob gains the declared type as a third item. Helpers declared_knob, items_after_are_lambdas and is_empty_list_knob support the decisions, and empty list knobs are left as reads because an empty list has no element type.

```mermaid
flowchart LR
A[rewrite_config_bindings] --> B[rewrite_config_bindings_inner]
B --> C[take_declared]
B --> D[resolve_object_path]
B --> E[in_progress guard]
```

## Config provenance
Lines: 2317-2452
This section is a read-only companion for editor tooling. record_config_provenance runs before substitution erases the at-config strings. It walks the render-ui effects of transitions and ticks. record_render_ui_effect recognizes the effect form, record_pattern_node walks a pattern object and descends into children with a path such as root.children.0, and scan_config_in_value records a ConfigProvenanceRecord for each at-config string, keeping the trait name, pattern path, prop and knob. Nothing is modified, which keeps the proven substitution logic untouched. resolve_object_path walks a dotted path through nested objects using the question mark operator on Option.

## Payload entity references
Lines: 2453-2719
rewrite_entity_in_type_string substitutes whole identifiers inside type strings by scanning characters into a buffer, so a sibling type with a longer name is not mangled. rewrite_payload_entity_refs is the single owner of both payload markers: the field type string and the entity marker. A nested fn named rewrite_fields recurses through properties and also renames projection type names. It edits emits, event declarations and finally recorded shapes inside let bindings using rewrite_recorded_shapes with an OirType rewrite closure and a RefCell to note which names were referenced.

rewrite_entity_ref_ids rewrites the id side map: keys follow renames and values refresh from the consumer's entity id map, dropping an entry when a renamed key has no known id. rewrite_entity_typed_config_values rewrites defaults of knobs whose declared type is entity and refreshes the ref_id.

```mermaid
flowchart LR
A[rewrite_payload_entity_refs] --> B[rewrite_entity_in_type_string]
A --> C[rewrite_recorded_shapes]
D[rewrite_entity_ref_ids] --> E[Id side map]
F[rewrite_entity_typed_config_values] --> E
```

## Resolving type parameter sentinels
Lines: 2720-2956
Lowering writes a sentinel string such as dollar-E for an unbound type parameter, which keeps registry atoms generic. resolve_type_param_sentinels replaces those sentinels once the trait's final linked entity is known. It takes the transient type_args, reads each declared parameter, and resolves a call-site argument, then the parameter's own default, then for Entity kinds the linked entity. The result is a HashMap from parameter name to ParamSub.

From those substitutions it builds bindings as FieldDefinitions and declared_bindings as OirType values, then rewrites recorded shapes in expressions, binds record knobs that name a type variable, resolves config sentinels, substitutes type variables in knob items, and finally resolves emit and event payloads. The function returns whether anything changed. It composes many closures that all mutate one changed flag, which works because they run one after another.

```mermaid
flowchart LR
A[type_args] --> B[resolve_type_param_sentinels]
C[Param defaults] --> B
D[Linked entity] --> B
B --> E[Subs map]
E --> F[Payloads and config]
```

## Recorded shapes and payload entities
Lines: 2957-3108
rewrite_recorded_shapes visits let bindings that carry a declared shape string as the third item, parses it into a DeclaredShape, lets a closure edit it and writes it back. It uses try_rewrite with an Infallible error type, so the failure branch is an empty match, and it keeps quote forms untouched.

resolve_payload_spread implements the payload spread marker: the fields of the record a parameter is bound to come first, followed by the payload's own, unless a name clashes. resolve_payload_entity_schema re-derives an entity-shaped payload from the entity as it stands now. It keeps required flags from the old payload, because a row payload only requires what the contract already required, and omits intrinsic fields.

## Substitution kinds and helpers
Lines: 3109-3300
ParamSub is an enum with three variants: Scalar for a primitive, Entity holding an EntityDefinition, and Struct holding payload fields plus the alias name. Each variant carries different data, which is the Rust enum advantage over a flag plus optional fields. resolve_config_sentinel retypes a config knob whose type is dollar-V or a bracketed form, copying nullability, properties and items from the bound shape with compose_nullability.

param_sub_field converts a ParamSub into a FieldDefinition, listing every field of the struct explicitly with None values. PRIMITIVE_TYPE_ARG_NAMES is a static slice of accepted primitive names, a deliberate parallel of a list in orbital-lolo because the compiler does not depend on that crate. resolve_type_arg_value maps a name to a scalar, an entity or a struct alias.

```mermaid
classDiagram
ParamSub <|-- Scalar
ParamSub <|-- Entity
ParamSub <|-- Struct
```

## Sentinel fields in payloads
Lines: 3301-3491
resolve_sentinel_fields is the recursive worker for payload schemas. For each field it tries the entity payload marker, the at-entity self reference, and the bare or array sentinel forms. Scalar substitution writes the primitive type, an entity substitution flattens to object with the entity's fields and stamps the entity marker, and a struct substitution builds a bound field and projects it from the alias. A declared parameter with no binding is left for the later sweep that reports an unresolved type parameter, and only an undeclared sentinel falls back to the linked entity.

entity_fields_to_payload_fields delegates to the one converter in the sigil_types module. The comment records the history: a second hand-written copy dropped properties and caused a generic type gate error, which is why one converter is kept.

## Orbital and schema sweeps, event renames
Lines: 3492-3613
resolve_orbital_type_param_sentinels builds an entity map from the orbital's primary and auxiliary entities, clones the types table first so there is no borrow conflict, and resolves every inline trait using Arc::make_mut. resolve_schema_type_param_sentinels is the schema-wide follow-up for traits bound to an entity another orbital owns, using iter::once and chain to treat primary and auxiliary entities as one sequence.

EventIdRename and EventScopeRenames carry an events rename resolved to stable event ids. resolve_event_scope_renames takes an impl IntoIterator of trait references with an explicit lifetime and looks up each event declaration and emit entry. A declaration with no id returns the typed UnknownEventRef error from the sibling InlineError type, so the code never falls back to matching names.

## Applying event renames
Lines: 3614-3727
EventScopeRenames has private methods add and to_for. add records each id once and the set of old names. rewrite_trait_event_fields applies the rename by id to event declarations, transitions, emits and listens. It first checks that no transition, emit or trigger lacks an id while naming a renamed event, returning an error before touching anything, so the trait stays unchanged on failure. A sourced listen is renamed only when its source trait is in scope, which it checks by matching ListenSource variants.

trait_ref_name returns a trait's name for inline or reference kinds. Everything above is called from the orbital and trait inline modules of the same phase.

```mermaid
sequenceDiagram
participant S as resolve_event_scope_renames
participant R as EventScopeRenames
participant T as rewrite_trait_event_fields
S->>R: add id and names
T->>R: to_for id
R-->>T: new name
```

## Tests for config reads and literal lists
Lines: 3728-3982
From here to the end the file is test code behind cfg(test), grouped in small modules. config_self_read_tests checks that a knob reading its own name is substituted once and that a two-knob cycle stops, with a control showing a knob reading another knob resolves through it.

literal_list_tests covers marking. One test proves strip_literal_list_marker is the inverse of the wrap. Others check that a pure literal list is wrapped, that a renamed entity ref with no known id drops its predecessor id, that string-headed arrays nested in struct members are marked, and that struct or numeric element slots keep a call value unwrapped. The tests build fixtures with from_json_value and serde_json json macros, a convenient way to write IR data inline.

## Tests for declared knob types
Lines: 3983-4300
These tests pin the behavior of declared reads. A fixture trait with a mixed list knob is run through apply_inline_config_defaults, and the tests assert that an operator reading the knob gets a let binding carrying the declared type, that a let binding of the knob gains a third item, and that a knob under an operator which passes operands on stays plain. Record list tests check lambda reads, concat into a written field, and values handed to props, each with a paired control. A helper counts declared lets by walking the JSON. Pairs of an optional and a required variant show that the declared type is kept only when the literal may omit a field.

## Tests for bindings, optionals and maps
Lines: 4301-4481
One test uses a real navigation layout default of at-pages to show a list knob is read as its declared type when a lambda reads it, with a scalar role knob as a control. Others check that an unset optional knob folds as null like an explicit null, that a required knob stays unbound, and that a Map knob with a literal default keeps its declared Map type. The last helper, recursive_union_knob_len, builds a full schema, runs the inline step and the declared shape recording, and evaluates an array length with the kernel evaluator, proving the recursive union list is checked element by element.

## Tests for conditional event lists
Lines: 4482-4587
conditional_event_list_tests builds a data-list node whose itemActions is an if expression with two branches, each a list of descriptor objects. The first test renames events and asserts both branches were rewritten, since the runtime picks a branch at render time. The second is the control that a literal list is renamed as before. The helper functions build SObject maps by hand, which shows the object type behind SExpression::Object.

## Tests for role equality and includes
Lines: 4588-4792
role_literal_tests starts with fixtures for role fields and single or multiple target role maps. The tests cover a single target swap in place, a multi-target equality becoming array/includes, the sigil on either side, negation wrapping in not, includes haystack expansion with dedupe, an unmapped literal left for the validator to catch, non role fields left alone, recursion into and expressions, a dynamic haystack left untouched, and the list marker preserved.

## Tests for config role lists
Lines: 4793-5050
The second half of the role tests uses gated_trait, a fixture trait whose guard tests an allowed roles knob against a viewer role knob bound to at-user.role and whose render filters nav items by role. Tests assert that list targets expand in place, that role knobs read inside another knob's default are remapped, that the list marker survives, that nested child roles are remapped through array filter lambdas, and that lists not compared to a role source are untouched. Further controls cover non-role user fields, schema_only_keys skipping and an empty roles map.

## Tests for entity slots
Lines: 5051-5214
entity_slot_tests checks collect_entity_slots on binding roots, fetch and persist positions, ignoring non candidates, and the fact that a persist batch row array is not an entity slot although recursion still reaches nested tokens. Other tests check that batch op tuples, combined lists, lambda bodies wrapped in let or if, and list-headed tuples are renamed, with a control that unrelated strings keep their spelling. A final test shows the renamer and the collector agree on positions.

## Tests for payload entity markers
Lines: 5215-5520
payload_entity_marker_tests carries a doc comment explaining that rewrite_payload_entity_refs is the one owner for both markers and is called from three rename sites. Tests show scalar and array entity markers following a rebind, projected_from following it with a control for an untouched entity, nested properties, a splice prefix rename, and an entities block retarget, plus an unrelated entity left alone.

The next group tests resolve_type_param_sentinels on the at-entity sentinel in scalar and array form and on the legacy alias sentinel, all of which must stamp the entity marker, and one test checks that the stamped marker follows a later rebind.

## Tests for generic parameters
Lines: 5521-5705
generic_trait builds a trait with a Type parameter that has a default. The tests assert that a defaulted parameter resolves a listened list element the same way as the emitted fields, that a call-site binding wins over the default, that an unbound parameter keeps the same type variable on both sides, that an entity-bound parameter drops the stale list element, and that an Entity-kind parameter with a declared default resolves to the default rather than the linked entity. shape_of converts a payload field to an OirType for comparison.

## Tests for emit payloads and config shapes
Lines: 5706-5982
trait_with_emit and entity_with_fields build fixtures. One test checks that a re-derived row payload keeps the atom's required flags and drops intrinsic fields. Two tests check that a trait parameter binds type variables inside config shapes and config knobs, including the Entity kind defaulting to the bound row and an unbound control. The remaining tests prove that a payload entity marker recomputes its schema from the entity's current fields, follows a rename before recomputing, and is left alone when it names an unknown entity.

```mermaid
stateDiagram-v2
[*] --> StaleSchema : atom compiled
StaleSchema --> Renamed : rewrite_payload_entity_refs
Renamed --> Recomputed : resolve_type_param_sentinels
Recomputed --> [*]
```

## Tests for native record generics
Lines: 5983-6115
native_record_generic_metadata_tests checks that nullable shapes, list depth, required flags and bound contracts survive substitution. The alias helper builds a nullable object payload with rows and additional properties. Tests cover param_sub_field retaining the nullable shape, conversion between payload and field carriers keeping list depth, resolve_config_sentinel keeping the occurrence's required and nullable flags, and resolve_sentinel_fields projecting a struct binding from its alias. The tests use super::super to reach the sigil_types sibling module, a path expression for modules.

## Tests for cancelled events and union folds
Lines: 6116-6295
cancelled_event_rename_tests proves the emit option map slot named cancelled is renamed with the rest. event_typed_union_fold_tests checks that an event address inside a union element is folded exactly once, counting calls with a mutable counter captured by the closure, and that a plain struct event member is still folded.

unchanged_rewrite_tests begins with the sharing guarantees. Identifiers that name no substitution leave the tree shared, which same_node verifies, and controls show real substitutions rewrite correctly. A prefix-only name such as an entity whose name merely starts with the old name is left alone. Field paths and config bindings follow the same pattern of one unchanged test and one control.

## Tests for sharing and os targets
Lines: 6296-6473
The last tests use shared_trait and shares_all, which compare Shared pointers with ptr_eq to prove that rewrites matching nothing do not copy the state machine, emits or listens, and that a matching rewrite copies only the part it changes and leaves the source intact. Two tests cover os target reads: a scalar knob in a target position becomes a declared read with a string or number kind, while a literal host, a built call and other positions stay plain, and union or named alias knobs are read as their declared type. An edge test confirms an empty map and a trait with no emits or listens share without panicking.

The wider crate uses this file from its sibling modules: trait, orbital, page and qualify call the walkers and substitution helpers, and the validator shares the role list and position rules.
