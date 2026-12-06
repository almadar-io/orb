## What this file is for
Lines: 1-30

This ESLint rule forbids the double-cast chain, a value cast as unknown and then cast to a target type. The header comment cites the project type-safety rule and explains the problem: the chain routes a value through unknown purely to defeat structural checking before it lands on a target type. The value is never narrowed, so the compiler stops verifying the cast at all.

The comment also states precisely what the rule flags: a TSAsExpression whose own inner expression is a TSAsExpression to unknown. A terminal as unknown, which nothing casts further, is not reported here, because another rule, no-unknown-type, owns that case. Splitting responsibilities this way keeps each fact in one rule.

## The rule object
Lines: 16-30

The module exports an object. meta has the type problem, a description, a message under the id noAsUnknownAs that says to type the value or parse it, and an empty schema.

## The visitor
Lines: 31-46

create returns an object with a TSAsExpression function. For each cast it reads the inner expression, which is the value being cast. The check has four conditions joined by the and operator: the inner node exists, its type is TSAsExpression, it has a type annotation, and that annotation's type is TSUnknownKeyword. Only then does context.report fire, on the outer cast node.

Because the visitor fires on every as expression, the outer cast of a chain is the node reported, which is the place a developer would edit.

```mermaid
flowchart LR
A[outer as T] --> B[inner as unknown]
B --> C[value]
A --> D[report]
```

## How the tooling uses it
Lines: 46-46

index.js registers it as no-as-unknown-as and sets it to error in the recommended config.
