## What this file is for
Lines: 1-9
This file defines the browser-tab host port, the seam between the kernel's browser/tab effects and the browser host. The header states the division of labor: the kernel validates every request and shapes every result, and the port performs one raw tab or page operation per ask and holds no decision. It imports the generated TabAsk and TabFailureKind types from the kernel wire file, and EventPayload and JsonValue types.

## The failure class and the port
Lines: 10-35
TabHostFailure is a class that extends Error. Its constructor declares kind as a readonly parameter property, which is TypeScript shorthand for declaring and assigning a field in the constructor parameters. It calls super with the message and sets the name. The kind is the kernel's closed reason, so the kernel can map a thrown failure back to a reason without parsing text.

TabAskContext is an interface with an optional AbortSignal for keyed asks and a deliver function that sends a payload to the declared external input a watch ask names. BrowserTabPort is an interface with one method, perform, taking a TabAsk and a context and returning a Promise of JsonValue. The doc comment says it resolves a JSON reply or throws a TabHostFailure. A Promise stands for a value that arrives later and is awaited with await. TabUrlMatcher is a function type for matching a Chrome match pattern to a URL, and its comment says the kernel owns the one rule.

```mermaid
sequenceDiagram
Kernel->>BrowserTabPort: perform ask
BrowserTabPort->>Tab: raw operation
Tab-->>BrowserTabPort: JSON reply
BrowserTabPort-->>Kernel: JsonValue
```

The barrel file index.ts re-exports TabHostFailure, BrowserTabPort, TabAskContext and TabUrlMatcher. The Chrome host files in this batch implement the port, and the kernel calls perform.

```mermaid
classDiagram
Error <|-- TabHostFailure
BrowserTabPort --> TabAskContext : context
TabHostFailure --> TabFailureKind : kind
```
