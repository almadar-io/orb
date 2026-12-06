## What this file is for
Lines: 1-15

This ESLint rule forbids a component prop named type. In this codebase the name type is reserved for pattern type identifiers, so props should be named chartType, inputType and similar. The file is one module.exports object with a meta part and a create function.

The meta says the rule is a problem, has a description, one message noTypeProp that lists better names, and an empty schema so no options.

## Interfaces named Props
Lines: 17-38

create returns a visitor object. The first visitor, TSPropertySignature, runs for each property in a TypeScript interface or type literal. It checks that the key is an Identifier named type. It then walks two levels up through parent links: the parent is the interface body, and its parent must be a TSInterfaceDeclaration whose name matches the regular expression Props at the end of the string. Only then does it report. The parent walk is needed because ESLint visitors see a node without its context.

```mermaid
flowchart LR
A[property named type] --> B[interface body]
B --> C[interface declaration]
C --> D[name ends in Props]
D --> E[report]
```

## Type aliases named Props
Lines: 40-60

The second visitor, TSTypeAliasDeclaration, handles the alias form: type FooProps equals an object type. It returns at once if the alias name does not end in Props. It then requires the annotation to be a TSTypeLiteral and loops over its members, reporting each property signature whose key is the identifier type. Here the report node is the member, so the squiggle lands on the offending property.

The two visitors cover both ways of declaring a props shape. The file ends by exporting the rule, and the plugin index, defined elsewhere, registers it for the shell packages.

```mermaid
flowchart LR
A[TSPropertySignature] --> C[context.report]
B[TSTypeAliasDeclaration] --> C
```
