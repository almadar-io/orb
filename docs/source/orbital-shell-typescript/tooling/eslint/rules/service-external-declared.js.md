## What this file is for
Lines: 1-38

This ESLint rule checks that every package a file imports is declared in the nearest package.json, in dependencies, devDependencies, peerDependencies or optionalDependencies. It is part of the Almadar Services category and uses the Node modules fs and path.

The meta defines two messages, undeclaredImport and missingPackageJson; only the first is used. The schema describes an options object with two booleans, allowBuiltin and allowInternal, both defaulting to true, and rejects other keys.

## Finding and reading package.json
Lines: 40-75

create reads the options and sets allowBuiltin and allowInternal to true unless the option is exactly false. It then climbs from the file's directory toward the root with a while loop: it joins package.json to the directory, stops when the file exists, and otherwise moves to the parent. The loop ends at the root, where a directory equals its own parent.

If no file is found, or if reading and parsing it with JSON.parse fails inside a try block, create returns an empty visitor. Otherwise it fills a Set called declaredDeps with the keys of the four dependency fields.

```mermaid
flowchart LR
A[file directory] --> B[climb parents]
B --> C[package.json]
C --> D[declaredDeps]
```

## Built-in module list
Lines: 77-85

builtinModules is a Set of Node core module names such as fs, path, crypto and http. It is used to skip imports of Node's own modules when allowBuiltin is on.

## The import visitor
Lines: 87-132

For each import declaration the source string is read. Relative and absolute paths are skipped. With allowInternal, any @almadar/ package is skipped, and a comment says internal packages are assumed to be allowed. The package name is then extracted: for a scoped source, the first two path parts joined; otherwise the first part. Built-ins and node: prefixed names are skipped. If the name is not in declaredDeps the rule reports.

## The require visitor
Lines: 134-172

The CallExpression visitor does the same for require calls whose first argument is a string Literal, with the same relative, internal and name extraction steps. It does not skip built-in modules or node: names here, which differs from the import path, so a require of a built-in module would be reported. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[import or require] --> B[skip relative and internal]
B --> C[package name]
C --> D[in declaredDeps]
D -->|no| E[undeclaredImport]
```
