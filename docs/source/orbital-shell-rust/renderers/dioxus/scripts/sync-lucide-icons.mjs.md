## What this script is for
Lines: 1-31
This Node module downloads a pinned version of the Lucide icon set and writes the data the Dioxus renderer needs into its assets folder. It pins both the version, 0.570.0, and the expected SHA-256 hash of the archive, so a changed or tampered download is refused. The imports come from node:crypto, node:child_process, node:fs, node:os, node:path and node:url.

It computes the crate root from the script's own URL and finds the web renderer's lucideIcons.tsx, which holds the canonical alias list. It makes a temporary directory with mkdtempSync, and the whole body is in a try block with a finally that removes the directory, so cleanup happens on success and on failure. The archive is fetched by running curl with execFileSync. execFileSync passes an argument array and does not use a shell, which avoids shell quoting problems. The bytes are hashed with createHash, and the script throws an Error on a mismatch.

tar then extracts only four files from the archive: package.json, the license, icon-nodes.json and the ES module list of exports. The script reads package.json and checks the name and version.

```mermaid
flowchart LR
A[curl download] --> B[sha256 check]
B --> C[tar extract]
C --> D[validate shapes]
```

## Validating the icon shapes
Lines: 29-40
icon-nodes.json holds each icon as a list of shapes. The script keeps two Sets, one of allowed SVG tags and one of allowed attributes, and loops over every icon, tag and attribute with nested for of loops. Any tag or attribute outside the sets throws an error naming the icon. This makes sure the Rust renderer, which supports only those shapes, never receives something it cannot draw. Failing at sync time is cheaper than failing at render time.

## Building the alias map
Lines: 41-63
The export list file has lines that export icon identifiers from per icon modules. A regular expression matches each export line, and a second matchAll finds the identifiers of the form default as Name. The script records which canonical file name each identifier refers to, and makes a kebab case alias from the identifier with two replace calls and toLowerCase. An alias is added when it differs from the canonical name and no icon already has that name.

Then it reads the web renderer's own alias table out of lucideIcons.tsx with a regular expression that captures the block between the braces of ALIASES. Each line of the block is matched with another regular expression, and a line that does not match throws, which stops silent drift. The name on the left becomes an alias for the canonical file of the identifier on the right, and an unknown target throws. So the Rust renderer resolves icon names exactly as the web renderer does.

```mermaid
flowchart LR
A[lucide exports] --> C[aliases]
B[web ALIASES block] --> C
C --> D[lucide-aliases.json]
```

## Writing the assets
Lines: 64-71
It writes four files into assets: lucide-nodes.json, lucide-aliases.json, the license text, and a LUCIDE-SOURCE note recording the version, the download URL, the archive hash, the alias source path and a hash of that source. A reviewer can see exactly which inputs produced the assets. The finally block removes the temporary folder with rmSync, using recursive and force options. The Rust crate embeds the JSON files and draws the shapes, and nothing else calls this script.
