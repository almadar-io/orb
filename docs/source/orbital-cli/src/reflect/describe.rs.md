## What this file is for
Lines: 1-22
This module is the describer of the reflect layer in the command line crate. Given a behavior specifier, or a trait or orbital value, it resolves the program and returns a structured description: knobs, events, entity, traits, pages and expectations. Its header comment says that the knob vectors a description may carry are attached by std, never here, so this file only reads and reshapes data.

The imports show the dependencies. It pulls helper items from the parent module (behavior_part, resolve_from, Resolved, TRAITS_SEGMENT), event-name helpers from the compiler's validation phase, and schema types from orbital_core. It also uses serde's Serialize derive, because every output type is meant to become JSON. A private constant names the orbitals segment of a specifier, and DescribeTarget is a two-variant enum: a Spec string or a ready JSON Value.

```mermaid
flowchart LR
A[DescribeTarget] --> B[describe]
B --> C[describe_behavior]
B --> D[describe_trait]
C --> E[BehaviorDescription]
D --> F[TraitDescription]
```

## The output types
Lines: 23-182
A family of small structs carries the answer. KnobOut, EventsOut, MachineOut, TraitDescription, KnobField, EntityOut, TraitOut, PageOut, OrbitalOut and BehaviorDescription all derive Serialize. The serde attributes show how derive macros work: an attribute such as rename changes the JSON key, and skip_serializing_if with Option::is_none drops a field from the output when it holds nothing.

KnobField can contain a list of its own type under properties, so a knob that is a struct nests. EventVocab holds two borrowed HashSets with a lifetime parameter, which means the struct cannot outlive the sets it points at; one set is for a scalar event knob and one for a member of a struct knob. DeclaredConfig is a type alias for a BTreeMap of config fields.

effect_glyphs turns a state machine into a JSON value and walks transitions, effects and the first element of each effect to find operator names. It then asks the std operator registry for each glyph through operator_glyph. Iterator chains with filter_map and the question mark operator inside closures show how Option short circuits. DESCRIBED_HEADER_KEYS lists theme, themes and locales, and described_header copies only those keys that are present and not null.

## Events and field helpers
Lines: 183-300
unique keeps the first occurrence of each string by inserting into a BTreeSet; insert returns false for a repeat, so the filter closure drops duplicates. domain_events chains the emits and listens of a TraitDefinition and keeps those whose tier is domain. events_of builds the EventsOut from emits, listens and transition events.

event_values returns None for an empty set and otherwise a sorted vector. field_type_name serializes a FieldType to JSON and demands a string, using bail from anyhow for any other shape. field_of is recursive: it builds a KnobField through a local closure named bare, treats the field type as a special case, unwraps list items into a bracketed type name, and recurses into properties via sorted_fields. For an event type with no declared values it fills them from the vocabulary.

knob_field does the same for a ConfigField, choosing between a field, a list, an object with properties, an event knob and a plain scalar. It is a chain of if let branches that returns a tuple of type, values and properties. knob_fields sorts config keys and maps them, collecting into anyhow::Result so the first error stops the whole collect. declared_config clones the config into the alias map.

```mermaid
flowchart LR
A[knob_fields] --> B[knob_field]
B --> C[field_of]
C --> D[sorted_fields]
D --> C
```

## Resolving and describing a behavior
Lines: 301-453
resolved_program goes through the process's single resolve cache in crate::commands::dev, which lives elsewhere, so a describe right after a resolve of the same file resolves nothing again. It returns an Arc, a shared pointer with atomic counting. inline_trait finds a trait definition by name inside a program, matching only the Inline variant of TraitReference.

call_site_refs collects the composed traits as written, mapping a local name to its Alias.traits.Y path when the two differ. uses_of gathers the from fields of every uses entry into a BTreeSet so the result is sorted and unique. canonical_name builds package prefix plus file stem, with the given fallback otherwise.

describe_behavior is the main routine. It resolves the behavior, reads the schema, and loops over the orbitals, skipping those that do not match the optional orbital filter. For each orbital it builds an EntityOut when the entity is inline, then builds TraitOut values using let else to skip non inline traits, then PageOut values. Expectations come from orbital_core::expects::derive_expectations, and errors are mapped into anyhow with context. If a named orbital was requested but nothing matched, it bails. Finally it assembles BehaviorDescription.

```mermaid
sequenceDiagram
participant D as describe_behavior
participant R as resolve_from
participant P as resolved_program
participant E as derive_expectations
D->>R: spec
R-->>D: Resolved
D->>P: resolved
P-->>D: program
D->>E: orbital name
E-->>D: expectations
```

## Summary and trait descriptions
Lines: 454-569
describe_summary is the answer to a summary detail request and is marked pub(crate), so only the crate sees it. It refuses a trait specifier, splits the specifier at the last orbitals segment using rfind and a filter on a positive index, and returns only app knobs plus, for each orbital, its value and the names of its inline traits. It builds JSON with the json macro rather than typed structs.

describe_trait resolves the behavior, finds the inline trait, builds sorted KnobOut values, prints the trait source through the lolo crate's unlower print_trait, and wraps the machine with its glyphs and linked entity. The state machine is cloned out of its shared pointer with a dereference. The model field is left as an empty string.

describe is the public entry point. It matches on DescribeTarget. A Value with an orbital key goes to describe_behavior, a Value with trait goes on to describe_trait, and a Spec containing the traits segment is split with behavior_part, with errors for malformed forms. A plain Spec goes to describe_behavior, with an optional orbital part. The match arm with a guard shows how Rust matches a pattern plus a boolean condition.

## Tests and how the crate uses this file
Lines: 570-621
The test module builds a small Shop program as a JSON string in a temporary directory under the current directory, because the describer resolves behaviors under the working directory only. Four tests cover the glyph lookup for top level operators, with a control showing that a nested persist is not reported, a header carrying theme and locales, a behavior with no header, and a header with only locales.

The parent module reflect re-exports describe, describe_summary and DescribeTarget from here, so the command handlers elsewhere in orbital-cli call them to answer behavior describe requests. This file defines no state of its own; the resolve cache and the loader live in the parent module and in the dev command.
