## What this file is for
Lines: 1-3

This ESLint rule stops service files from eagerly constructing a singleton at module scope. The intent is that the .orb runtime, not the import, controls when a service starts, so the file should use a lazy get and reset pair. It imports isServiceFile from the helpers module, defined elsewhere.

## The safe constructors
Lines: 5-36

SAFE_CONSTRUCTORS is a Set of built-in class names that are lightweight and deterministic, so constructing them at module scope is fine: Set, Map, WeakMap, RegExp, URL, Date, the Error types, typed arrays, ArrayBuffer and similar. A Set gives fast membership checks. Anything not on the list is treated as a service-like object.

## Rule metadata
Lines: 38-55

The meta declares a problem rule in the Almadar Services category with one message, eagerSingleton, that tells the author to use the lazy get and reset pattern. The schema is empty. create reads the filename and returns an empty visitor for files that are not service files.

```mermaid
flowchart LR
A[SAFE_CONSTRUCTORS] --> C[ExportNamedDeclaration]
B[isServiceFile] --> C
```

## The export visitor
Lines: 57-86

The ExportNamedDeclaration visitor returns unless the declaration is a variable declaration. For each declarator whose initializer is a NewExpression it computes the constructor name. A plain Identifier callee gives its name, a member expression with an identifier property gives that property name, and anything else gives null.

If a name exists and is not in the safe set, the rule reports on the declarator with the name. Only exported variables are checked, so a private module-level instance is not flagged. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[export const x = new Foo] --> B[constructor name]
B --> C[in safe set]
C -->|no| D[eagerSingleton]
```
