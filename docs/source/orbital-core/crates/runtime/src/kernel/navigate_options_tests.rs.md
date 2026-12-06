## What this file is for
Lines: 1-33
This file tests how a navigate effect resolves its bindings. It is a child test module of the kernel; use super::* brings in Effect, Value, ValueMap, BindingContextBuilder and resolve_effect_bindings, all defined elsewhere. The first test, tied to a numbered gap, builds a binding context whose payload has a title, creates an Effect::Navigate with an options value whose crumb is the string @payload.title, and resolves it. Effect is an enum, and Navigate is a struct-like variant with path, params and options fields.

The result is pulled out with let else, which either binds the pattern or runs a diverging block, here a panic. The assertion uses and_then on the Option to reach crumb and checks it became the resolved text My Note, not the literal token.

## Typed calls inside params
Lines: 34-57
EXEC-EVAL-4 says a mistyped operator call inside navigate params is the effect's failure, as it is in render props. The test builds an S-expression from JSON where array/filter is given a string instead of a list, parses it with parse_effect, which returns a Result of an Option, so two expect calls unwrap both layers, and asserts resolution returns Err. The control passes a real list and checks the resolved params hold the joined string a, b. The pattern Ok(Effect::Navigate { params: Some(params), .. }) shows nested enum matching with the rest of the fields ignored.

```mermaid
flowchart LR
A[navigate effect] --> B[resolve_effect_bindings]
B --> C[resolved path]
B --> D[resolved params]
B --> E[resolved crumb]
```

## Path bindings
Lines: 58-84
navigate_path_of is a helper that builds a context from a payload, resolves a Navigate effect with only a path, and returns the path as text with to_string_value. Two tests use it: a path of @payload.href resolves to the payload value, and a literal path like /notes/:id passes through unchanged, which is the control. The resolution code itself lives in another file of the kernel module, and the effect type is defined in orbital_core_base.
