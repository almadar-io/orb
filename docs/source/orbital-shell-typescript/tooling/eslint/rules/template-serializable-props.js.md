## What this file is for
Lines: 1-21

This ESLint rule makes sure that JSX prop values in template files are serialisable: no functions, no JSX elements and no computed expressions. Templates are flattened into data, so only plain values and entity bindings survive. The rule is in the Almadar Templates category and imports isTemplateFile from the helpers module, defined elsewhere.

The meta declares a problem rule with three messages: noJsxElement, noTemplateLiteral and noComputed, each telling the author what to use instead. The schema is empty.

## Scoping
Lines: 23-27

create reads the filename and returns an empty visitor for files that are not templates. The visitor is a single JSXAttribute handler.

## Early cases
Lines: 28-60

The handler returns unless the value is a JSXExpressionContainer, so string literals pass. It reads the inner expression and applies checks in order, each ending in a return so only one report is made. A JSXElement or JSXFragment reports noJsxElement. A TemplateLiteral with at least one embedded expression reports noTemplateLiteral. Binary, unary, update, assignment, sequence and new expressions report noComputed.

Plain member access like entity.field, literals and arrays are not in the list, so they are allowed. The design is a deny list of node types.

```mermaid
flowchart LR
A[JSX element] --> D[noJsxElement]
B[template literal] --> E[noTemplateLiteral]
C[computed node] --> F[noComputed]
```

## The conditional case
Lines: 62-77

A ConditionalExpression is treated more carefully. The code destructures consequent and alternate and defines a small arrow function, isSimple, which is true for a Literal, a MemberExpression or an Identifier. If either branch is not simple the rule reports noComputed. So entity.active ? "primary" : "secondary" is allowed, while a branch that calls a function is not. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[conditional] --> B[both branches simple]
B -->|no| C[noComputed]
B -->|yes| D[allowed]
```
