## What this file is for
Lines: 1-1

This file is a single line, export star from the shell-browser storage subpath. It makes the web renderer's browser storage entry point a pure pass-through: every public name of the shell-browser storage module becomes importable from this path in the web renderer. The one-folder-per-shell layout of the repository means the browser storage code itself lives in the shell-browser package, and this file only exposes it under the renderer's own folder.

## What a star re-export does
Lines: 1-1

A star re-export, written export star from a module path, forwards all named exports of that module, but it does not forward the default export. It adds no names of its own and has no run-time code beyond the module load. If the source module adds or removes a name, this file follows automatically, which is the reason to use it for a thin alias.

```mermaid
flowchart LR
A[Web renderer storage] -->|export star| B[shell-browser storage]
```

## How the crate uses it
Lines: 1-1

Other files in the renderer, such as the browser store code, import IndexedDbPersistence and related types straight from the shell-browser storage subpath. This file lets code inside the web renderer reach the same names through a local path. What the names are, for example the IndexedDB persistence class, is defined in the shell-browser package and not here.
