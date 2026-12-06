## What this file is for
Lines: 1-17

This ESLint rule forbids function props in JSX inside template files. Templates are flattened into a serialisable form, and a callback cannot survive that step. The rule is in the Almadar Templates category and imports isTemplateFile from the helpers module, defined elsewhere.

The meta declares a problem rule with one message, noCallback, that names the prop and suggests declarative event props such as action, closeEvent or submitEvent.

## Scoping
Lines: 19-22

create reads the filename and returns an empty visitor for files that are not templates.

```mermaid
flowchart LR
A[template file] --> B[JSXAttribute]
B --> C[function value]
C --> D[noCallback]
```

## The attribute visitor
Lines: 23-48

The JSXAttribute visitor returns when there is no value, and also unless the value is a JSXExpressionContainer, so string values pass. It reads the expression inside and checks whether it is an arrow function or a function expression.

If so, it finds the prop name: the identifier name when the attribute name is a JSXIdentifier, otherwise the string unknown, which covers namespaced names. There is one exception: renderItem, described in a comment as the standard per-item rendering pattern for data grids and lists, is allowed. Otherwise the rule reports on the attribute with the prop name. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[prop value] --> B[arrow or function]
B --> C[name is renderItem]
C -->|no| D[report]
C -->|yes| E[allowed]
```
