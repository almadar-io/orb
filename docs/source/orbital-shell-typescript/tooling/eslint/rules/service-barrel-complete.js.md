## What this file is for
Lines: 1-38

This ESLint rule checks that everything a file exports is also re-exported from the barrel file, index.ts, in the same directory. A barrel is a module that gathers a folder's public API. The rule belongs to the Almadar Services category and is marked recommended. It uses the Node modules fs and path.

The meta defines two messages, missingFromBarrel and notExported, though only the first is used in this file. The schema allows an options object with barrelFile, a string defaulting to index.ts, and ignorePrivate, a boolean defaulting to true, with additionalProperties false so unknown keys are rejected. A JSON schema in meta is how ESLint validates rule options.

## Setup and early exits
Lines: 40-65

create reads the first option object or an empty one, and takes the barrel file name. The line void options.ignorePrivate reads the option only to mark it as used, so it has no effect on behavior. It computes the directory and the barrel path with path functions.

Three early exits return an empty visitor: the file is the barrel itself, the barrel does not exist, or reading it fails. The read sits inside a try block with a catch that has no binding. The barrel text is kept as a string in barrelContent, and the rule searches that text rather than parsing it.

```mermaid
flowchart LR
A[filename] --> B[barrel path]
B --> C[exists]
C --> D[read text]
D --> E[visitors]
```

## Collecting exports
Lines: 67-101

A Set called fileExports gathers the exported names. ExportNamedDeclaration handles three declaration kinds: a function declaration, a variable declaration whose declarators have Identifier ids, and a class declaration. It also handles export lists, where each specifier's exported name is added. ExportDefaultDeclaration adds the name when the default export is an identifier.

## Checking against the barrel
Lines: 103-129

At Program:exit the rule loops over the set. For each name it builds two regular expressions with the RegExp constructor. The first matches an export list in braces that contains the name as a whole word. The second matches a star re-export from the file's own base name. If neither matches the barrel text, it reports on the root AST node with the name, the source file and the barrel name. Note that a name containing regular expression characters would be interpolated unescaped. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[fileExports] --> B[export list pattern]
A --> C[star export pattern]
B --> D[missingFromBarrel]
C --> D
```
