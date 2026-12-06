## What this file is for
Lines: 1-12

This file tests the helpers in prerender-lib.mjs with vitest, a test runner that provides describe, it and expect. The imports bring in routeFile, sitemap, robots and scenesReady. A shared manifest constant describes a site origin and three routes: the root, the Arabic home, and a route with a parameter named id.

Tests in vitest are plain functions grouped in describe blocks. The names read as sentences, and the ones beginning with control show the contrasting case.

## Route files and the sitemap
Lines: 13-34

The first describe block checks that routeFile maps the root to index.html and nested routes to a folder path ending in index.html. A control test shows that a route with a parameter returns null, since it has no static document. The sitemap test checks that the XML contains the loc entries for concrete routes and never the colon id route. The robots test checks the sitemap line uses the origin.

```mermaid
flowchart LR
A[manifest] --> B[sitemap]
A --> C[robots]
D[route path] --> E[routeFile]
```

## Scene readiness
Lines: 36-63

The second block tests scenesReady, which reads the global document. Since the test runs in Node, the helper page assigns a fake object to globalThis.document with querySelector and querySelectorAll functions. querySelector returns an object if the mounted flag is true; querySelectorAll maps marks to objects with getAttribute. It is a hand-written test double, a minimal stand-in for the real DOM.

Four cases follow: a page with no canvas is ready, all canvases marked true are ready, an unmounted page is not ready even with no canvas, and one unmarked canvas keeps the page waiting. Default parameter values, such as mounted equals true, keep the calls short.

```mermaid
flowchart LR
A[fake document] --> B[scenesReady]
B --> C[expect result]
```

## How the crate uses it
Lines: 63-63

The test sits beside the helper in the scripts folder of the template, and vitest runs it with the config at the template root.
