## What this file is for
Lines: 1-6

This file tests readySnapshot from prerender-lib.mjs. The header says the written document is the page before it boots: the laid-out text and never the ready mark, taken from a detached copy so the live page cannot restore the mark. It imports describe, it, expect and afterEach from vitest.

## A fake DOM
Lines: 8-44

The class El is a tiny fake element with a tag, attributes, children and text. Its constructor uses Object.assign to set fields, copying attrs with spread so clones do not share the object. cloneNode copies the tree recursively. querySelectorAll takes a selector shaped like an attribute selector, slices off the brackets, and returns descendants having that attribute, flattening children with flatMap. removeAttribute deletes a key and setAttribute sets one. querySelector looks up an id. The outerHTML getter renders the tree back to a string.

The function page builds a document with a canvas element that has the ready attribute, a mounted wrapper, and optionally a portal root element, and assigns it to globalThis.document. It returns the canvas so a test can check the live page afterward. afterEach deletes the global so tests stay isolated.

```mermaid
flowchart LR
A[El class] --> B[page helper]
B --> C[globalThis document]
C --> D[readySnapshot]
```

## The four tests
Lines: 46-75

The first test checks the output starts with the doctype, keeps the heading text, and contains neither mark. The control test checks that the live canvas still has its ready attribute, proving the snapshot worked on a clone. The third test checks that the portal root gets data-orb-prerendered. The last test, a control, checks that a page without a portal root is written without that mark.

```mermaid
sequenceDiagram
participant T as Test
participant P as page
participant S as readySnapshot
T->>P: build fake document
T->>S: call
S-->>T: html string
T->>T: expect marks absent
```

## How the crate uses it
Lines: 75-75

It guards the contract that prerender.mjs relies on when it writes each route's HTML.
