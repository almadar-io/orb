## What this file is for
Lines: 1-64
This is the root module of the effect validation folder. Its header says it validates effects such as call-service, set, fetch, emit and persist, and that it was ported from an older TypeScript validator. The file declares the submodules with mod lines, re-exports the items other parts of the crate need, and holds shared helpers that several submodules use.

The mod declarations name browser_calls, emit_declaration, expected_types, expr_types, cast, fetch, keyed_call, operator_args, option_since, os_watch, program_eval, set, typed_args and utils. The pub use lines make expected_types, expected_models, expression_types and expression_narrowings part of the public API, while pub(crate) use lines share other items with the rest of the crate. A cfg(test) attribute on one use line exports validate_effect only to tests. This shows how Rust modules control visibility: a private submodule can still expose chosen items by re-exporting them.

expected_entity_shape searches the expects declarations of all orbitals for an entity of a given name with a declared shape, using flat_map, find_map and a match with a guard.

## Scopes shared by every trait
Lines: 66-175
GuaranteedPayloads is a type alias for a OnceLock of a map from event to a set of field names, so the whole program analysis runs at most once and every trait's scopes share it. validate_all_effects is the public entry. It creates the shared cell, loops over inline traits and merges each trait result into the context, then merges the browser call check and the dispatch residence check.

TraitScopes is a struct with a lifetime parameter g because it borrows the shared cell. It holds the linked entity field types, per event payload types and shapes, the tick binding types, a base set of binding types and the guaranteed cell. TraitScopes::new takes entity_definitions as a map whose value type is any type that implements Borrow of EntityDefinition, which lets callers pass a map of owned or borrowed values. payload_for returns the field kinds for an event, and types_for builds the full binding types for a transition by cloning the base, hydrating included relations, and removing optional fields that the guaranteed analysis says are always present.

```mermaid
flowchart LR
A[validate_all_effects] --> B[validate_trait_effects]
B --> C[TraitScopes]
C --> D[payload_for]
C --> E[types_for]
```

## Validating a trait
Lines: 177-335
validate_trait_effects is a public function with many borrowed inputs. It collects the declared emits, builds the scopes, and then loops over transitions. For each transition it computes the event scoped payload and shapes, checks the guard with comparison operand and operator argument checks, and then checks each effect with validate_effect_in, the comparison check, the operator argument check under the guard and the check for a required field set from an optional knob. Each call returns a ValidationResult that is merged into the running result. Ticks get the same set of checks with the tick types and no triggering event.

## Payload field maps and relation hydration
Lines: 337-570
collect_per_event_payload_field_types builds a map of event to a map of field name to declared type text. The comment explains the precedence: an inbound event's declared payload wins over an emit of the same name, so a read of a payload field resolves against the event that triggered the transition. collect_per_event_payload_shapes_with does the same with full OirType values through a DeclaredTypes helper, using unwrap_or_else to fall back to an erased type. A test only wrapper builds the DeclaredTypes itself.

hydrate_included_relations reads fetches that answer an event and, when every fetch lists the same relation in include, turns the related row id into the full related row in that event's payload shape. It defines inner functions fetches, as_row and replace, uses a slice pattern to read the fetch call, and uses a closure included_by to read the include list, including through a config knob default. This ties type shapes to what the program actually fetches.

## Binding types and optional fields
Lines: 572-729
binding_base builds the binding types every transition and tick of a trait shares. It merges the payloads of all events the trait receives into a record for the earlier delivery: a field declared by every event with one type keeps that type, a field declared by only some becomes optional, and a field declared with two types is left out. The merge uses a HashMap of type and count and a set of conflicting names. The function also collects type parameter names, the user identity type and the config knob types, chaining the orbital config with the trait config.

orbital_config_of finds the orbital that holds a trait by pointer equality with std::ptr::eq. optional_payload_fields returns the fields of an event that are not required, with inbound declarations winning over emits through or_else with a closure. For a tick with no event, the first emit that declares a field wins.

## Shapes, emits and tests
Lines: 731-900
collect_payload_shapes builds the payload types for a tick, with the first declared emit winning for each field using the entry API and or_insert_with. collect_payload_field_types is the flat legacy form. DeclaredEmit is a small Clone struct whose payload_fields member has an allow for dead code because only tests read it.

The test module per_event_payload_tests builds trait definitions from JSON. The tests check that an orbital knob has its declared type with or without a default, that an earlier delivery is the merge of the listened payloads with a field that has two types dropped, and that an inbound event's payload wins over a same named emit field.

## Test that inbound payloads win
Lines: 901-930
The last test in the test module checks that SET_KEY's own declared payload types its value field while the GetDone emit keeps its own type for the same name. Without this precedence a payload read would resolve against another event's field and report a false set value type mismatch.

## Final cancel keys
Lines: 931-960
validate_final_cancel_keys implements the check for a finished program. It builds the entity definitions, a CallKeyFacts value and a shared cell, and then for each inline trait it builds the scopes and walks every transition effect with collect_call_key_facts from the keyed_call module, building an ExprReturnCtx for each transition.

## Ticks and the verdict
Lines: 961-990
The same walk is done for ticks with the tick binding types. When no keyed call runs under a CallKey typed key, every typed cancel is reported as CancelCallKeyNeverCalled with a suggestion to key the call with the same CallKey. The rest of the crate calls validate_all_effects from the comprehensive validator, and sibling passes such as emit_payload reuse TraitScopes, nested_effects and the type context items exported here.
