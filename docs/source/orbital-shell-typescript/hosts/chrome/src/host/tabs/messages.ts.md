## What this file is for
Lines: 1-5
This file holds the Chrome message surface that the two halves of the tab port share. Its header says it is types only, with no runtime imports, so it compiles away completely. It sits in the Chrome host of the TypeScript shell, under the tabs folder, and is imported by the port file that performs tab operations.

The imports are all type imports: JsonValue from the core package, TabCommand and TabFailureKind from the kernel wire module, and TabElement from a sibling executor file defined elsewhere. An import type statement is erased at build time, which keeps this file free of any cycle.

## The Chrome API slices
Lines: 6-28
ChromeTab is an interface whose fields are all optional, because Chrome may leave out an id, url, title, active flag or window id. An interface in TypeScript describes a shape structurally, so any object with these members fits.

ChromeTabsApi and ChromeRuntimeApi declare only the methods the port uses: query, create, remove, update, captureVisibleTab and sendMessage for tabs, and sendMessage plus an onMessage listener registration for the runtime. Narrowing the huge chrome object to a small interface is how the shell lets the extension pass the real chrome object while tests pass fakes. Each method returns a Promise, so the callers use async and await.

```mermaid
classDiagram
ChromeTabsApi --> ChromeTab : returns
ChromeTabsApi --> PageMessage : sends
ChromeRuntimeApi --> PageMessage : carries
ChromeRuntimeApi --> ChromeTab : sender
```

## The page message types
Lines: 29-37
PageMessage is a discriminated union: three object shapes, each with an almadarPage field holding a different string literal, namely ready, command or element. A discriminated union lets a switch or an if on that one field narrow the value to exactly one shape, so the compiler knows which other fields exist.

PageReply is a second union: either an object with a result of JsonValue, or an object with an error carrying a TabFailureKind and a message. Callers tell them apart with the in operator.

## How the crate uses it
Lines: 37-37
The tab port file imports ChromeTabsApi, ChromeRuntimeApi and the message types, and the content-script side answers PageMessage values with PageReply values. Nothing else lives here; the behavior is in other files.
