## What this file is for
Lines: 1-48
events.rs holds the event contracts of the schema: what a trait emits, what it listens for, and the payload fields that ride on an event. It is a submodule of the schema types module and imports the parent's names with a glob.

The file starts with two string constants. PAYLOAD_PREFIX is the ordinary at payload binding. CALLSITE_PAYLOAD_PREFIX is a distinct form, at callsitePayload, that the lolo lowerer writes when a config value of an inline trait reference binds a payload field at a call site. The doc comment explains why it is separate: the capture belongs to the composing transition's scope, so the child's own scope must never evaluate it.

callsite_payload_path strips the prefix from a string and returns the remaining path as a borrowed str, using strip_prefix and filter on an Option. capture_callsite_payload takes a mutable SExpression and rewrites each at payload string to the call-site form. It matches the five variants exhaustively, uses for_each over iter_mut for the containers, and replaces the shared string with a formatted one converted through into.

## Retagging and collecting call-site captures
Lines: 49-125
payload_field_head is a pub(super) helper that returns the first path segment by splitting on a dot or an open bracket, using a char array as the pattern. The result is the field name an event's payloadSchema declares.

retag_callsite_payload fixes an over-approximation of the blanket capture. It takes the expression plus a HashSet of local field names, and for each payload string it checks whether the field head is among the fields that the child's own transition declares. If so the binding stays an ordinary payload binding; if not it becomes a capture. The function accepts either incoming form, so running it again changes nothing. The recursion uses closures passed to for_each that capture local_fields by reference.

collect_callsite_payload_paths gathers every captured path into a Vec passed as a mutable reference. contains_callsite_payload builds on it and answers true if any exist. The inline phase uses this to keep a knob unsubstituted so each engine resolves the capture at the call site.

```mermaid
flowchart LR
A[capture_callsite_payload] --> B[callsitePayload form]
C[retag_callsite_payload] --> B
C --> D[payload form]
E[collect paths] --> B
```

## Config references in event names
Lines: 126-214
config_ref_event_knob accepts an event name of the form at config dot knob and returns the knob name, or None for a plain literal or a nested path. It uses the question mark on Option.

definer_knobs_for_trait scans a TraitDefinition, a type defined elsewhere, and returns a HashSet of knob names that define events: named in emits, in state machine event keys, or in transition events. The comment says it is the one owner of this rule, shared by the compiler's event context and its ref-id stamping because orbital-core is their common ancestor.

ConfigRefEventError is a small Copy enum with three variants: UnknownKnob, NotString and NoDefault. resolve_config_ref_event_name returns Result of String and that error. It checks that the named knob is declared, has type string or event, has a default, and that the effective config holds a string literal for it. ok_or converts an Option to a Result, and the question mark propagates the error.

## EmitDefinition and ListenDefinition
Lines: 215-405
EmitDefinition describes one event a trait emits. Beyond event, description, synonyms, tier, scope and a payload schema held in a Shared Vec of PayloadField, it carries provenance fields set by passes: definer_knob (the config knob whose value produced the name, making an unwired emit an offer rather than an obligation), scope_overridden, payload_entity (the entity that the whole payload mirrors), and payload_spread. The long doc comments say which phase sets and clears each.

ListenDefinition describes a listener: the event, an optional triggers name, scope, description, synonyms, tier, an optional payload mapping object, an optional guard expression, a per-row key expression, and a source.

ListenSource is an enum tagged by kind with three variants: Any, Trait and Orbital. serde tag makes it an internally tagged enum, where the variant name becomes a kind field in the JSON object. Both structs carry id sibling fields marked as optional until a later migration.

```mermaid
classDiagram
EmitDefinition --> EventScope : scope
EmitDefinition --> PayloadField : payload_schema
ListenDefinition --> ListenSource : source
ListenDefinition --> EventScope : scope
ListenSource <|-- Any
ListenSource <|-- Trait
ListenSource <|-- Orbital
```

## Event addresses and scope
Lines: 406-461
split_event_address parses the address forms EVENT, Trait.EVENT, star.EVENT and Orbital.Trait.EVENT into the bare event and an optional ListenSource. It splits on dots into a Vec of borrowed strs and matches on the count, with an or pattern for zero or one parts, and a binding pattern n for more, where the orbital name is the join of all leading parts. join_event_address is the inverse and matches on an Option reference with nested patterns that ignore fields using dot dot.

EventScope is an enum with Internal and External, lowercased on the wire.

## Payload fields and type conditions
Lines: 462-573
PayloadTypeWhen is one condition of a knob-conditional type: when a config knob equals a literal spelling, the field has a given type. It is authored data, never a predicate over a specific knob name.

PayloadField describes one payload member. Its field_type is a string, not the FieldType enum from the entity module. It has nullable, additional properties, name, closed values, required, description, nested properties, a type_when list, the entity it is an instance of, a projected_from, array items and a relation. Recursion is held through Shared and Box.

config_literal_spelling is a pub(super) helper that turns a literal into a canonical string: strings as themselves, booleans by to_string, whole numbers without a trailing decimal using fract and a cast to i64, and containers or null as None. A match guard in the Number arm decides between the two number cases.

resolve_payload_type_when walks the conditions with find_map. Inside the closure, the question mark on an Option returns None from the closure when the knob or default is missing, so an unresolved knob matches nothing. then converts the bool comparison to an Option of the cloned type.

The compiler's inline phase and the lolo lowerer, defined in other crates, call these helpers, and the schema's emit, listen and trait definitions use these types.
