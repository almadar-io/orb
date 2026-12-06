## What this file is for
Lines: 1-24

This ESLint rule stops the entity prop from being typed as a string. The header comment says the entity prop must carry actual data, objects, arrays or domain types, never string identifiers. The module exports meta and create. meta has type problem, a description, a message under the id noEntityString and an empty schema.

## Helper functions inside create
Lines: 25-47

create defines two helper functions before returning its visitors. Defining helpers inside create keeps them private to one rule instance, and they can use the context.

typeIncludesString takes a type node. It returns false for a missing node and true for the TSStringKeyword node. For a union type, such as string or a domain type, and for an intersection type, it calls some over the member types with itself as the callback, so it recurses through nested unions. Passing a function by name to some is a short form of a closure.

## Checking property signatures
Lines: 49-78

checkPropertySignature takes a property node. It reads the key and computes the property name: for an Identifier the name, for a Literal the value converted with String, otherwise null, using a nested conditional expression. If the name is not entity it returns. It then reads the type annotation. In the TypeScript parser a property's typeAnnotation is wrapped in a TSTypeAnnotation node, so the code unwraps it when the wrapper is present. If typeIncludesString says the type contains a string, the rule reports the node.

Handling a quoted key such as the string literal entity means the rule cannot be dodged by quoting the property name.

```mermaid
flowchart LR
A[TSPropertySignature] --> B[name is entity]
B --> C[typeIncludesString]
C --> D[report noEntityString]
```

## How the tooling uses it
Lines: 80-84

The returned visitor object has one entry, TSPropertySignature, set to checkPropertySignature. index.js registers the rule as no-entity-string-type and sets it to error in the recommended config. A related rule, atom-molecule-no-entity-prop, separately bans the entity prop from atoms and molecules.
