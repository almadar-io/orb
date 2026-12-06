## What this file is for
Lines: 1-22

This is the extension's service worker. The header says it hosts the program on the wasm kernel: the kernel decides every step, and the worker answers its raw asks. Browser-stored entities go to IndexedDB, every browser tab effect goes through the Chrome tabs, and declared inputs, such as a watched page's elements, are dispatched by the host. At start it mounts the program's root page as a view would, so its traits run with no panel open, and the side panel connects over a port to render the same running program.

The imports come from the core package, shell-web, shell-chrome and the generated files that the Rust backend writes: program.orb as raw text, embedder, secret-ports and kernel. The declare const line tells TypeScript about a global LanguageModel that may be undefined; promptModel wraps it and yields undefined when the browser has none. The schema is parsed from the program text.

## The tab port and host
Lines: 24-43

The comment gives a Chrome rule that matters: a stopped worker is woken only for listeners added in its first turn, so the tab port is created immediately. loadedKernel is a variable typed as Awaited of the kernelReady promise type, which unwraps the promise. The tab port takes a match function that throws if the kernel has not loaded and otherwise asks the kernel to match a pattern against a URL, so the kernel owns the match rule. A Rust test confirms the port is created before the host.

hostReady is a promise from kernelReady.then: it stores the kernel and calls openBrowserHost with a database name from the schema, the schema, the kernel, the tabs, an operating system host over fetch, a GPU host, secret ports only when defined through a conditional spread, and an on-device record with the prompt model and optional embedder. Conditional spreads again keep absent options absent.

```mermaid
flowchart LR
A[kernelReady] --> B[openBrowserHost]
C[chromeTabPort] --> B
D[secret ports] --> B
B --> E[BrowserHost]
```

## Mounting the root page
Lines: 45-55

mountRootPage takes the host and asks for the route mounts of the path slash. For each orbital it builds a Set of the trait names it owns, filters the mount seeds to those traits, and if there is a first one sends its event to that orbital with the mount list and an empty payload, awaited in order. The last line starts it once the host is ready with void and then.

## Serving panels
Lines: 57-72

chrome.runtime.onConnect registers a listener. It ignores ports not named VIEW_PORT. For a view, it wraps the port with holdUntilServed, which queues early messages, and when the host is ready creates serveChannel. It subscribes to input dispatches so work the worker does on its own shows in the open panel, and on disconnect it stops the reporting and the served channel. The final line asks Chrome to open the side panel when the action button is clicked.

```mermaid
sequenceDiagram
participant P as Panel
participant W as Worker
participant H as BrowserHost
P->>W: connect
W->>H: serveChannel
H-->>P: dispatch results
P->>W: disconnect
W->>H: stop
```

## How the template uses it
Lines: 72-72

vite.config.ts builds this file as an ES module named worker.js, which the manifest names as the service worker. The generated files it imports are produced by backend.rs.
