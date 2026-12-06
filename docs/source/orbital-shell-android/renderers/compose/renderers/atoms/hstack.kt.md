## What this file is for
Lines: 1-13
hstack.kt defines HstackRenderer, the Compose function for the hstack pattern, a horizontal stack. It does no layout itself. It is in generated.patterns.core under atoms, uses the standard imports and carries the shared renderer signature of props, modifier and onEvent.

## Delegating to StackRenderer
Lines: 14-21
The body is one call. It takes props.merging, the extension function from RenderersCommon.kt that returns a new JsonObject made by adding override entries to the old one, and adds a direction entry set to the string horizontal and an action entry holding the existing action string. It then passes the result, with the same modifier and onEvent, to StackRenderer, defined in stack.kt.

This is delegation by props rewriting. The one real implementation of stacking lives in StackRenderer and takes a direction prop, while hstack, and its twin vstack, are thin names that fix the direction. The merge does not mutate the original, so the caller's props stay intact.

```mermaid
flowchart LR
A[HstackRenderer] --> B[props merging]
B --> C[StackRenderer]
```

## How the crate uses it
Lines: 21-21
The registry maps hstack to this function, and the actual layout rules live in StackRenderer, so a fix there reaches both stack names.
