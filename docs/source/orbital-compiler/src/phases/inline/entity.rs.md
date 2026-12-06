## What this file is for
Lines: 1-65
This file belongs to the inline phase of the compiler and deals with entities: turning an entity reference into a real inline entity, and merging fields from an imported entity into the entity of the program that uses it. It imports the reference parser and InlineContext from the sibling context module, InlineError from the parent module, and some field-matching helpers from the validation phase.

apply_overrides_to_entity takes the entity to edit by mutable reference and an EntityRefExtends by shared reference. It replaces the name, persistence and collection when the override gives them. The if let Some pattern with a borrowed Option runs the body only when a value exists. For fields it builds a HashSet of the extra names with filter_map, which drops None values, then copies inherited fields whose names do not collide and appends the extras, so the override wins. Fields with no name pass through unchanged because there is no key to compare. Vec::with_capacity reserves space once, and into converts the Vec to the field list type.

## Merging imported fields
Lines: 67-231
merge_imported_entity_fields adds fields of an imported entity to the caller's entity. The caller wins on a name collision. Its parameters are documented inline: intrinsic_only carries only fields marked intrinsic, required_data lists fields that must never be merged because that would mask a missing field, and referenced_fields lists what the composed trait actually uses. The function builds the set of existing names, then loops over the imported fields and skips those that fail each rule. A copied field gets its self-referencing relations retargeted by rewrite_self_relation_target and its merged_from marker set to the imported entity name, which records provenance.

merge_into_named_entity takes a mutable slice of orbitals, a target name and the imported entity. It chains std::iter::once over the primary entity with the iterator over auxiliary entities, both with iter_mut, and merges into every inline entity with that name, returning whether any landed. Chaining two mutable iterators is allowed here because they borrow different fields of the orbital.

merge_into_expected_entity_shape handles a target named only by an expects declaration. It uses flat_map over the orbitals and matches the ExpectDeclaration::Entity variant, which has a shape, then calls the private merge_intrinsic_into_expected_shape, which pushes intrinsic fields that are missing.

```mermaid
flowchart LR
A[imported entity] --> B[merge_imported_entity_fields]
B --> C[caller entity]
D[merge_into_named_entity] --> B
E[expected shape] --> F[intrinsic fields]
```

## Which fields a trait references
Lines: 233-417
A group of functions answers one question: which fields of an entity does a trait use. collect_trait_referenced_entity_fields unions field usage of the trait with the usage of its sibling child traits, found through sibling_trait_refs_of, defined in the parent module. It recurses, and a visited HashSet passed by mutable reference stops cycles because insert returns false for a repeat. It also adds the fields the entity contract requires.

trait_references_entity_fields is the single shared primitive: the field names from the trait's own referenced_entity_field_names method, plus the fetch and persist references. trait_referenced_fields_of_entity adds a rule on whether the entity is the trait's own binding. If it is not, and the trait only fetches or persists the entity with no named fields, every field name is kept, because a whole row is touched. trait_referenced_fields_of_entity_recursive returns a tuple of a bool and a set, and extends results from children, tracking whether the child is bound to the candidate.

```mermaid
flowchart LR
A[collect_trait_referenced] --> B[trait_references_entity_fields]
B --> C[referenced_entity_field_names]
B --> D[collect_fetch_persist]
A --> E[sibling traits]
```

## Walking fetch, persist and render nodes
Lines: 419-585
collect_fetch_persist_entity_fields is a thin wrapper that calls collect_fetch_persist_entity_fields_matched with a local flag. The matched version walks the guards and effects of each transition, the ticks, and the default values of config fields, passing each expression to collect_fetch_persist_fields, with output through a mutable HashSet and a mutable bool.

collect_fetch_persist_fields is recursive over SExpression. For an object with a type key it asks required_entity_fields_for_node, from validation, for the fields the pattern requires. For arrays it matches the first element against the operator strings fetch, persist batch and persist, using match guards (an if after a pattern) and the matches! macro. A fetch records include field names after parse_fetch_include_literals and resolve_fetch_include_field; persist records the keys of the data object, reading the entity at an index from persist_entity_index. After the match it recurses into every item or object value.

## Retargeting and inlining entity references
Lines: 587-681
rewrite_self_relation_target changes a field whose relation points at the imported entity's own name so that it points at the caller entity, together with the entity id, and recurses into items and properties. The id has to move with the name or a ledger check would fail.

inline_entity is the public entry for the phase. It matches the EntityRef enum: Inline passes through, Reference is parsed and resolved by ctx.get_entity, and Extends resolves the upstream entity, preferring an id lookup through and_then, then applies apply_overrides_to_entity. The result is always inline, so later phases never see Extends. Wrong kinds of reference return InlineError::InvalidReference.

## Tests
Lines: 683-846
A test module builds an EntityDefinition and a TraitDefinition by hand, listing every field, with a render-ui effect around a calendar-grid node. One test shows that the pattern's required fields, title and startTime, count as referenced for the trait's own entity. The control test sets an entity key of Other on the node and shows no fields are added.

## How the rest of the crate uses it
Lines: 846-846
The inline module calls inline_entity and the merge functions while resolving traits and entities, and validation reuses the field-usage helpers. The schema types and validation helpers are defined elsewhere.
