## What this file is for
Lines: 1-2

This is a placeholder for the shared package of the generated project. The comment says the compiler generates the actual shared types here. Until then the file contains only an empty export, which makes it a valid ES module with no members.

The shared package is the place where types used by both client and server live. The client's vite config defines the aliases at-app-shared and at-shared pointing at this folder's src, which is how other files import from it.

```mermaid
flowchart LR
A[compiler] --> B[shared index]
B --> C[client]
B --> D[server]
```

## How the template uses it
Lines: 2-2

The compiler overwrites or fills this file when it writes a project. What it will contain is defined by the compiler, not here.
