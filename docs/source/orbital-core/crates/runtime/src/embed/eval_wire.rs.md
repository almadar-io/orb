## What this file is for
Lines: 1-94

This file exposes expression evaluation as a host operation. The kernel has one evaluator, in orbital_core_eval, and one owner of row access rules, the entity_access module, and this file puts both behind JSON strings. A host renders with the kernel's semantics and never carries a second evaluator. A render hands over its binding context once, and every expression it binds crosses in one call.

EvalContextWire is the wire form of a binding context. It derives Deserialize with the camelCase rename and a struct level default attribute, so every field is optional and any root the host omits is unbound. The fields are entity, payload, config, user, callsite payload, current theme, pages, state, now, locale, messages and local bindings. Optional fields use the Option type, and the cfg_attr lines tell the TypeScript generator to treat Value as JsonValue.

into_context consumes the wire struct and builds a BindingContext with BindingContextBuilder, using a repeated if let Some pattern where each step takes the builder by value and returns it. Locals are converted with from_json_value and a map_err that names the bad local, and the question mark operator returns early on failure. The callsite payload is set after build.

## Wire result types
Lines: 96-199

EvalOutcomeWire is an enum tagged with a kind field, with a Value and an Error variant. GuardOutcomeWire is the same for a boolean. EvalStepWire carries a step kind, a path of segments, an optional value and an optional error, and EvalStepKind is a Copy enum with Enter, Exit, Iter and Skip. PathSegWire is an untagged enum: serde tries each variant in turn, so an index serializes as a number and a key as a string, matching the TypeScript type of number or string.

EvalTracedWire pairs an outcome with its trace. RowBindingWire has four variants, Value, List, Unspecialised and Inexpressible, for what a binding term folds to in a row predicate. MutationOpWire is an enum of Create, Update and Delete, and MutationVerdictWire says whether a mutation was allowed, with an optional message.

```mermaid
classDiagram
EvalTracedWire --> EvalOutcomeWire : outcome
EvalTracedWire --> EvalStepWire : trace
EvalStepWire --> EvalStepKind : kind
EvalStepWire --> PathSegWire : path
```

## The evaluation entry points
Lines: 201-306

Four small private helpers do the shared work: parse reads text through parse_deep_json with a label for errors, to_json writes JavaScript readable JSON, context_of parses a context and builds it, and outcome turns a Result of Value or OrbitalError into an EvalOutcomeWire with the error text.

Then the public functions follow one pattern, each taking JSON text and returning a Result of JSON text or a String error. evaluate_many_json evaluates a list of expressions against one context, and a failing expression becomes its own error outcome without failing its siblings. resolve_values_json resolves every at-binding in a list of values, whole or embedded in a string, using resolve_value_checked. evaluate_guards_json returns booleans. evaluate_traced_json runs evaluate_traced and converts each TraceStep with the step helper, which matches on the TraceStep enum and uses a local closure named wire to avoid repeating the struct. The seg helper converts path segments.

## Listen mapping, row access and field rules
Lines: 308-471

map_listen_payload_json applies a listen route mapping to a source payload with a payload-only context, as the kernel's listener fan-out builds it, by calling mapped_listen_payload. No mapping passes the payload through. A match guard, Some of s if the text is not empty, treats an empty string as absent. optional_value is a helper with that same pattern.

scope_rows_json parses rows, an optional read policy and an optional filter, calls apply_read_access to remove rows in place through a mutable reference, and returns the remaining rows. check_mutation_json parses the operation name through the MutationOpWire enum and maps it to PersistOperation, then calls check_mutation_access and builds a verdict, using the denial's into_message when refused. FieldUpdateRuleWire holds a field and a FieldUpdate. check_field_updates_json finds the changed fields between a row and a patch and calls check_field_updates with the program step flag.

is_row_binding_term and is_scalar decide which terms and values can fold into a row predicate. resolve_row_binding_json uses a match with guards on the resolved Option: no value is Unspecialised, a scalar is a Value, an array of scalars is a List, and anything else is Inexpressible with a detail message.

## Tracing effects against a row
Lines: 473-754

The trace effects operation runs a list of effects against one row. EffectStatusWire has Executed, Failed and Skipped. EffectTraceWire records an effect's operator head, arguments, status, error and its evaluation trace. EmittedEffectWire, EntityWriteWire and TraceEffectsWire collect events raised, fields written and the final entity. The under function lifts each trace step's path under an effect index with a closure named lift.

EffectRun is a private struct holding the context, the entity map, emitted events and writes. Ended is a private enum with Executed, Failed and Skipped carrying messages. The impl has leaf, which traces one value expression and then calls a closure of type FnOnce to apply its effect, and run, which matches the effect's head: set, emit, do, when, if and let. Anything else is Skipped with a message that names the missing handler. The set arm uses let else to demand an @entity target, and the closures use move to take ownership of the field name.

Helper methods are condition, which evaluates a boolean, sequence, which runs effects in order and stops at the first failure, and scoped, which makes a child context for let bindings and restores the outer one afterward. trace_effects_json parses the context and effects, runs each effect, collects a trace per effect and returns them with emitted events, writes and the final row. A failing effect does not stop the list.

```mermaid
flowchart LR
A[trace_effects_json] --> B[EffectRun]
B --> C[leaf]
B --> D[sequence]
B --> E[scoped]
C --> F[TraceEffectsWire]
```

## Tests and how the crate uses it
Lines: 756-953

Three test modules follow. trace_effects_tests uses a norm helper that turns whole floats into integers, and a macro_rules macro named same that compares two JSON values after normalizing. A macro is code that writes code at compile time and here saves repeating the norm call. The tests check exact trace shapes for set and emit, later effects reading earlier writes, failing effects not stopping the list, skipped effects with no handler, the do, when, if and let forms, and bad input.

resolve_values_tests checks very deep nesting of 200 levels, binding interpolation inside strings, resolution at any depth of a prop tree, a binding-free value returned unchanged, an integer beyond two to the fifty-third refused on the way to JavaScript with rule EXEC-EVAL-11, and a failing call not failing its siblings. field_update_wire_tests checks a changed server field is refused off the program session and admitted in it.

The embed layer's host bindings, defined elsewhere, call these functions by name with JSON text, so the C ABI, JNI and WASM hosts all evaluate through the same kernel code.
