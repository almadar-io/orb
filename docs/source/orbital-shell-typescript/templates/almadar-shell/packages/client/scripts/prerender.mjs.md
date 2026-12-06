## What this file is for
Lines: 1-31

This is a Node script that prerenders a built site. As the header says, it serves the dist folder, with unknown paths falling back to index.html like the host, visits every static route listed in routes.json in a headless browser, and writes each route's HTML to dist, plus sitemap.xml and robots.txt. The shebang line lets the file run as a command.

The imports include node modules with the node: prefix, parseArgs from node:util, chromium from playwright, and helpers from prerender-lib.mjs and route-documents.mjs. parseArgs reads the command line options routes, origin and dist, with dist defaulting to the folder named dist. If routes or origin is missing it prints usage and exits with status 2. Top-level await works because the file is an ES module.

The script then loads the manifest and merges the site origin using spread, so a manifest origin overrides the flag. It reads the app shell file if it exists, otherwise index.html, and builds a table of content types by extension.

```mermaid
flowchart LR
A[routes.json] --> B[prerender]
C[dist folder] --> B
B --> D[route HTML]
B --> E[sitemap and robots]
```

## The static server
Lines: 33-45

http.createServer receives a callback taking req and res. It strips the query string, decodes the URL, joins it to dist, and serves the file if it starts with dist, exists and is a file, with the content type looked up in the table and defaulting to octet-stream. Anything else gets the app shell as HTML. The startsWith check is a guard against path traversal. The server listens on port zero, so the system picks a free port, and a promise wraps listen so it can be awaited.

## Visiting each route
Lines: 47-67

A Chromium browser is launched through Playwright. For each route, documentFiles tells which files to write; routes with none, such as parameter routes, are skipped. A new page collects pageerror messages. The script goes to the local address with the route path and waits for network idle, then for the loading marker to disappear, and then runs scenesReady in the page with a thirty second timeout. The waitForFunction promise is turned into a boolean with then, passing a success and a failure callback. A scene that never reports becomes a failure entry. The page then evaluates readySnapshot, and the same HTML is stored for every output file in a Map. After the loop the browser and server are closed.

```mermaid
sequenceDiagram
participant S as Script
participant B as Browser
participant P as Page
S->>B: newPage
S->>P: goto route
P-->>S: scenesReady true
S->>P: evaluate readySnapshot
P-->>S: html
```

## Writing the results
Lines: 69-79

If any route failed the script prints the failures and exits with status 1, writing nothing. Otherwise each file is written after creating its folder with the recursive option, then sitemap.xml and robots.txt are written from the manifest, and a count is logged.

## How the crate uses it
Lines: 79-79

The client package's build step runs this script after vite build. Its helpers come from the two library files; routes.json is produced by the compiler.
