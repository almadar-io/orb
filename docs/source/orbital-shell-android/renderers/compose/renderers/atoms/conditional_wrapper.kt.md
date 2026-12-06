## What this file is for
Lines: 1-13
conditional_wrapper.kt defines ConditionalWrapperRenderer, the Compose function for the conditional-wrapper pattern. It shows its children when a condition is true and an optional fallback node when it is false. It is in generated.patterns.core under atoms, uses the standard imports and the shared renderer signature.

## Evaluating the condition
Lines: 14-22
The function reads the children list and the condition key. The props are cast to JsonObject with the safe cast operator, so a props value of another shape gives null. The condition is read as a JsonPrimitive, and booleanOrNull gives the value or null when it is not a boolean. The elvis operator then defaults to true, so a missing or non boolean condition shows the children.

The wrapper does not evaluate expressions itself. By the time props reach this renderer, the condition is already a plain value computed by the kernel.

## Rendering children or fallback
Lines: 23-31
The body is wrapped in key with the context object from the props. key is a Compose function that gives its content an identity: when the context changes, Compose discards the old subtree and its remembered state and starts fresh.

If visible, a Column draws every child at full width with RenderChild. Otherwise it reads the fallback node and draws it with RenderChild, but only when it exists and is not a JsonNull.

```mermaid
flowchart LR
A[condition] --> B[visible]
B --> C[Children column]
B --> D[Fallback node]
```

The registry maps conditional-wrapper to this function, and it relies only on RenderChild from RenderersCommon.kt.
