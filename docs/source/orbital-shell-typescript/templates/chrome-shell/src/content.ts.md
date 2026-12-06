## What this file is for
Lines: 1-4

This is the content script of the extension, the code Chrome injects into the web pages that the program is allowed to read. The comment says it is the page side of the browser-tab port: one generic executor over this tab's document.

It imports runPageContentScript from the shell-chrome package's content entry point and calls it with three arguments: the chrome.runtime object, the page's document and the current address from location.href. The script has no logic of its own; the generic executor in the package answers the worker's requests to read, watch or change elements of this page.

The language idea is the thin entry module: all behavior lives in a shared package, so the bundle contains one call. The file is built separately as a self-contained classic script by vite.content.config.ts, because content scripts cannot be ES modules.

```mermaid
sequenceDiagram
participant W as Worker
participant C as Content script
participant D as Page document
W->>C: request over runtime
C->>D: read or change elements
C-->>W: answer
```

## How the template uses it
Lines: 4-4

The manifest written by the backend lists content.js for the sites the program reads. Those sites come from the program's tab effects. The executor is defined in the shell-chrome package, not here.
