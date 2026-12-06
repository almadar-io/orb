## What this file is for
Lines: 1-14
This file compiles arbitrary-value Tailwind classes such as w-[243px] at runtime. The header explains that such classes in a schema exist only as data, so build-time Tailwind never compiled them. A host that renders schemas at runtime provides a compiler, and useArbitraryClassStyles compiles each class once and appends its CSS to one shared style element. Without a provider it does nothing. It imports React, a function that lists arbitrary classes in a schema, and a logger.

## Compiler type and provider
Lines: 16-30
ARBITRARY_CLASS_STYLE_ID is the id of the shared style element. ArbitraryClassCompiler is a function type from a list of class names to a promise of CSS text. CompilerContext is a React context holding a compiler or null. ArbitraryClassCompilerProvider is a function component that takes a compile function and children and supplies the function through the context. With no provider above, consumers read null and do nothing.

```mermaid
flowchart LR
A[Provider] -->|compile| B[CompilerContext]
B --> C[useArbitraryClassStyles]
```

## Shared document state
Lines: 32-51
Two module-level Sets, compiled and pending, remember what has been handled, so classes compile once however many previews show them. appendCss finds or creates the style element in the head and appends the new CSS with a newline. resetArbitraryClassStyles clears both sets and removes the element, for tests and fresh documents. Optional chaining on the lookup result makes the removal safe when the element is absent.

## useArbitraryClassStyles
Lines: 53-76
The hook reads the compiler from context and computes the schema's classes in useMemo, which recalculates only when the schema changes. An effect finds the classes that are neither compiled nor pending and returns when there are none. It marks the missing ones pending and calls the compiler. On success it moves them from pending to compiled and appends any CSS. On failure it removes them from pending, so the next render retries, and logs a warning with the error message. A Promise chain with then and catch handles both outcomes without async syntax.

```mermaid
stateDiagram-v2
[*] --> Missing
Missing --> Pending : compile called
Pending --> Compiled : css returned
Pending --> Missing : compile failed
```

## How the crate uses it
Lines: 75-76
OrbPreview calls useArbitraryClassStyles with the parsed schema, and the host app provides the compiler, for example the builder's server running Tailwind with the package preset. Those hosts are defined elsewhere.
