## What this file is for
Lines: 1-58
This module resolves the sigil type constructors: the type spellings @payload with a knob, @entity with a knob, bare @entity and @user. The module comment calls them the language's first dependent types, because the argument is a value reference, a config knob whose value names an event or an entity. The type cannot be known until the call site's overrides have been folded in, so this is a whole-schema pass that runs after every orbital has been inlined.

The contract stated at the top is that resolution is total. A sentinel becomes a concrete named type plus properties, or it is reported by another pass. It never degrades to object. An empty shape is a legal answer when the target declares nothing.

The file imports schema types from orbital_core_base, the shared pointer Arc, and HashMap. It defines a private enum Sigil with a lifetime parameter, so its variants EventPayload and NamedEntity can hold a borrowed string slice of the original type text without copying it. BoundEntity and Identity carry no data. parse_sigil takes the field type string and returns an Option of Sigil. It uses strip_prefix and strip_suffix to peel off the wrapper, a small closure named arg to share that work, and filter to reject an empty knob name.

```mermaid
flowchart LR
A[field type text] --> B[parse_sigil]
B --> C[EventPayload]
B --> D[NamedEntity]
B --> E[BoundEntity]
B --> F[Identity]
```

## Payload index and field conversion
Lines: 60-173
build_payload_index walks every orbital and every inline trait, and records the first non-empty payload_schema declared for each emitted event. The let else form skips trait references that are not inline. entry with or_insert_with keeps the first declaration only, which matches the rule the doc comment gives for the cross emitter check. The result is a HashMap from event name to a shared vector of PayloadField.

field_type_of reuses serde deserialization with a lowercased string and falls back to the string type, so the file does not keep a second table of type names. field_of converts a PayloadField into a FieldDefinition. It is recursive: additional_properties, items and nested properties are converted by calling field_of again. A match on a tuple handles the case of a list of a record alias. Struct-style option fields are rebuilt with struct update syntax. keyed turns a vector of definitions into an ordered map by name using filter_map and collect.

```mermaid
flowchart LR
A[PayloadField] --> B[field_of]
B --> C[FieldDefinition]
C --> D[keyed]
D --> E[map by name]
```

## Resolving sigils across the schema
Lines: 175-425
knob_value reads a config knob's default and returns it only when it is a string expression. After inlining, that default already holds the call site override, so it is the resolved value. The question mark operator on Option returns None early at each step. name_knob_records walks a field definition tree recursively and rewrites record and relation entity names through a closure passed as a dyn Fn reference.

resolve_sigil_types is the main entry point. It takes a mutable schema. First it builds the payload index. Then it collects entity field sets from each orbital's entity, auxiliary entities and expects declarations, plus the identity entity. Several passes follow, each looping over inline traits. Arc::make_mut gives mutable access to a shared trait definition and clones it only if it is shared, which is the copy on write idea. The passes fill in payload position @entity for a trait bound to an entity in a sibling orbital, payload position @entity with a knob, and record names in config fields.

The last loop handles config field types. It parses the sigil, captures the payload_for knob before the sigil is consumed by match, and then resolves each variant to a type name and fields. Names are built with pascal, for example a Payload or Row suffix. If resolved, the field type and properties are overwritten; if not, the sentinel stays in place for another pass to report.

```mermaid
sequenceDiagram
participant R as resolve_sigil_types
participant P as payload index
participant E as entity map
participant C as config fields
R->>P: build_payload_index
R->>E: collect entities
R->>C: parse_sigil each field
C->>R: type name and fields
```

## Rendering a definition as a payload
Lines: 427-541
payload_field_of is the reverse of field_of. It turns a FieldDefinition into the PayloadField that a resolved row carries. The comment explains an earlier bug: dropping nested properties made struct typed entity fields arrive on the bus as shapeless objects.

The function computes a type tag. An object with items is a map and is tagged Map with string and the value type. Otherwise the tag comes from serializing the field type through serde. Struct members and union variants become a vector of PayloadField, in union order when values is given, or sorted by key for structs, because HashMap iteration order is random per process. A second match over the field type and the computed properties adjusts the tag for arrays. The function calls itself for members, items and additional properties, again using struct update syntax with the dots operator to override only the name.

## Substitution helpers and tests
Lines: 543-801
substitute_entity_sentinel takes a mutable slice of PayloadField and replaces wrapper fields typed @entity or a list of @entity with object or a list of object, the row fields, and an entity marker. substitute_named_entity_sentinels does the same for the knob form, taking a resolve closure through an impl Fn bound, which means any callable with that signature is accepted without a heap allocation. A knob that names no entity keeps its sentinel. pascal splits on non alphanumeric characters and upper cases the first letter of each piece.

The test module checks the substitutions, the round trip through field_of and payload_field_of for lists of record aliases and strings, member naming by key, and relation rebuilding. Many tests include a control case that shows a non sentinel field is left alone.

How the crate uses it: resolve_sigil_types, build_payload_index, field_of, payload_field_of and name_knob_records are visible to the crate, and other inline and validation code, defined elsewhere, calls them.
