## What this file is for
Lines: 1-6

This module holds helpers for the prerender script. Its header says the helpers are shared with route-documents.mjs: where a route's HTML lands, and the sitemap and robots files for the routes.json manifest. The mjs extension marks it as an ES module that Node runs directly.

The single export-from statement re-exports four names, documentFiles, routeFile, sitemap and robots, from route-documents.mjs. A re-export lets prerender.mjs import everything from one place while the logic lives once in the other file.

## Waiting for the page
Lines: 7-16

scenesReady is a function that runs inside the browser page, so it closes over nothing and uses only globals such as document. The comment explains the two conditions for a page to be ready. The route's traits must have mounted, shown by an element with the data-orb-mounted attribute, so a page that has no canvas yet is not mistaken for one with none. And every scene canvas, selected by the class orbital-scene-canvas, must carry data-orb-ready set to the string true.

The code uses the spread operator to turn the NodeList into an array and calls every, which returns true for an empty array. That is why a page without canvases is ready once mounted. Because Playwright serializes the function to run it in the page, it must not capture outer variables.

```mermaid
flowchart LR
A[data-orb-mounted] --> C[scenesReady]
B[data-orb-ready] --> C
C --> D[true or false]
```

## The snapshot
Lines: 18-30

readySnapshot also runs inside the page. It clones the document element deeply, then removes the ready and mounted marks from the copy, so the written document is the page before it boots with its laid-out text. Working on a detached clone means the live canvas cannot put a mark back before serialization.

It marks the element with id ui-slot-portal-root using optional chaining, so a page with no portal is left alone, with data-orb-prerendered, so the booting shell replaces that content instead of portalling next to it. The result is a doctype string plus the outerHTML.

## How the crate uses it
Lines: 30-30

prerender.mjs imports all of these, and prerender-lib.test.mjs and prerender-snapshot.test.mjs test them. The routing and sitemap logic is defined in route-documents.mjs.
