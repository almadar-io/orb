## What this file is for
Lines: 1-77
This is a small test module in the kernel, declared in kernel.rs under cfg test as call_key_tests. It checks one behavior: the key of a keyed call, written as a binding such as @entity.batchId, is resolved from the context before the effect runs. Its first line, use super::*, brings in the kernel's imports, including Effect, BindingContext, BindingContextBuilder, Value, ValueMap and the function resolve_effect_bindings, which is defined in a sibling module that kernel.rs glob imports.

The helper ctx_with_batch builds a binding context whose entity object has a batchId field of b-7, using the builder pattern: create the builder, set the entity, call build. Each test constructs an Effect, passes it to resolve_effect_bindings together with the context and checks the resolved key.

## The four tests
Lines: 11-77
The first test builds an Effect::CallService with a key written as @entity.batchId, and checks the resolved key is the string b-7. It uses a let-else with a pattern over Ok and the CallService variant, and a panic in the else arm, so the test fails with a clear message if the wrong variant comes back. The ellipsis in the pattern ignores the other fields.

The second does the same for Effect::CancelCall, whose key is a plain Value. The third checks two cases for a cancel call. A key bound to a list field resolves to the list itself, and a list literal written as an expression, the operator list followed by items, evaluates, with its binding item resolved, so the key becomes an array of p and b-7. That shows a cancel can name several keys. The last test is a control: a literal key such as fixed passes through unchanged.

```mermaid
flowchart LR
A[Effect with key] --> B[resolve_effect_bindings]
C[BindingContext] --> B
B --> D[resolved key]
```

## How the crate uses it
Lines: 77-77
Nothing else uses this file. It runs only under cargo test and guards the resolution logic that the kernel's effect path relies on when it keys a service call or a cancel to a row.
