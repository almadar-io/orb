## What this file is for
Lines: 1-19

This ESLint rule forbids the TypeScript types Record of string to unknown and Record of string to any. It is part of the eslint tooling package and enforces the project habit of using typed interfaces from the core package. The description notes that the as unknown as double-cast check was moved to a different rule named almadar/no-as-unknown-as.

The meta object declares the rule as a problem and defines two messages. The first lists replacement core types such as OrbitalSchema, Entity, Trait, Field and Effect. The second says that Record of string to any is never acceptable. The schema is empty.

## The type reference visitor
Lines: 20-48

create returns a visitor for TSTypeReference nodes, which represent a named type used in an annotation. The nested conditions check that the type name is an Identifier called Record, that type arguments exist, and that there are exactly two parameters.

It destructures the two parameters into keyType and valueType. If the key is not the string keyword it returns, so Record of number or of a union is allowed. If the value is the any keyword it reports the stricter message. If the value is the unknown keyword it reports the first message. TypeScript parser nodes such as TSStringKeyword, TSAnyKeyword and TSUnknownKeyword are how the AST represents keyword types.

```mermaid
flowchart LR
A[TSTypeReference] --> B[Record with two params]
B --> C[key is string]
C --> D[value any]
C --> E[value unknown]
```

## How the crate uses it
Lines: 49-51

The file closes the visitor and exports the rule. The plugin index of the tooling package, defined elsewhere, registers it, and consuming packages turn it on in their lint config.

```mermaid
flowchart LR
A[rule module] --> B[plugin index]
B --> C[lint config]
```
