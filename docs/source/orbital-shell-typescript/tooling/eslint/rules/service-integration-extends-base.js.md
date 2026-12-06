## What this file is for
Lines: 1-16

This ESLint rule requires that integration classes extend BaseIntegration. The .orb schema's call-integration effect expects the BaseIntegration contract: execute, validateParams, handleError and retry. The meta declares a problem rule in the Almadar Services category, with one message, missingBase, that names the class and spells out that contract. The schema is empty.

## Scoping
Lines: 18-22

create reads the filename and returns an empty visitor unless the path contains an integrations directory, tested with a regular expression. The rule is therefore limited to integration code.

## The class visitor
Lines: 24-48

The ClassDeclaration visitor returns if the class has no id. It then returns unless the name ends with Integration, and returns for BaseIntegration itself, which is the root of the hierarchy.

It reads node.superClass. The condition reports when there is no superclass, or when the superclass is an Identifier with a name other than BaseIntegration. A superclass written as a member expression, such as a namespaced name, matches neither branch and passes without a report. The report carries the class name. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[class name ends Integration] --> B[has superclass]
B -->|no| D[missingBase]
B -->|other name| D
B -->|BaseIntegration| C[ok]
```

```mermaid
flowchart LR
A[integrations path] --> B[ClassDeclaration]
B --> C[context.report]
```
