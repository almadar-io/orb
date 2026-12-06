## What this file is for
Lines: 1-23
This file holds the runtime namespace filter override. The header says it is read on every logger call so authors can change filtering from a browser console or a Node REPL without rebuilding. Setting the global to a namespace narrows output, to a star makes it verbose, to an empty string silences debug and info, and deleting it falls back to the environment filter. The comment lists the meanings: undefined means no override, an empty string means explicit silence that overrides the environment, and any other string is comma-separated patterns with the same wildcard rules as the environment filter.

It imports notifyLogConfigChange. A declare global block adds a var named __ALMADAR_DEBUG__ of type string or undefined to the global scope, which tells the compiler the global exists. It must be var, since let and const declarations are not properties of the global object.

## Reading and writing the override
Lines: 25-38
getRuntimeNamespaceFilter casts globalThis to a small object type with an optional field and returns it. setRuntimeNamespaceFilter deletes the global when given undefined and assigns it otherwise, then notifies observers so persistence and debug interfaces can react. The type assertion is local and narrow, used to reach a property that the global type does not declare in this form.

```mermaid
flowchart LR
A[globalThis] --> B[getRuntimeNamespaceFilter]
C[setRuntimeNamespaceFilter] --> A
C --> D[notifyLogConfigChange]
```

## How the package uses it
Lines: 38-38
The logger file calls getRuntimeNamespaceFilter in namespaceAllowed on each log call, and the persistence file reads and sets the filter. Both functions are re-exported from the package index.
