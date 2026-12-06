## What this file is for
Lines: 1-18

This ESLint rule requires that every exported get-prefixed singleton getter has a matching reset function exported from the same file, so tests can isolate state. For example getMemoryManager needs resetMemoryManager. It imports isServiceFile from the helpers module, defined elsewhere.

The meta declares a problem rule with one message, missingReset, that names the getter and the expected reset name. The schema is empty.

## State and collecting exports
Lines: 20-55

create returns an empty visitor for files that are not service files. It keeps two pieces of state in the closure: a Map called exportedFunctions from name to node, and an array getterNodes of records with the getter name, the expected reset name and the node.

The ExportNamedDeclaration visitor handles an exported function declaration. It stores the name in the map. If the name matches the regular expression for get followed by a capital, and isSingletonGetter says the body is a singleton pattern, it takes the suffix with slice after the first three characters and records that reset plus the suffix is expected. A second visitor, using the selector ExportNamedDeclaration > ExportSpecifier, covers export lists such as export of getFoo, and records the exported name from either an Identifier or a string literal.

```mermaid
flowchart LR
A[exported function] --> B[exportedFunctions map]
A --> C[get name and singleton body]
C --> D[getterNodes]
```

## The exit check
Lines: 57-73

At Program:exit the rule loops over getterNodes. If the map has no entry for the expected reset name it reports on the getter node with both names. Checking at exit lets the reset appear after the getter in the file.

## Detecting a singleton
Lines: 75-104

isSingletonGetter is a helper declared after the exports. Its comment describes the pattern: an if on a module variable that assigns a new instance, then a return. The function returns false without a body. It reads the program node through context.sourceCode.ast, loops over top-level statements, and collects the names of variable declarations in a Set called moduleVars. It then asks hasAssignmentToModuleVar whether the body assigns any of them.

## The recursive search
Lines: 106-136

hasAssignmentToModuleVar is a recursive walk over a node. It returns true for an AssignmentExpression whose left side is an Identifier in the set. Otherwise it loops over the node's keys, skipping parent to avoid cycles, and recurses into array items and single child nodes that have a string type field. This is a manual AST traversal used because the helper runs outside any visitor. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[get name] --> B[isSingletonGetter]
B --> C[moduleVars]
C --> D[hasAssignmentToModuleVar]
D --> E[expect reset]
```
