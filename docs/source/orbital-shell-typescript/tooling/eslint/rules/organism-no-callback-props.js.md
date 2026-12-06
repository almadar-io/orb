## What this file is for
Lines: 1-15

This ESLint rule bans callback props named onXxx in organism props interfaces. In this design organisms are declarative: they carry event name strings, and the runtime wires events, so a function prop is a violation. The file imports isOrganism and isStoryFile from the helpers module, defined elsewhere.

The meta declares a problem rule with one message, noCallbackProp, that includes the prop name, the interface name and a suggested replacement.

## Scoping and tables
Lines: 16-33

create reads the filename and returns an empty visitor for non-organism files and stories. It also whitelists Form.tsx, which needs onFieldChange. CALLBACK_PATTERN is a regular expression matching a name that starts with on and a capital letter. SUGGESTION_MAP is an object that maps known callbacks to declarative names, for example onSort to sortEvent, onRowClick to viewEvent or navigatesTo, and onClose to closeEvent.

```mermaid
flowchart LR
A[CALLBACK_PATTERN] --> C[visitor]
B[SUGGESTION_MAP] --> C
```

## The property visitor
Lines: 35-57

The TSPropertySignature visitor first checks the shape around the node using the parent chain: the parent must be a TSInterfaceBody and the grandparent a TSInterfaceDeclaration whose name ends in Props. It then reads the property name if the key is an Identifier and tests it against the pattern.

For the suggestion it uses the map entry or, when missing, builds one by removing the leading on, lowercasing the rest and appending Event. The report carries all three values. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[prop in Props interface] --> B[matches onXxx]
B --> C[suggestion lookup]
C --> D[noCallbackProp]
```
