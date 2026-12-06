## What this file is for
Lines: 1-10

This is the second Vite configuration of the chrome-shell template, for the content script only. The comment says content scripts run as classic scripts, so the page script is one self-contained IIFE, an immediately invoked function expression with no imports at runtime.

The config uses library mode. outDir is dist and emptyOutDir is false, which matters because the main build has already written the panel and worker into the same folder, and emptying it would delete them. The lib option sets the entry to src/content.ts, the format list to iife only, the global name AlmadarPage, and fileName as a function that always returns content.js, the name the manifest lists.

```mermaid
flowchart LR
A[content ts] --> B[vite lib build]
B --> C[content js]
```

## How the template uses it
Lines: 10-10

The template's build script runs this config in addition to the main one. The manifest's content script entry, written by backend.rs, points at the file it produces.
