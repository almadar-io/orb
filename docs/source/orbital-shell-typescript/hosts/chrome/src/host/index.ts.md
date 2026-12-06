## The host entry
Lines: 1-10
This ten-line file is the public entry of the Chrome host. The comment says what it holds: the raw ports a Chrome-extension host answers the kernel's asks with, namely the browser's tabs, its credential rows, its on-device prompt model and its embedder. The design behind it is that the kernel decides and validates, and these ports only perform one raw operation each.

Each line is a re-export. The tab group comes from tabs/executor.js (createPageExecutor, PageCommandError and the PageExecutor and TabElement types), tabs/port.js (chromeTabPort), tabs/content.js (runPageContentScript) and tabs/messages.js (types for the runtime API, tabs API and page messages and replies). Credentials come from credentials.js: two storage keys, chromeCredentialRows, createChromeCredentialVault and the ChromeStorageArea type. Errors come from errors.js, prompt support from prompt.js, the embedder from embedder.js and consent from consent.js. Names introduced with the type keyword inside braces are erased at build time.

```mermaid
flowchart LR
A[index.ts] --> B[Tab port]
A --> C[Credentials]
A --> D[Prompt model]
A --> E[Embedder]
A --> F[2 more modules]
```

The file is a facade: the extension's worker imports from it and need not know the file layout. A smaller sibling, content.ts, re-exports only the page-side pieces so the injected script stays small.

```mermaid
flowchart LR
A[Extension worker] --> B[host index]
B --> C[Port modules]
D[Page script] --> E[content entry]
```
