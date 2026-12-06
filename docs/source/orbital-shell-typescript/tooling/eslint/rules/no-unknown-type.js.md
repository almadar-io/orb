## What this file is for
Lines: 1-22

This ESLint rule forbids the TypeScript keyword unknown as a type annotation or cast target. The doc comment says it mirrors a no-as-any rule. Unknown is technically safe, but in this codebase it was used as a lazy escape hatch at trace events, service results and API boundaries, where typed interfaces should be used.

Two contexts are allowed: the parameter of a catch clause, and the extends clause of a generic type parameter. Everything else, including annotations, return types, property types, as unknown casts and aliases, is flagged.

## Rule metadata
Lines: 23-36

The exported object has meta with type problem, a description and one long message, noUnknownType, that names the core types to use instead, such as OrbitalSchema, Entity, Trait and Field, and repeats the two allowed contexts. The schema is empty.

## The allowed-context check
Lines: 38-61

isInAllowedContext starts at the node's parent and climbs the parent chain in a while loop. It returns true if it meets a CatchClause. It also returns true for a TSTypeAnnotation whose parent is an Identifier whose parent is a CatchClause, which is the shape the parser gives to the annotation on a catch binding. It returns true if it meets a TSTypeParameter, which covers generic extends. If the loop reaches the root it returns false.

Climbing ancestors is the standard way to ask where a node sits when the visitor only receives the node.

```mermaid
flowchart LR
A[unknown keyword] --> B[climb parents]
B --> C[CatchClause]
B --> D[TSTypeParameter]
B --> E[root reached]
E --> F[report]
```

## The visitor
Lines: 63-70

The only visitor is TSUnknownKeyword, which fires for every use of the keyword. If the context is allowed it returns, otherwise it reports. The module exports the rule and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[TSUnknownKeyword] --> B[isInAllowedContext]
B -->|no| C[context.report]
```
