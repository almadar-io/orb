## What this file is for
Lines: 1-131
entity.rs holds the data side of the schema: entity definitions, their fields, field types and relations. It is a submodule of the schema types module, and its glob import of super brings in the serde traits and shared types declared in the parent file.

FRAMEWORK_STAMPED_FIELDS is a const slice of static strings naming id, createdAt and updatedAt. The comment says it is the single owner of this list, replacing several copies in other crates and in the older TypeScript runtime.

EntityDefinition is the main struct. It derives Debug, Clone, Serialize and Deserialize, and uses deny_unknown_fields, so a misspelled key is a read error and not silently ignored. Its fields cover the name, an optional node id, the collection, a Persistence value, an optional store driver, the field list held in a Shared Vec, seed instances, and boolean flags shared, identity and browser. The flags use skip_serializing_if with std::ops::Not::not, a function path that skips a bool when it is false. Locale instances live in a BTreeMap from locale to rows. Four optional SExpression fields hold the read, create, update and delete policies, which are per-row predicates. access_waivers records a declared omission, invariants hold proved predicates, and indexes hold declared access paths.

```mermaid
classDiagram
EntityDefinition --> FieldDefinition : fields
EntityDefinition --> Persistence : persistence
EntityDefinition --> EntityIndex : indexes
EntityDefinition --> AccessWaivers : access_waivers
EntityDefinition --> SemanticAssetRef : asset_ref
```

## Indexes, asset metadata and entity methods
Lines: 132-264
EntityIndex lists equality fields, an optional order string, and an optional IndexNearest that makes it a vector path with a field and dimension. rename_all camelCase maps order_by to orderBy.

SemanticAssetRef and the enums VisualStyle, AssetDimension and AssetAspect mirror the TypeScript asset metadata. Their variants use serde rename so names like 1-bit, 2d and 16:9 appear on the wire while the Rust names stay valid identifiers.

The impl of EntityDefinition has three methods. required_create_field_names is a chain of iterator filters over fields, then filter_map and cloned, that picks columns a create must supply: required, not intrinsic, no default, not merged in from an imported atom, and not framework stamped. The comment says the kernel and the validator both read it. instances_for_locale returns a borrowed slice, using and_then with the question mark inside a closure, then or to fall back to the default instances, then an empty slice. is_client_resident combines the browser flag with a matches! on Persistence.

AccessWaivers records the author's stated reason for each omitted policy, including server-only variants. Persistence is an enum with a default variant, Persistent, and the other is Runtime. FieldUpdate is an enum with a Policy holding an expression and a Server holding a reason.

## FieldDefinition
Lines: 265-420
FieldDefinition describes one field, and also nested items and properties, so it is recursive. Recursion goes through Shared handles and Box, because a struct cannot contain itself directly. The field_type is renamed to type on the wire. Optional members cover required, primaryKey, unique, enum values, a relation held in a Box, array items, object properties in an IndexMap, a record string, nullable, and additionalProperties.

The default field uses deserialize_with pointing at the function from the parent file, so a null default stays distinct from an absent one. Other members are intrinsic, derived expressions evaluated on write, a field-level update rule, documentation text (description, synonyms, mock), merged_from recorded by the inline phase, and projected_from that records where a projected type came from. The comments say which are authoring metadata ignored by the runtime.

## Union selection and tuple slots
Lines: 421-582
More methods on FieldDefinition: payload_sibling reads a record string like at payload dot sibling by stripping a prefix and suffix. by_name_reference detects a union carrying just one name and no properties, which stands for a recursive back-reference. tuple_slots delegates to tuple_slots_of, which parses keys as indexes and sorts them.

select_union_variant is the longest function. It takes the value's keys and a closure read_tag, declared with impl Fn, which reports a TagReading of Equal, Differs or LateBound. It returns UnionVariantChoice, whose lifetime parameter ties a matched variant to the definition. The function collects variants with tags and untagged variants, returns the first whose tags all agree, returns Deferred when a tag is late-bound, then narrows untagged candidates to those declaring every key, prefers the complete ones, and ends in a match over a slice pattern: one match, none (falling back to a single open map), or several (Ambiguous with sorted names). The principle in its comments is that it never guesses.

```mermaid
stateDiagram-v2
[*] --> CheckTags
CheckTags --> Matched : all tags agree
CheckTags --> Deferred : a tag late bound
CheckTags --> UntaggedFit : no tag match
UntaggedFit --> Matched : exactly one
UntaggedFit --> Ambiguous : several
UntaggedFit --> NoMatch : none
```

## The FieldType enum
Lines: 583-738
FieldProjection records an authored type, or a field of it. Its field uses a custom deserializer that rejects an empty name.

FieldType is the enum of field types, lowercased on the wire. It has plain variants such as String, Number, Int, Boolean and dates, semantic string domains such as Email and Url, Money, File, Bytes, Array, Object, Enum, Relation, and language-level variants such as Trait, Orbital, Behavior, Slot, Pattern, Node, Event, EventAddress, CallKey, MessageKey, Tuple, Field, SExpr and Union. Doc comments explain why each exists. The last two variants use serde untagged: Sized wraps a NumWidth from elsewhere, and TypeVar wraps a TypeVarName. An untagged variant is tried by shape instead of by tag.

TypeVarName is a tuple struct with hand written Serialize and Deserialize impls. It writes a dollar prefix and refuses a raw string without one, which is how a type variable is spelled on the wire.

## Primitive names, substitution and relations
Lines: 739-938
FieldType::type_var builds a variable. from_primitive_name is one match from a lolo primitive name to a FieldType, wrapped in Some, ending in a fallback that asks NumWidth::from_name. Several names collapse onto one type, written with the or pattern. FIELD_TYPE_NAMES lists the names an entity field may declare, read by both the compiler and a std lint.

compose_nullability combines two optional booleans. substitute_type_vars replaces each type variable by its binding while keeping the occurrence's own name, required flag and description, using Option::take to move values out of self, and recursing into items, additional properties and properties through as_deref_mut and values_mut.

OnDelete, RelationDefinition and Cardinality describe relations. is_to_many uses matches! with an or pattern inside Some. Cardinality uses kebab-case with explicit renames for the compound names.

Other schema modules use these types: the orbital, trait and page modules reference entities and fields, and the kernel and validator call required_create_field_names, select_union_variant and substitute_type_vars.
