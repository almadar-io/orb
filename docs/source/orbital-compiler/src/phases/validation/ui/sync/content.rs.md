## What this file is for
Lines: 1-23
This file classifies render-ui payloads as content bodies or not. It is the compiled path mirror of a TypeScript module in the core package, and it reads the same registry data as the rest of the validator, so the two cannot drift apart. The header says a pattern type is a content body when its registry entry has a prop with kind entity, meaning it has a data inlet, and that one validation pass uses the result.

The imports are get_pattern from the embedded registry, SExpression from the base crate and MAIN_SLOTS from the slots module of the base crate.

## Pattern types and payloads
Lines: 24-49
is_content_body_pattern_type looks the pattern up with get_pattern and uses is_some_and, an Option method that runs a closure only when there is a value. The closure checks whether any prop in props_schema has kind equal to entity. as_deref turns an Option of String into an Option of a string slice so it can be compared with a literal.

is_content_body_pattern matches on the payload. A string is always content. An object counts when its children are a non empty array or a single object, or when its type names a content body pattern. The early returns inside the nested match handle the children cases before the final matches macro call.

```mermaid
flowchart LR
A[Payload] --> B[String]
A --> C[Children]
A --> D[Type name]
D --> E[is_content_body_pattern_type]
```

## Main slot test
Lines: 50-64
is_main_slot_render_ui says whether an effect is a render-ui call for one of the main slots, which are listed in MAIN_SLOTS. It uses let-else to leave early for anything that is not an array, then checks the length and the first two elements with matches. The comment says the JavaScript check looked at the literal main only, so the shared vocabulary is wider on purpose.

## Tests
Lines: 65-161
A helper named obj builds an object expression from pairs. Tests check that data-grid is a content body type and button is not, that a string payload and non empty children count, that a single child object counts, that empty children and a plain button do not, and that all main slots count while the modal slot does not.

How the crate uses it: the sync module re-exports the three public functions, and the steady state validation pass uses them. Other consumers are only named in the header.
