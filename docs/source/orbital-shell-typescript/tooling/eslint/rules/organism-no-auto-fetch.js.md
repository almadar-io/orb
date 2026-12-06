## What this file is for
Lines: 1-15

This ESLint rule bans data-fetching hooks inside organism components. Organisms should receive data through the data prop from the trait's render-ui step, not fetch it themselves. The file imports isOrganism and isStoryFile from the helpers module, defined elsewhere.

The meta declares a problem rule with one message, noAutoFetch, that names the banned hook and tells the author what to do. The schema is empty.

## Scoping and the banned set
Lines: 16-26

create reads the filename and returns an empty visitor for non-organism files and for stories. It then builds BANNED_HOOKS, a Set of five names: useEntityList, useEntityDetail, usePaginatedEntityList, useEntityListSuspense and useEntitySuspense. A Set gives constant time membership tests.

```mermaid
flowchart LR
A[filename] --> B[organism file]
B --> C[BANNED_HOOKS]
C --> D[CallExpression]
```

## Finding the hook name
Lines: 28-46

The CallExpression visitor works out a hook name. If the callee is an Identifier, the name is the identifier name. If the callee is a MemberExpression with an Identifier property, as in a namespace call, the name is the property name. Otherwise the name stays null. If the name is in the banned set the rule reports with the name as data.

The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[Identifier callee] --> C[hookName]
B[Member callee] --> C
C --> D[in BANNED_HOOKS]
D --> E[noAutoFetch]
```
