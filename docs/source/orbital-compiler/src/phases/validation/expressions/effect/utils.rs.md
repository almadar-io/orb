## What this file is for
Lines: 1-72
This file holds small helpers for effect validation: the list of operators allowed in effect position, a naming check, and two readers for effect call shapes. It sits in the effect folder of the compiler's validation phase.

EFFECT_POSITION_EXTRA is a const slice of static string slices. It lists operators that may appear as effects beyond the table's effect category: conditional and array mutation effects, control-flow wrappers such as do, let, when and fn that contain effects, and the agent and llm operator families. The comment explains the core effects are deliberately not repeated here, so a new core effect cannot drift between two lists.

effect_operators is a public function returning a static slice. It uses a static OnceLock holding a Vec. OnceLock is a cell that can be set once, safely across threads, so get_or_init builds the combined list on first call and later calls reuse it. The list joins the table's effect category from effect_category_operators with the extra constant and the program, substrate and os host effects from the language registry.

```mermaid
flowchart LR
A[effect_operators] --> B[effect_category_operators]
A --> C[EFFECT_POSITION_EXTRA]
A --> D[host effect lists]
```

## Name check
Lines: 74-82
is_upper_snake_case returns true when a string is not empty, uses only uppercase ASCII letters, digits and underscores, and neither starts nor ends with an underscore. It chains boolean conditions with chars and all, which is an iterator adapter that stops at the first failure. The attribute allow dead_code notes the function is used by tests only.

## Tests
Lines: 84-306
The tests module is gated by cfg(test). It calls validate_effect from the parent module with many empty maps and sets as arguments, which shows how wide that function's signature is. Tests check that a plain set effect is valid, that an email service registry with an emit envelope accepts onMessage as a valid key, that navigate with a required page payload is valid, and the snake case helper. A helper nested_check builds a known-events set and runs validate_effect, returning pairs of error code and path.

A helper email_registry builds a ServiceRegistryData with params for email send, showing how service parameters are declared as required or optional with EmbeddedServiceParam.

## Persist and emit helpers
Lines: 308-334
persist_entity_index returns where the entity name sits in a persist call: index 2 for the four-element form with an action word and 1 for the legacy three-element form. The comment says the compiler's field-usage collector shares it so the two readers agree on the positional rule. It matches on arr.get(1) with a guard on the string value.

extract_emit_object_ref takes an SObject of options and returns an Option of a borrowed SObject. The question mark on options.get gives None when there is no emit key, and a match returns the inner object only when it is an SExpression::Object. The returned reference borrows from the input, which Rust's lifetime elision ties together automatically.

## How the crate uses it
Lines: 334-334
Other modules of the effect folder, defined elsewhere, import extract_emit_object_ref, as program_eval.rs and os_watch.rs do, and use effect_operators to decide whether a head is an effect. The compiler's inline phase uses persist_entity_index.
