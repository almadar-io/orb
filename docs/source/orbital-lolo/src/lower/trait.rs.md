## What this file is for
Lines: 1-52

This file lowers a parsed trait, the L1 stage of the Orbital pipeline, into the core schema form. A parsed Trait is the AST node from the .lolo parser. The result is a TraitReference, either an inline definition or a reference to an imported atom, or a TraitDefinition holding a state machine, events, emits, listens, ticks and config. The file belongs to the lower module of orbital-lolo, and its first lines pull everything from the parent module with use super::star and add Arc and IndexMap.

The constant STATE_BOUND_CHECK_MS fixes the cadence, 100 milliseconds, of the timeout tick that a bounded state uses.

The first function, expand_term_match, desugars a transition that carries a term-match. It borrows a Transition and returns a Vec of owned Transitions. With no term_match it returns a clone. Otherwise each arm becomes one Transition that shares the event and target, with a synthesized equality guard built from the scrutinee sigil and the arm literal. The wildcard arm has no guard. A let-else on the Option makes the early return. This is pure syntax sugar, so later passes need no separate path for it.

## Expression-level desugaring
Lines: 53-185

is_expr_match_array decides whether an array is the match shape: the head is the string match, there are at least three elements, and each later element is a two-element pair. Checking the whole shape matters because a let binding named match produces a similar array. The code uses the matches! macro with a guard and an iterator all call.

desugar_expr_match recurses over an SExpression, an enum of arrays, objects and leaves. A match array is turned into nested if forms by build_nested_if; other arrays and objects are rebuilt element by element, and leaves are cloned. It returns a new tree and never mutates the parsed AST, so the formatter still sees the sugar.

desugar_notify rewrites the notify form into a render-ui toast. It uses try_rewrite with two closures: the first checks arity and decides to descend, the second rewrites a node. The result type is Result, so the errors NotifyInvalidArity and NotifyInvalidLevel flow out through the question mark style of error handling. build_nested_if uses split_first to peel the head arm from the rest and recurses, returning the last arm bare.

```mermaid
flowchart LR
A[desugar_expr_match] --> B[build_nested_if]
C[desugar_notify] --> D[try_rewrite]
E[expand_term_match] --> F[Transition]
```

## Trait declarations and call-site overrides
Lines: 186-433

lower_trait_decl is the dispatcher. It checks the header, records source spans in a LoloSourceMap passed as a mutable reference, and then goes one of two ways. A trait with reference data goes to lower_trait_reference. An inline trait is lowered by lower_trait, wrapped in Arc, and then checked by the payload contract and render prop checks from sibling modules.

CallSiteOverrides is a plain struct of Option fields for events, listens, emits scope, config and fields. lower_call_site_overrides builds it. It keeps only routed listens, maps the emits scope string with and_then and a match, and lowers each config entry. A plain wiring entry, whose type is the primitive unknown, is built cheaply. A declaration entry goes through lower_type_expr and the entity helpers, with transpose turning an Option of Result into a Result of Option.

bounded_state_timeout_emit builds the internal TIMEOUT emit from a json value. lower_dispatch maps the AST dispatch enum onto the schema DispatchMode with an exhaustive match. check_trait_header and check_listens_spelling reject retired words using find_map and report errors located at a span.

## Trait references and the main lower_trait
Lines: 434-700

lower_trait_reference builds TraitReference::Reference. It reinterprets the type annotation as call-site type arguments unless the name is a known local alias. Arguments are flattened into a vector, an odd count is an error, and pairs are read with chunks(2) into an IndexMap. A destructuring let unpacks CallSiteOverrides. The name falls back to the trait name through unwrap_or_else.

lower_trait is the long function that builds a TraitDefinition. It collects type parameter names as borrowed string slices. It walks the states, creating a StateDefinition with its span for each, and the initial state is the declared one or the first. For each transition it expands term-match, writes source map keys using format!, and builds a TransitionDefinition with desugared guard and effects. Collecting an iterator of Results into a Result of Vec uses the question mark to stop on the first failure. A state with a time bound gets a self-targeted TIMEOUT transition if the author wrote none. States are sorted so the initial one is first.

Then it gathers events from emits and local listens. For each local listen with a payload, it builds PayloadField values by a chain of if-let branches: a type parameter sentinel, a union container, an array of structs, a struct, a named entity, a union of primitives, or a plain lowered type.

## Events, emits, ticks and config
Lines: 701-1091

The listen payload branches end with decorate_source_payload, and the result is inserted into listen_payloads. Next, event annotations (description, synonyms and tier) are gathered, with an emit winning over a listen for the same event. The emits are lowered once up front, and their payloads are recorded so an event with no other payload can take one from its emit, which is the third and last source in the precedence.

The events vector is then built with a map closure that returns Result. Payload precedence is: an explicit local listen payload, the orbital-scope event alias, then the emit payload. A listen that restates an alias payload must match it, otherwise PayloadAliasMismatch is returned. A declared input gets its fields marked required through require_unmarked_input_fields. The remove calls on the hash maps move values out, so each payload is used once.

Ticks are lowered with their spans. Each bounded state also gets a generated TickDefinition named after the state that emits TIMEOUT every STATE_BOUND_CHECK_MS, with after_entry_ms set; the match on a tuple of the two options merges the two tick lists. Config comes from lower_config_fields_to_map with the self-reference guard turned on.

```mermaid
stateDiagram-v2
[*] --> Listen : local listens
Listen --> Alias : no listen payload
Alias --> Emit : no alias
Emit --> NoPayload : no emit
```

## Final checks, contracts and the effect row
Lines: 1092-1303

After config, lower_trait runs the match checks: check_match_types, check_term_match_types and check_expr_match_types run for every trait. When a linked entity exists, check_entity_fields_have_setters and check_set_value_types also run. If the trait is marked rebindable, infer_entity_contract builds the contract. The function then returns the TraitDefinition with every schema field filled in, many as None.

infer_effect_row builds an EffectRow with an EffectRowBuilder. It walks transitions after expand_term_match and desugar_notify, then ticks, and returns None for a trait without effects so the output stays byte-identical. Guards are not walked, because a guard is not an effect.

infer_entity_contract uses the shared collect_entity_field_refs walker. It splits reads into requires and writes into provides, removes auto fields and intrinsic fields, and sorts and dedups both lists for a stable output. require_unmarked_input_fields marks each input field required unless it was optional, taking and returning the vector by value.

## How the crate uses it
Lines: 1303-1303

Other modules of lower call these functions: the orbital lowering calls lower_trait_decl, orbital imports use lower_call_site_overrides, and the checks module reuses expand_term_match and is_expr_match_array. Their callers are defined elsewhere.
