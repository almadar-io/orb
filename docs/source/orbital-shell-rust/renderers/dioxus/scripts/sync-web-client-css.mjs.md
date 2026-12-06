## What this script is for
Lines: 1-22
This short Node module copies the built web client CSS from a running server into the Dioxus renderer's assets, so the native renderer styles pages with the same stylesheet the web client ships. It imports createHash from node:crypto and writeFile from node:fs/promises. The usage is node scripts/sync-web-client-css.mjs followed by the address of an orb serve instance, which the script reads from process.argv at index 2 and rejects when missing.

The script fetches the page with the global fetch function, available in current Node versions, and checks the response is ok. It extracts every stylesheet link from the HTML with a regular expression and matchAll, and requires exactly one, so it fails if the page changes shape. The stylesheet address is resolved against the page address with the URL class, which handles relative paths. After fetching it, the script checks that the text includes three class names, .surface-content, .line-clamp-2 and .rounded-interactive, which guards against copying an unbuilt or wrong file.

It hashes the CSS with SHA-256 and writes it to assets/css/web-client.css, with a first line comment that names the source path, the hash and the script to regenerate it. The output URL is built relative to import.meta.url and printed to standard output.

```mermaid
sequenceDiagram
participant S as script
participant V as orb serve
participant A as assets
S->>V: fetch page
V-->>S: html
S->>V: fetch stylesheet
S->>A: write web-client.css
```

## How the rest of the project uses it
Lines: 22-22
The Rust renderer embeds the generated file as one of its stylesheets. Nobody calls this script at build time. A developer runs it against a built web client when the web styles change, and the hash line makes drift visible in review.
