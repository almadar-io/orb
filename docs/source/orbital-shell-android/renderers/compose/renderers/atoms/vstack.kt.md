## What this file is for
Lines: 1-13
vstack.kt defines VstackRenderer, the Compose function for the vstack pattern, a vertical stack. Like its twin hstack.kt it does no layout itself. It is in generated.patterns.core under atoms, uses the standard imports and carries the shared renderer signature.

## Delegating to StackRenderer
Lines: 14-21
The body is one call. props.merging, the extension function from RenderersCommon.kt, returns a new JsonObject that adds a direction entry set to the string vertical and an action entry holding the existing action string. The result is passed with the same modifier and onEvent to StackRenderer in stack.kt.

The merge builds a new object from the old entries plus the overrides, so the caller's props are not changed. Writing the action entry back with its own value looks redundant, but it makes sure the key is always present as a string.

```mermaid
flowchart LR
A[VstackRenderer] --> B[props merging]
B --> C[StackRenderer]
```

## How the crate uses it
Lines: 21-21
The registry maps vstack to this function. Layout rules for gaps, alignment, justification, wrapping and flex live once in StackRenderer, so a change there reaches both stack names.
