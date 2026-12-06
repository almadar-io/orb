## The browser host entry
Lines: 1-3
This three-line file is the public entry of the browser host package. It has no code of its own. Each line is an export star, which re-exports everything a module exports: kv.js, page-facts.js and storage/index.js. A consumer who imports from the package gets the key-value helpers, the page facts reader and the storage layer in one import, and the package author can move code between those files without changing the public surface.

Note that kernel-loader.ts and the auth folder are not re-exported here, so they must be reached through their own paths or package export entries, which are configured elsewhere. The .js endings in the paths are how TypeScript with ES modules refers to files, even though the sources are .ts.

```mermaid
flowchart LR
A[index.ts] --> B[kv.js]
A --> C[page-facts.js]
A --> D[storage index]
```

The rest of the host uses this file as the one place that decides what is public. Its sibling files in this batch define those pieces.

```mermaid
flowchart LR
A[Consumer] --> B[index.ts]
B --> C[3 modules]
```
