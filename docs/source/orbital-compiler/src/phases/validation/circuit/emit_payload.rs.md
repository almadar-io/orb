## What this file is for
Lines: 1-33
This module is one pass of the compiler's validation phase. It looks at every emit effect in a schema, written as an emit form with an event name and a literal payload object, and compares that payload with the payload the emitting trait declared for the event. It sits in the circuit group of validation passes next to fired_events, guaranteed_payload and produced_shape, and its entry point is called by the comprehensive validator after effect validation and before the closed-circuit check.

The header comment lists three error classes: a missing required field, an extra field the event never declared, and a primitive type mismatch between a literal and the declared field type. All three are hard errors. The imports show the module style: a grouped use of schema types from the core base crate, sibling items pulled in with the super path, and the error and context types shared by the whole validation phase.

## Walking every trait
Lines: 34-201
The public function validate_all_emit_payloads takes a shared reference to the whole schema and a mutable borrow of the validation context. Rust lets it read the schema freely while it pushes findings into the context, because the two borrows point at different values. It first collects every event fired anywhere in the schema through a walker that lives in the fired_events module, so this pass and the cross-orbital event wiring pass share one definition of produced.

The nested loops go over orbitals and then traits. A trait reference is an enum, and a let-else with a pattern on the Inline variant skips every reference that is not inline. For each trait it builds a HashMap from event name to a slice of PayloadField, where an event declared with no payload maps to an empty slice. That map uses borrowed string keys and borrowed slices, so the lifetimes tie it to the trait definition. A TraitScopes value, defined in the effect module, supplies the entity field types and the payload types for each transition event.

For each transition the function checks repeated emits, builds an EmitSite, and runs check_effect_tree over every effect, collecting findings into a local ValidationResult that is merged into the context. Ticks get the same treatment with their own scopes. The last part reports an emit that is declared but never fired by any trait, with exceptions for external scope emits and for traits that bind a render event prop to a config value, since those fire names that cannot be proven statically.

```mermaid
flowchart LR
A[validate_all_emit_payloads] --> B[emit_schemas map]
A --> C[check_repeated_emits]
A --> D[check_effect_tree]
A --> E[unfired emit report]
```

## Listen payload types
Lines: 203-412
validate_listen_payload_types checks that the payload an emitting trait declares fits the payload a listening trait declares for the event the route triggers. It is marked with a cfg_attr that expects dead code outside tests, with a reason saying the check is held off the pipeline until its corpus fallout is triaged. The attribute shows conditional compilation: the function exists and runs in tests but is deliberately unused in the normal build.

route_names_emitter is a match on the route source, an enum with an absent case, an any case, a trait case and an orbital case. Pattern matching with struct-like variants binds the names it needs and decides whether a given trait is a possible emitter for the route.

type_is_decidable walks an OirType with a rewrite closure, using a Cell to record whether an open type variable appears, because a closure that is Fn cannot mutate a plain local. It then follows every named type through a resolve callback passed as a dyn Fn reference. program_value_meets_structure is a recursive match over pairs of types that treats a program value such as an orbital or trait against a record as undecidable rather than wrong. describe_declared_type renders a field type for the error message.

```mermaid
flowchart LR
A[validate_listen_payload_types] --> B[route_names_emitter]
A --> C[type_is_decidable]
A --> D[program_value_meets_structure]
A --> E[describe_declared_type]
```

## Checking emit literals
Lines: 414-763
EmitSite is a plain struct of borrowed references with a lifetime parameter. It bundles what every effect of one transition or tick shares, so the checking functions take one argument instead of seven. check_effect_tree is recursive: it builds an ExprReturnCtx, runs validate_emit_literal and validate_emit_success_return on the effect, and then recurses into nested effects found by nested_effects. When the effect is a let form it first extends the known types with the locals the let binds, using scope_let_locals.

validate_emit_literal returns a fresh ValidationResult. A chain of let-else statements exits early for anything that is not an emit form with a known event. A computed payload is checked whole by lowering it and asking the type_infer module whether it is admitted by the declared record. A literal payload gets the field-by-field walk: required fields that are absent give EmitPayloadMissingRequired, keys that are not declared give EmitPayloadExtraField, and each present value is checked for a never-null violation, a closed set miss, a null built into a never-null member, a list item mismatch, a primitive mismatch, or an inferred operator result mismatch. The shape of this code is a long if-let chain over Option values, each helper returning Some with the offending detail.

```mermaid
sequenceDiagram
participant T as check_effect_tree
participant L as validate_emit_literal
participant S as validate_emit_success_return
T->>L: effect and emit_schemas
L-->>T: ValidationResult
T->>S: effect and registry
S-->>T: ValidationResult
```

## Null and closed-set helpers
Lines: 765-900
null_into_non_null_slot lowers a value to the evaluator's expression form and asks type_infer where a literal null lands in a slot that cannot be null. missing_into_non_null_field returns the name of the failable operator whose answer may be missing, unless the field is nullable by flag or by a trailing question mark. Both return Option, so the caller reads absence as no finding.

validate_emit_success_return starts here. Its long comment states the invariant that an event's declared payload is its access path, and that every declared field must exist in what the operator produces, which is width subtyping. It builds three produced slots in a closure that returns a Result, one each for success, failure and onMessage, using functions from the produced_shape module.

## Declared against produced
Lines: 901-1156
The rest of validate_emit_success_return maps a language data fault to an ErrorCode, then loops over the slots. For each slot it finds the event the call names through emit_event_for_key and hands both payloads to check_declared_against_produced. Unknown events are skipped because another pass reports them. not_produced_code picks a special code when the operator is a browser page facts read.

check_fields_against_produced is recursive. For each declared field it looks for a produced field of the same name. A missing one is an error unless the produced shape is open. A present one is compared with produced_type_accepts, which treats the produced side as the coarser vocabulary, so a coarse tag such as relation or array accepts any refinement and only a concrete disagreement is reported. When both sides have member lists the function recurses with a path prefix, adding brackets for list items.

describe_fields renders the produced names for messages. emit_event_for_key scans the call arguments from the back with iter().rev() and find_map for the first options object that has an emit block, which is a closure-based search that returns an owned String. check_repeated_emits keeps a vector of earlier emit forms by reference and downgrades a repeat to a warning by setting the severity field.

```mermaid
flowchart LR
A[validate_emit_success_return] --> B[emit_event_for_key]
A --> C[check_declared_against_produced]
C --> D[check_fields_against_produced]
D --> E[produced_type_accepts]
```

## Type helpers
Lines: 1157-1385
declared_oir turns a payload field into an OirType through the resolve phase and keeps only the Ok value. list_element_type reads the element name out of a bracketed list type using strip_prefix and strip_suffix, which return Option and so compose with the question mark operator. list_item_mismatch walks list literal items and reports the first one that does not fit, recursing for nested lists.

literal_record_type is generic over a type context bound by the TypeCtx trait. It builds a Struct type from an object literal, sorting the fields, and infers other values through the resolve and type_infer modules. record_literal_incompatible compares that record with the declared type using the one subtype relation from the core base crate. with_message_keys retypes members that hold a qualified message key when the slot declares a MessageKey. literal_fits, closed_set_misses, record_item_incompatible and primitive_types_compatible finish the helpers; the last delegates to the core base compatibility function so there is one source for the rule.

## Test fixtures
Lines: 1386-1800
The test module builds schemas from JSON text, parses them with from_json_str, seeds the validation context with the entity definitions, and runs the pass. Helpers such as persist_trait_json, check and has_wrapped keep each test to a few lines. The first tests cover message keys, point in time types, persist create and update emitting a flat row so a declared row wrapper is reported, and a failable parse emitted into a never-null field. Each case pairs a positive test with a control that must stay clean, which is a common way to pin a validator in both directions.

The later tests in this range check that null tests narrow a let local inside if, when and and chains, that a type variable value narrows into a field of the same variable, and that a union field accepts a value whose members are all its members.

```mermaid
flowchart LR
A[persist_trait_json] --> B[check]
B --> C[validate_all_emit_payloads]
C --> D[has_wrapped]
```

## Narrowing and nesting tests
Lines: 1801-2100
These tests continue the narrowing checks for type variables and for time parsing. They show that an as form narrows a parsed time to datetime or instant and that a shadowing let is not narrowed by an outer test. Persist and fetch failures are pinned to the fields the kernel really sends, error and code, so a declared message or entityType is reported.

The viewer tests prove that a record literal with the required members fills a program type slot while a missing or mistyped member is refused. Then a family of tests puts a bad emit inside a let body, a nested let, an if branch, a do block and a when body, and asserts the error path ends in a specific suffix such as then or body[0]. This confirms that nested_effects owns the walk and that each nested emit is checked once.

## Typed lists and generics
Lines: 2101-2400
The list tests show that a list literal of matching items fills a typed list slot, that json/parse over a list alias gives a list while a struct alias does not, and that the element type survives array/map, array/sort, array/nth and object/get. A generic trait with a type parameter is inlined by a rewrite function before the check runs, and tests show the validator follows the call site binding and not only the default.

A buffer entity test separates embedded rows from relation ids, following an owner ruling that a relation reads as the row id. The repeated emit tests show that identical emits are flagged while different payloads, a different event, or a write between them are not.

## Keyed ops and nested paths
Lines: 2401-2700
Fetch and program dispatch tests show that a key is a produced field only when the call names a key. Nested checks call check_declared_against_produced directly with hand built PayloadField values, using scalar_field from produced_shape, to prove that a list item field a closed item never emits is refused with a path such as entries[].envVar and that an open item admits extra fields.

Program operator tests check result item shapes for program/tick and program/dispatch, and that an operator whose return type names a type the language data does not spell is not judged. Persist delete is pinned to its id and deleted shape, and the legacy three argument persist form is deliberately left alone instead of guessed.

## Unfired emits and lifecycle buttons
Lines: 2701-2945
These tests cover the declared but unfired rule. A config default that carries an event in an item list counts as firing it, and an event fired nowhere still warns. A button bound to the lifecycle INIT event does not count as an emitter because the bus never delivers it, while a live RETRY button does. A conditional item actions default credits both branches.

The last small test shows that a scalar never fills a program type slot.

## Listen payload tests
Lines: 2946-3100
listen_program builds a two orbital schema from a string template with replace calls, one emitter and one listener with a route. The tests for the listen check show that a string into a union with no string arm, a map of numbers into a map of lists, and a nested member of the wrong type are refused. They also show that a wildcard or absent source still reaches the emitter and that a route pinned to another trait does not.

Controls cover program values read through a declared structure, which are undecidable, and a string into a program value, which is still refused.

## Controls and the probe
Lines: 3101-3185
The remaining controls show that identical shape aliases from two behaviors are silent, that a record with a nullable extra member accepts the narrower record, that a value into a nullable slot is silent, and that a field only one side declares is not this check's business. A map of lists fits the union that holds it.

The final test is marked ignore and is a tool: it reads a list of program paths from an environment variable and prints the listen payload findings for each, which is how the owner triages the corpus fallout before the check joins the pipeline. The rest of the crate calls validate_all_emit_payloads from the validation module, and the checks here lean on the effect module, fired_events, produced_shape and type_infer for everything defined elsewhere.
