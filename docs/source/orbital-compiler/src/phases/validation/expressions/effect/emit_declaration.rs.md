## What this file is for
Lines: 1-105
This file collects the events a trait declares in its emits block and dispatches each effect of a transition to the right validator. It sits in the effect folder of the expression validators, and it imports many sibling items from the parent module, such as validate_os_effect, validate_program_eval and the set checks, plus the shared error types from two levels up.

collect_declared_emits builds a Vec of DeclaredEmit values, each with an event name and the names of its payload fields. It uses as_ref, map and unwrap_or_default to turn an optional payload schema into a vector of cloned names, which is a common way to read through an Option without moving out of it.

validate_required_emit_success enforces a generic rule driven by operator metadata: when the operator table says requiresEmitSuccess, the call must carry a trailing options object whose emit block has a non empty success string. The function looks the operator up, returns an empty result when there is no metadata or no requirement, and then scans arguments from index two with skip. Let-else with continue drops anything that is not an object, an emit object or a success entry. Two different messages say whether no options object was seen or the success key was empty.

```mermaid
flowchart LR
A[collect_declared_emits] --> B[DeclaredEmit list]
C[validate_required_emit_success] --> D[EffectMissingRequiredEmit]
```

## Test entry point
Lines: 107-137
validate_effect is compiled only under cfg(test) and simply calls validate_effect_in with default values for the arguments tests do not care about, an empty map, and three None values. An allow attribute silences the lint about too many arguments, which the code accepts because the check needs many separate pieces of context. The function shows a thin wrapper that keeps test calls short without adding a second implementation.

## Where an effect nests
Lines: 139-327
nested_effects is the one definition of where effects nest inside do, if, when and let. It takes an effect, a path and an optional condition, and returns a vector of triples with the child effect, its path and the condition it runs under. The explicit lifetime a ties the returned references to the input effect. A closure named test builds either the test of the if or its negation by wrapping it in a not array.

A match on the head word builds two parallel vectors, one of positions with paths such as the do index, then, else, the when body index and the let body index, and one of conditions. An if gets the condition and the test for its then branch and the negated test for else. A let drops facts about the names it rebinds, found by let_names and mentions. The loop that follows tracks whether an earlier sibling wrote the entity: after a set, facts read from the entity are removed from the held condition, using conjuncts and conjunction. A position written as a list of effects adds a bracket index.

The helpers are small and pure. conjuncts splits an and form into parts, conjunction rebuilds one with pop or insert, and_condition joins two conditions, mentions checks for an at reference to a name and its subpaths with strip_prefix, and writes_entity looks for a set anywhere in an effect.

```mermaid
flowchart LR
A[nested_effects] --> B[let_names]
A --> C[and_condition]
A --> D[mentions]
A --> E[writes_entity]
C --> F[conjuncts]
```

## Scoping let locals
Lines: 329-381
scope_let_locals computes the binding types a let body is checked against. It clones the outer BindingTypes if there is one, then walks each binding pair. The on_value argument is a mutable dyn FnMut callback that sees each value expression. For each name it builds an ExprReturnCtx from the scoped types so later bindings see earlier ones, lowers the optional declared shape and the value, and asks type_infer for the local initializer type. A decidable type is inserted into the locals map and an undecidable one is removed, so the local stays permissive. Returning Option means no outer types and nothing to extend.

## Walking control flow
Lines: 383-469
validate_effect_in is the recursive validator. Its arguments are many borrowed maps and sets, which is why it allows too many arguments. A let-else with a tuple pattern that binds head and arr only when the head is do, if, when or let sends every other effect to validate_leaf_effect and returns. For control flow forms it handles conditions and let values, builds the scoped types for a let, and then calls itself for every child produced by nested_effects, passing the scoped types when there are some, using as_ref and or. A closure named value is defined with an empty body here, which a reader should note does nothing.

## Validating a leaf effect
Lines: 471-620
validate_leaf_effect matches an array effect whose first element is an operator name. It first runs validate_required_emit_success, then matches the operator text. A set runs validate_set_value_type and validate_set_return_type, persist runs the persist row check, notify reports the retired effect code, program/eval and operating system ops go to their own validators, and a browser operator arm reads the emit options. The guard arms use match guards: os_op if the name is in the registry of os host effects, and an operator not in the effect_operators set gives an EffectUnknownType error listing the valid values. Several arms are empty on purpose, because other files validate those effects.

The end of the function has a loop over the arguments with an empty body, which is a leftover of the nested call-service walk.

## Tests of narrowing in set
Lines: 622-759
The test module builds a BindingTypes value by hand, builds entity field metadata for a number and an optional number, parses effects from JSON, and runs validate_effect_in, counting SetReturnTypeMismatch errors. The tests show that a null test on a let local narrows it inside a set, that a shadowing let ends the narrowing, that a transition guard narrows a set, that an if test holds in its then branch, and that a set of the entity ends what an earlier test showed about it.

The rest of the crate calls collect_declared_emits, nested_effects, scope_let_locals and validate_effect_in. emit_payload imports nested_effects and scope_let_locals through the effect module.
