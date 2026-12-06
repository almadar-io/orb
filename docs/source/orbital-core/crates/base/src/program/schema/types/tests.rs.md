## What this file is for
Lines: 1-339
This is the test module for the schema types in types.rs and its submodules. It is attached with a cfg(test) mod declaration at the foot of types.rs, so it is compiled only under cargo test, and the tests reach the types through the parent module.

The tests follow one pattern, the serde round trip: build JSON with the json! macro, read it into a type with from_json_value, check the Rust value, write it back with serde_json::to_value, and compare. Many tests add a control case that checks the opposite direction, such as an absent key staying absent.

The first tests cover field types. An int field is int on the wire, while float, number and duration all read as Number. Generic substitution composes the nullable flag over a table of cases without changing required, name or description, and it reaches into properties, items and additional properties. A type variable is spelled with a dollar prefix on the wire and round trips, a typo or a bare dollar is an error, and binding one variable leaves another untouched. A derived expression on a field round trips and is omitted when absent.

Index tests check that a nearest index round trips its field and dimension and that an unknown key is refused, because the struct uses deny_unknown_fields. Proposition tests check that invariants, holds and ensures round trip on real declarations and on a transition expectation, and that declarations without them write no such keys.

The tick test builds a TickDefinition with struct update syntax from a parsed base and checks duration_ms and interval_ms for numbers, units and the non-duration strings. Two tests read the motion tokens busy delay in CSS milliseconds or seconds, rejecting variables and negatives.

```mermaid
flowchart LR
A[json value] --> B[from_json_value]
B --> C[Rust type]
C --> D[to_value]
D --> E[compare with input]
```

## Choosing a union variant
Lines: 340-527
A nested module, union_variant, tests select_union_variant. Helper functions build a union definition from variants and an order list, build a tag field, a by-name reference, and a pick function that supplies the read_tag closure: a value starting with an at sign reads as LateBound, an equal value as Equal, and anything else as Differs. The chosen helper turns a Matched result back into a variant name by comparing pointers with std::ptr::eq, which checks identity and not equality.

Tests show that an object selects the open map variant only when no closed shape fits, that a fitting closed shape beats the open map and that two open maps never guess, that a by-name reference is not a tag, that a real tag still selects beside one, that untagged values select by closed shape, that a value merging two variants fits none, that equal fits are ambiguous but required members break a tie, that a late-bound tag defers, and that an undeclared variant or a bare by-name reference is malformed. The matches! macro with a guard checks variants that carry data.

```mermaid
stateDiagram-v2
[*] --> Pick
Pick --> Matched : tag or fit
Pick --> Deferred : late bound tag
Pick --> NoMatch : nothing fits
Pick --> Ambiguous : equal fits
Pick --> Malformed : bad definition
```

## Defaults, retagging and parsing
Lines: 528-903
A few small tests come first: the Event field type round trips as a lowercase string. The config default test builds ConfigField values with every field spelled out and shows that three defaults, a value, an explicit null and an absent default, survive a JSON round trip as Some value, Some Null and None. It then pins the on-disk shape, a present default key holding null. A matching test does the same for an entity field. These tests are the reason for the custom deserializer in types.rs.

Three tests cover retag_callsite_payload: a local field becomes an ordinary payload binding, a nonlocal field becomes a capture and stays one when retagged, and dotted and indexed paths use the field head.

The parsing tests, named test_parse_entity, relation, transition, transition with guard, string or array, and listen definition, read realistic JSON and check the fields. The flag tests for shared, identity and store check that a false flag is omitted from the output, which keeps committed .orb files byte-identical, and that a set flag round trips.

## Orbital import, themes and ordering
Lines: 904-1275
orbital_ref_object_roundtrips_through_serde builds an OrbitalRefObject with struct update syntax from Default, and checks the wire keys are ref and refId and never the Rust field names. A second test checks that a missing config key is None on an Orbital and on the schema.

Theme tests build ThemeTokens and ThemeVariant values with every field spelled out and check that absent axes are omitted and camelCase keys are used. migrated_theme_presets_round_trip_losslessly loads the installed theme presets through language_data_after_preflight, parses two of them as ThemeDefinition, and checks that serializing gives back exactly the original JSON value.

Ordering tests protect determinism: field properties keep declaration order through a round trip, and the trait reference, domain vocabulary and design hints maps serialize in insertion order. The test builds the same data with keys in forward and reversed order and checks the output follows the input order, using helper functions key_positions and is_ascending, the latter built on windows(2).

## Retired keys, config wiring and sharing
Lines: 1276-1511
A wired config entry is not a declaration, whatever type it carries, and a hand written type of unknown still reads as wiring. Retired trait keys such as category, scope and local are refused with an error code ORB_SCHEMA_RETIRED_TRAIT_KEY that names the replacement, unknown keys are refused, and a scan function retired_trait_keys lists each occurrence with its path in a document. The host sign-in route test checks that only a trailing slash is ignored. Field update annotations round trip as a policy or a server reason.

The last group tests Shared handles. Cloning an entity shares its field list, cloning a field shares nested items and properties, and cloning a payload field does the same, all checked with ptr_eq. Editing a shared field list copies only the edited holder, which is copy-on-write, and a shared definition writes the same JSON. A final test checks ticks_in_background_at_rest: a background tick counts only if it can run in the initial state.

This file is test-only and the rest of the crate does not call it. It pins the behavior of types.rs and the sibling modules.
