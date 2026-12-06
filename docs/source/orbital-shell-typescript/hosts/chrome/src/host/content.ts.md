## What this file is for
Lines: 1-5
This four-line file is a small entry for the page-side half of the tab port. The comment says it exposes the one script an extension injects into pages. It has no logic of its own. It re-exports three things: runPageContentScript from tabs/content.js, the types ChromeRuntimeApi and PageMessage from tabs/messages.js using export type, and createPageExecutor and the PageExecutor type from tabs/executor.js.

Keeping this entry separate matters for size. A content script runs inside every page the extension touches, so a build that bundles this file brings in only the executor and the content script, and not the host's other pieces such as credentials, the prompt model or the embedder. The package's main host index exports a larger set of names and is for the extension's worker side.

```mermaid
flowchart LR
A[content.ts] --> B[runPageContentScript]
A --> C[createPageExecutor]
A --> D[Types]
```

The runPageContentScript function and the executor are explained in the lessons for tabs/content.ts and tabs/executor.ts. Their message types live in tabs/messages.ts, which is not part of this batch.

```mermaid
flowchart LR
A[Injected script] --> B[content.ts entry]
B --> C[Page content script]
B --> D[Page executor]
```
