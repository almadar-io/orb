## What this file is for
Lines: 1-30

This ESLint rule bans the as any type cast. It is one of the shortest rules of the plugin and shows the full shape of a rule. The file starts with the use strict directive and exports an object with meta and create.

meta has the type problem, a description saying to fix the actual type issue instead, a messages table with one id, noAsAny, whose text suggests adding missing fields, using proper interfaces or writing type-safe helpers, and an empty schema array, so the rule takes no options.

create returns a visitor object with a single function keyed TSAsExpression, the node type that the TypeScript parser produces for a value followed by the as keyword and a type. The function reads the node's typeAnnotation and checks that it exists and has the type TSAnyKeyword, which is the node for the any keyword. If so, context.report records the problem on the whole expression using the message id.

The rule checks only the direct spelling. Casting through other routes is covered by neighboring rules, such as the double cast rule and the unknown type rule.

```mermaid
flowchart LR
A[TSAsExpression] --> B[TSAnyKeyword]
B --> C[report noAsAny]
```

## How the tooling uses it
Lines: 30-30

index.js registers it as no-as-any, and the recommended config sets it to error. It supports the project rule of zero as any casts.
