## What this file is for
Lines: 1-1
This file is a single line: export star from the shell-browser package's kv module. It holds no code of its own. It sits in the web renderer's kernel folder and gives the web package a local module name, kv-web, for the browser key-value store.

## The re-export form
Lines: 1-1
The statement export star from a path re-exports every public name of the target module under this module's name. It does not copy code: the names are live bindings to the original module. The names themselves, which are the key-value store functions and types, are defined in the shell-browser package and are not visible here.

```mermaid
flowchart LR
A[shell-browser kv] --> B[kv-web]
B --> C[web package index]
```

## How the crate uses it
Lines: 1-1
The web package's index file re-exports this module with another export star, so code that imports the web package gets the key-value names without knowing which package defines them. The split lets the web package choose the browser implementation while the shared runtime stays host-neutral.
