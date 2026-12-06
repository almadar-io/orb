## What this file is for
Lines: 1-35
This file is the registry of the language data the validator and the kernel read: the operator table, and through its submodules the pattern and service tables. The module comment still describes an older design where the JSON was embedded in the binary with include_str!, but the functions at the top show the current one: the text comes from the installed standard package through the language_data module. Adding an operator to the installed table is enough to update the validator.

operators_json returns the raw table text after a preflight check, and try_operators_json returns a typed error instead of panicking when no table is installed, for a running kernel. Returning a static str is possible because the language data is kept for the whole process.

The imports are the cfg-gated std prelude, serde's Deserialize, HashMap and HashSet, PayloadTypeWhen from the schema types, PathBuf under the std feature and the crate's OnceLock.

```mermaid
flowchart LR
A[language_data] --> B[operators_json]
B --> C[OperatorsSchema]
C --> D[EmbeddedOperator]
D --> E[lookup functions]
C --> F[categories]
```

## Operator type references
Lines: 37-231
OperatorTypeRef mirrors a TypeScript type in the standard package. It is an enum with two variants: Tagged holding an OperatorTypeRefKind, and Primitive holding a bare type name string. It is annotated with serde(untagged), which makes serde try each variant by shape, so a bare string becomes Primitive and an object becomes Tagged. The comment says there are no generic types, and polymorphism is by type variables bound per call.

The methods are recursive matches. admits_null says whether null is a value of the type: a null literal, a union with such a member, an unbounded type variable and so on. is_none_or on an optional bound expresses that an absent bound admits null. literal_strings returns the strings of a closed literal type or a union of literals, using the question mark inside a loop so one non-literal member makes the whole answer None. kind_name returns a coarse kind for readers that only branch on it, with grouped match arms joined by vertical bars.

OperatorTypeRefKind is the tagged side, annotated with serde(tag = "kind") and camelCase renaming. Its variants include Union, Literal, Array, Tuple, Map, Object with fields, an open flag and optional names, Entity, EntityRef, EventKey, UiSlot, PatternType, Binding, Sexpr, Var with a name, bound and each flag, Record, Fn with parameters and a return, KeyOf, FieldOf, PickOf, OmitOf, MergeOf, Shape and ChildrenOf. Recursive fields use Box, since an enum cannot contain itself directly.

```mermaid
classDiagram
OperatorTypeRef <|-- Tagged
OperatorTypeRef <|-- Primitive
Tagged --> OperatorTypeRefKind : kind
OperatorTypeRefKind <|-- Union
OperatorTypeRefKind <|-- Var
OperatorTypeRefKind <|-- 20 more kinds
```

## Operator metadata
Lines: 233-421
EmbeddedOperatorEffect carries the effect kind and what the operator produces on the bus when its emit success fires. EmbeddedOperatorParam is a name and a type. EmbeddedOperatorVisual holds a glyph as one SVG path, and operator_glyph looks one up with a chain of question marks. OperatorEvaluation is a Copy enum of Strict, Site and Form, with lowercase renaming, which says how the evaluator runs an operator.

EmbeddedOperator is the large struct that mirrors one entry in the table. It has a category, minimum and maximum arity, parameters, a return type, a description, a side-effects flag, a purity flag, a locale flag, return semantics, visuals, effect data, and many more fields about validation and execution: failable and rejects data, a result sign, bus-excluded events, target options, a result chosen by option, the release that introduced each option, the lambda argument position, evaluation mode, lazy operands, a regex pattern, a runs_on site, forwarded and entity argument positions, a host, grant needs from the os_grants module, a closed call shape, value source slots and a field projection. Almost every field has serde(default) and many have serde(rename), so absent keys become empty or None.

A long comment on requires_emit_success records a decision. The flag is set on no operator, so the pass that reads it is inert. Enabling it was measured and rejected on 2026-08-30 because it produced 1,413 findings across 67 files, and a fetch with no emit is a correct idiom. The field is kept dormant on purpose.

## Result selection, closed calls and failure rules
Lines: 423-562
ResultByOption names an option and a map from its literal values to result types. result_for_call on EmbeddedOperator takes the call's argument expressions and returns the declared result type for the literal value of the selecting option, the default return type when the option is absent or null, and None when the value is computed. It uses let else, a match on Options and the position function to find the options parameter.

EmbeddedClosedCall and EmbeddedIntRange describe what a host effect call is held to: a request object whose literal carries only declared fields, and an integer literal in a range. option_keys returns the sorted names of a trailing options parameter and of its emit entry, and request_fields returns the declared and required field names of the first parameter, both using let else with a nested enum pattern to destructure.

RejectsOperator lists argument positions the kernel raises on when negative. FailableOperator lists, by condition, the argument positions that make a call unable to fail: a literal, a named type, a nominal type, a present value, an object, nonzero, non-negative or positive. ResultSign is an enum that tells the checker the sign of a numeric result. UnlessTyped pairs a position with a type name, and EmbeddedCategory has a description and the shells a category targets.

## Loading and looking up operators
Lines: 566-762
OperatorsSchema holds the categories and operators maps. parsed_operators parses the text once in a function-local OnceLock and expects success because it was validated at load. operators returns the map, and try_operators and lookup_operator are the variants that return a typed language-data error for a running kernel instead of panicking. emit_slots builds a set of every slot named in an emit options entry, by scanning each operator's parameters with nested if let patterns. running_release, closed_call_effects and takes_emit_options answer questions about the table with iterator chains returning impl Iterator.

DispatchFacts is a serialisable struct with the events the bus never delivers and the options that name a dispatch target. table_dispatch_facts reads them from the installed table in a OnceLock, using a closure that takes a function pointer to select a field, and panics only if a checked-at-load fact is absent. install_dispatch_facts is for browser kernels that have no table: it installs the facts a compiled program carries and refuses facts that differ from those already installed. dispatch_facts prefers the table and falls back to the installed facts with or_else.

The remaining helpers cover categories, is_known_operator, names_operator_basename, get_operator, try_get_operator, and iterators for effects by host: program, substrate and os, kv and kernel. is_rust_target, is_python_target and is_shell_target resolve operator to category to target in one place, so shells cannot drift apart.

## Submodules and re-exports
Lines: 764-790
The last part declares the private modules patterns, services and binding_contexts, and re-exports their public items with pub use. From binding_contexts come allowed_sigils_for_context, binding_context_rules, known_contexts and BindingContextRule. From patterns come get_pattern, is_known_pattern, patterns and the embedded pattern types. From services come the baked service catalog, parsing functions and service types. Re-exporting lets callers write registry::patterns without knowing the file layout, which keeps those modules private.

Two test modules are declared under cfg(test), service_runtimes_tests and tests. The pattern_props, pattern_registry, canonical_operators and field_stamp files in the sibling folder call the functions here, and the validator and kernel read operator metadata through them.
