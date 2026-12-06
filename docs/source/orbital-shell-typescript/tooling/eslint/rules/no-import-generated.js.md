## What this file is for
Lines: 1-18

This ESLint rule forbids importing from generated or compiled code paths. It sits in the rules folder of the eslint tooling package. The file loads the shared list GENERATED_PATHS from the helpers module with a CommonJS require and destructuring.

The exported object has a meta field that names the rule type as problem, gives a description, and defines one message, noImportGenerated, with a source placeholder. The schema is empty, so there are no options.

## The checkSource helper
Lines: 19-34

create returns the visitors. Inside it, checkSource takes a node and a source literal node. It returns early if the source or its value is missing. Otherwise it loops over GENERATED_PATHS, which is a list of regular expressions defined in the helpers file, and reports the first one that matches the import path, then returns so one import yields one report.

Closures are at work: checkSource captures context from the enclosing create call, so each visitor can share it.

```mermaid
flowchart LR
A[GENERATED_PATHS] --> B[checkSource]
B --> C[context.report]
```

## The three import forms
Lines: 36-57

The returned visitor object handles three ways code can pull in a module. ImportDeclaration covers static import statements. ImportExpression covers dynamic import calls. CallExpression covers require, and it checks that the callee is an Identifier named require, that there is at least one argument, and that the first argument is a Literal, because a computed string cannot be checked.

All three funnel into checkSource, so the rule logic is written once. The file ends by closing the exported object, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[ImportDeclaration] --> S[checkSource]
B[ImportExpression] --> S
C[require call] --> S
```
