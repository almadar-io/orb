## What this file is for
Lines: 1-33

This is the entry point of the generated client. The header says it reads the program's ClientManifest from client.json while the program's themes.css loads, then renders the App, and that a prerendered page stays on screen until the live page has rendered. A missing manifest stops the boot with the reason.

fetchJson fetches a file under the base URL, throws an Error with the status when not ok, and returns the parsed body typed as JsonValue, a union type for JSON data. Annotating the variable avoids an any leak from response.json.

boot is an async function returning Promise of void. It starts linkThemes, then parses the manifest with parseClientManifest, which validates the unknown JSON. It starts loading the program and the kernel without awaiting them, using void and a catch that swallows the error, because later code reports it when it asks for the same cached promises. Then it waits for the themes and mounts the App.

## Themes
Lines: 35-52

linkThemes creates a link element, sets its rel and href under the base URL, and returns a promise that resolves when the stylesheet loads or fails. A failure logs an error and still resolves, so the page renders without themes. The comment explains why the app mounts after the sheet: a surface resolves theme tokens on mount and a canvas reads them once, so it would read none before the sheet applies.

```mermaid
sequenceDiagram
participant B as boot
participant F as fetchJson
participant T as linkThemes
participant M as mount
B->>T: link themes
B->>F: client.json
F-->>B: manifest
B->>M: App
```

## Mounting over a prerendered page
Lines: 54-83

settled checks that a container has an element with data-slot-mode set to content and none with data-loading-state. mount takes the root element. With no children it creates a React root and renders directly. Otherwise a prerendered page is present: a hidden absolutely positioned div is inserted after the root, a MutationObserver watches it for changes to the two attributes, and when settled returns true the observer disconnects, the old root is removed, the style is cleared and the new element takes the id root. The observer is a browser object that calls back on DOM changes. The final line calls boot with void to show the promise is not awaited.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Settled : slot has content
Settled --> Live : old root removed
```

## How the template uses it
Lines: 83-83

The built index.html loads this module. It uses App, loadProgram and loadKernel from sibling files, and the prerender script waits for the same marks.
