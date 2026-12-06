## What this file is for
Lines: 1-24

This ESLint rule runs on package.json files and checks that each subpath in the exports field has a matching entry in the package's tsup build configuration. It belongs to the Almadar Services category and is marked recommended. It uses the Node modules fs and path.

The meta defines three messages: exportMismatch, missingExport and invalidPattern. Only exportMismatch is used in this file; the other two are declared but never reported. The schema is empty.

## Scoping
Lines: 26-38

create returns an empty visitor unless the filename ends with package.json. It then computes the directory and the path of tsup.config.ts next to it, and returns an empty visitor if that config does not exist. The rule therefore runs only for packages that are built with tsup.

```mermaid
flowchart LR
A[package.json] --> B[tsup.config.ts exists]
B --> C[Program visitor]
```

## Reading both files
Lines: 40-65

The Program visitor reads the whole text of the lint target and parses it as JSON inside a try block, returning on failure. It then reads the tsup config as plain text, again in a try block. It does not execute or parse the TypeScript config. Instead it applies a regular expression that looks for the word entry followed by a colon and an array or object literal, and returns if there is no match. The code comment calls this simplified, which is the limit of a text search: an entry defined through a variable is invisible to it.

## Comparing exports to entries
Lines: 67-89

The exports field defaults to an empty object. The loop uses Object.entries with destructuring that takes only the key. For each export path that starts with dot slash, the rule checks whether the config text contains the path with dot slash replaced by src slash, or the path without the prefix, or, for the root export, the text src/index. If none is found, it reports exportMismatch with the path, anchored on the Program node.

Because the check is substring search over the config text, it is loose: a name that appears in a comment would satisfy it. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[exports key] --> B[src path in config text]
A --> C[plain path in config text]
A --> D[root and src index]
B --> E[matched]
C --> E
D --> E
E -->|none| F[exportMismatch]
```
