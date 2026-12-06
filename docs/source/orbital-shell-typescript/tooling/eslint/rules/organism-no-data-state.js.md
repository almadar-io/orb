## What this file is for
Lines: 1-14

This ESLint rule bans data-related useState calls inside organism components. State like sorting, filtering, search and paging must come in through props from the trait's render-ui step, because the trait owns it. The file imports isOrganism and isStoryFile from the helpers module, defined elsewhere.

The meta declares a problem rule with one message, noDataState, taking component and stateName placeholders.

## Scoping and the name pattern
Lines: 16-23

create reads the filename and returns an empty visitor for non-organism files and for stories. It also whitelists Form.tsx. DATA_STATE_PATTERN is a case-insensitive regular expression anchored at the start. It matches names that begin with sort, filter, search, page, pagination, selected, query, paginationParams, searchTerm, searchQuery or filters.

```mermaid
flowchart LR
A[filename] --> B[organism file]
B --> C[not Form.tsx]
C --> D[DATA_STATE_PATTERN]
```

## The VariableDeclarator visitor
Lines: 25-50

The visitor looks for the shape const array-pattern equals useState call. It requires the initializer to be a CallExpression whose callee is the Identifier useState, and the left side to be an ArrayPattern whose first element is an Identifier. Destructuring patterns have their own node types, which is why the check goes through elements.

It reads the first name, the state variable, and tests the pattern. On a match it derives the component name from the filename with a regular expression that captures the last path segment before the extension, falling back to Unknown, and reports with both values. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[useState destructure] --> B[state name]
B --> C[matches pattern]
C --> D[noDataState]
```
