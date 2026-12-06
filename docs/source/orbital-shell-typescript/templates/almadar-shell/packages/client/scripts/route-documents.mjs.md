## What this file is for
Lines: 1-29

This script turns the compiler's routes.json manifest into static documents. After vite build, each route declared public gets its own index.html under dist: the built index with that route's own head, such as title, description, canonical link, social tags, language and direction, and robots directive. It also writes sitemap.xml and robots.txt. The untouched build is kept as app-shell.html, which the host serves as the single-page-app fallback, so a route without its own document never inherits another route's head.

routeFile maps a path to a file name. A route with a colon segment is not static and returns null. Otherwise the slashes at both ends are trimmed with a regular expression and the root becomes index.html. path.posix.join keeps forward slashes on every system. documentFiles returns the file list for a route, adding 404.html for the route declared notFound.

```mermaid
flowchart LR
A[routes.json] --> B[documentRoutes]
B --> C[routeDocument]
C --> D[dist files]
```

## Escaping and the head
Lines: 31-75

escapeHtml replaces the five special characters using a lookup object and a regular expression with a callback, after converting the input with String. canonicalUrl joins a trimmed origin and the path. documentRoutes keeps public routes with a static file.

The constant OWNED is the attribute data-orb-head, which marks tags the client's page head hook replaces. headTags returns an array of strings. A noindex route gets only the robots directive. Otherwise tags are pushed conditionally for description, canonical, Open Graph title, description, URL, site name, locale, image and Twitter card tags, and language alternates with hreflang, including an x-default pointing at the default locale. Each value passes through escapeHtml, so authored text cannot break out of an attribute.

## Building a document
Lines: 77-119

routeDocument starts from appShell, then replaces the html tag to set lang and dir, replaces the title, and inserts the tags before the closing head. Each replace passes a function as the replacement, not a string, so characters such as the dollar sign in authored text are not read as special patterns. appShell applies the site name and icon the same way.

sitemap returns null without an origin, otherwise it lists the public routes whose indexing is index as XML. robots returns a permissive file, with a Sitemap line when an origin exists. APP_SHELL is the exported file name.

```mermaid
flowchart LR
A[index html] --> B[appShell]
B --> C[routeDocument]
D[headTags] --> C
```

## Writing and the command line
Lines: 121-156

writeRouteDocuments copies index.html to app-shell.html only if the shell does not exist yet, so a second run rebuilds from the kept shell and never from a rewritten document. It writes the shell, then for each route builds the document and writes each file, collecting names in a list. The sitemap is written when not null, and robots.txt always. The list is returned.

The last block runs only when the file is the entry point, comparing the file URL of import.meta.url to the resolved argv path, so importing the module in tests does not run it. It dynamically imports parseArgs, reads the manifest option and writes the documents.

## How the crate uses it
Lines: 156-156

prerender.mjs imports the helpers and APP_SHELL, prerender-lib.mjs re-exports four of them, and route-documents.test.mjs tests it.
