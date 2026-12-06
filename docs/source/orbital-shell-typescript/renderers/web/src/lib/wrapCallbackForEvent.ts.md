## What this file is for
Lines: 1-6
This file is a compatibility shim. Its header says the callback wrapper is now owned by the runtime's ui module, and that this re-export is kept for backward compatibility during the POC. It holds no logic of its own.

## The re-export
Lines: 7-7
The only statement forwards the function wrapCallbackForEvent from the sibling runtime module. A named re-export keeps the old import path working while the definition lives in one place. What the function does is defined in the runtime module, not here.

```mermaid
flowchart LR
A[wrapCallbackForEvent file] --> B[runtime module]
B --> C[wrapCallbackForEvent]
```

## How the crate uses it
Lines: 7-8
Renderer code that still imports from this path receives the runtime's function. When the POC is finished, those imports can move to the runtime module and this file can be deleted without changing behavior.
