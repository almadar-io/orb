## What this file is for
Lines: 1-20

This ESLint rule checks package.json files and forbids workspace: references in the dependencies of packages that will be published. A workspace protocol version works inside a monorepo but fails once the package is published. It has no imports.

The meta declares a problem rule in the Almadar Services category, marked recommended, with two messages: workspaceRef, which names the reference and the field, and workspaceProtocol, which says the protocol will fail on publish. The schema is empty.

## Scoping and parsing
Lines: 22-43

create returns an empty visitor unless the filename ends with package.json, so the rule only applies to those files. The visitor is the Program node. It reads the whole text through the source code object and parses it with JSON.parse inside a try block, returning silently on a parse error. This works only if the file is handed to ESLint with a parser that accepts JSON text. It returns early for private packages, since they are never published.

```mermaid
flowchart LR
A[package.json file] --> B[parse text]
B --> C[private package]
C -->|no| D[check fields]
```

## Checking dependency fields
Lines: 45-76

An array lists four fields: dependencies, devDependencies, peerDependencies and optionalDependencies. For each one that holds an object, the code loops over Object.entries and reads the version string, ignoring the key through an empty destructuring slot.

Two separate checks follow. An exact match of workspace:* or workspace: reports workspaceRef with the reference and the field. Then any string beginning with workspace: reports workspaceProtocol. These overlap, so a workspace:* version produces two reports. Reports are anchored on the Program node because a JSON text has no per-entry nodes in this rule's view. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[version string] --> B[exact workspace star]
A --> C[starts with workspace colon]
B --> D[workspaceRef]
C --> E[workspaceProtocol]
```
