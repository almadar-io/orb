## What this file is for
Lines: 1-35
This file defines binding types and helpers for the S-expression context. Bindings are references resolved at runtime: entity, payload, state, now and, for named entities, an EntityName.field form. It imports zod and re-exports the core binding helpers, isBinding, parseBinding, isValidBinding, CORE_BINDINGS and the types CoreBinding and ParsedBinding, from the expression module. A re-export with inline type modifiers passes types and values through together. It also imports SExpr and RuntimeValue as types.

BindingSchema is a zod string with a refine check. The check requires a leading at sign, splits the rest on dots, and tests each part with a Unicode-aware regular expression that allows letters, digits and underscores, so identifiers in other scripts are accepted.

## Binding documentation
Lines: 53-151
BINDING_DOCS is an object ended with as const, which makes every value a readonly literal. Each root, from entity to toState, has a description, a list of example strings and a requiresPath flag. The comment says to keep it in sync with CORE_BINDINGS in the expression module. These descriptions serve LLM prompts and validation messages, and several explain runtime rules, such as pages and currentTheme being substituted before codegen and never surviving as live bindings.

## Context rules
Lines: 153-173
BINDING_CONTEXT_RULES gives, for guard, effect and tick contexts, a list of allowed roots and a description. The allowed arrays use as const so their element types are literals. BindingContext is keyof typeof BINDING_CONTEXT_RULES, a type derived from the object, so adding a context adds the type automatically. Guards may not read trait, callsitePayload, pages, currentTheme or locale, and ticks get the smallest set: entity, state, now, config and user.

```mermaid
flowchart LR
A[BINDING_CONTEXT_RULES] --> B[guard]
A --> C[effect]
A --> D[tick]
```

## Render-time markers
Lines: 175-250
RENDER_BINDING_MARKER is the string dollar-renderBinding, as const. The prefix means it cannot collide with a camelCase prop key. RenderBindingMarker is an object type with a readonly marker key set to true and an expression of type SExpr. The comment explains the choice of type over interface: a type alias carries an implicit index signature, so it stays assignable to the SExpr record branch.

The interpreted path carries leaves that depend on at-entity as these markers, and the renderer resolves them on each render against the live store. Payload leaves are never deferred, because the payload does not exist at render time. isRenderBindingMarker is a type predicate over objects. Two regular expressions use lookahead to match a whole token. containsEntityBinding and containsPayloadBinding recurse through strings, arrays and objects with some, and a marker counts as entity-referencing by construction.

```mermaid
sequenceDiagram
Executor->>Slot: RenderBindingMarker
Slot->>Renderer: marker
Renderer->>Store: resolve entity
Store-->>Renderer: value
```

## Validation helpers
Lines: 252-298
validateBindingInContext takes a binding with a type of core or entity and a root, plus a context. It looks up the rules and, for core bindings, checks the root against the allowed list, widened with a cast to a readonly string array so includes accepts any string. It returns an error message or null. Entity bindings always pass. getBindingExamples collects the examples from BINDING_DOCS for each allowed root, spreading arrays into push, and appends two entity examples.

## How the crate uses it
Lines: 298-298
The context rules and docs feed validators and LLM prompts. The code that parses and resolves bindings is defined in the expression module and in the runtime.
