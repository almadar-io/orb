## What this file is for
Lines: 1-29

This file holds the vitest tests of route-documents.mjs. It imports describe, it and expect from vitest, Node's fs, os and path modules, and the functions under test. A template literal named INDEX holds a small built index.html with an icon, a title and a module script with a hashed file name. A site object and a manifest of six routes cover the cases: a public indexed home, an Arabic home with right-to-left direction, a noindex public page, an authenticated route, a route with no access declared, and a parameter route.

## Core route document tests
Lines: 31-117

The first group checks that two routes get distinct heads over the same assets: titles, canonical links, lang and dir, exactly one canonical and one title in each, and the site icon. The escape test passes a title with a closing title tag, a script and dollar-ampersand text and checks it appears only in escaped form, which also shows why replacements use functions.

Other tests show that a noindex route carries only the robots directive and stays out of the sitemap, that only public concrete routes get documents, that the sitemap lists exactly the indexed ones, and that without an origin there is no sitemap. The writing tests use fs.mkdtempSync with os.tmpdir to create a fresh folder, write INDEX, call writeRouteDocuments, and check the returned list, the right-to-left attribute, the missing account file and the shell contents. Further tests check the shell stays untouched when the site declares nothing, that the site name is escaped, and that a second run gives the same output.

```mermaid
flowchart LR
A[temp dist] --> B[writeRouteDocuments]
B --> C[written files]
C --> D[expect]
```

## Alternates, images and the not found file
Lines: 119-199

The alternates group uses a localized manifest and a helper written that writes into a temp folder and returns a reader function, a closure over the folder. Tests check every translation links all translations plus x-default for the default locale, that a route with no translations has none, and that without an origin there are none.

The share image group checks Open Graph and Twitter large card tags for a route with an image, none without, and only the directive for noindex routes. The last group tests documentFiles: a notFound route is also written as 404.html, other routes write one file, parameter routes none, and writeRouteDocuments writes both files with the same content.

```mermaid
flowchart LR
A[route] --> B[documentFiles]
B --> C[own index html]
B --> D[404 html]
```

## How the crate uses it
Lines: 199-199

The file protects the behavior the prerender step and the static hosts rely on. It runs under vitest in the template package.
