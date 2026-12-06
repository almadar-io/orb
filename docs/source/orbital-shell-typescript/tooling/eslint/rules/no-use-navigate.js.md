## What this file is for
Lines: 1-18

This ESLint rule forbids useNavigate from react-router-dom. The project follows a closed circuit model in which a component emits a UI:NAVIGATE event through useEventBus rather than navigating directly. The rule enforces that.

The meta object defines the rule as a problem with two messages. noUseNavigate is for call sites and noReactRouterNavigate is for the import, and the second shows the replacement call with an emit of UI:NAVIGATE carrying a url. The schema is empty.

## The import check
Lines: 20-42

create returns two visitors. ImportDeclaration checks that the source value is react-router-dom and that specifiers exist, then loops over them. It reports any ImportSpecifier whose imported name is useNavigate, with the report anchored on the specifier itself so the editor highlights only that name. Checking the node type ImportSpecifier skips default and namespace imports, which have different node types.

```mermaid
flowchart LR
A[ImportDeclaration] --> B[react-router-dom]
B --> C[useNavigate specifier]
C --> D[noReactRouterNavigate]
```

## The call check
Lines: 43-57

The CallExpression visitor reports any call whose callee is an Identifier named useNavigate. This catches the hook even if it was imported under another path or re-exported, as long as the local name is unchanged. It cannot catch an aliased import, which is a limit of name matching.

The module exports the rule, and the plugin index in the tooling package, defined elsewhere, registers it.

```mermaid
flowchart LR
A[CallExpression] --> B[callee useNavigate]
B --> C[noUseNavigate]
```
