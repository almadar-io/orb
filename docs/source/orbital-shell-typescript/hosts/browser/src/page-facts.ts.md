## What this file is for
Lines: 1-25
This file supports the browser/page-facts effect. It holds the closed set of facts, the argument check, and the page reader the client handler uses. It imports the BrowserPageFacts, PageFactField and RuntimeValue types from the core package.

PAGE_FACT_FIELDS is a readonly array of four strings, hostname, referrer, screenWidth and href, typed as readonly PageFactField[] so the compiler checks each string against the union.

parsePageFactFields takes a RuntimeValue or undefined and returns one of two shapes: an object with fields, or an object with an error string. The return type is a union of two object types, and a caller tests with the in operator or by checking for the key. The function refuses a non-array or empty list, then loops over entries and finds each in the known list with find. An unknown entry yields an error naming the allowed set, and a repeated field yields an error that says it is listed twice. The comments say the call is refused before anything is read.

```mermaid
flowchart LR
A[Requested fields] --> B[parsePageFactFields]
B -->|valid| C[fields]
B -->|invalid| D[error]
```

## Reading the page
Lines: 26-39
readPageFacts takes a readonly list of fields and returns BrowserPageFacts. It begins with a facts object that has available false and empty defaults. If window or document is undefined, as in a non-browser environment, it returns that object, which is how an unavailable page is reported. Otherwise it sets available true and fills only the requested fields in list order: hostname and href from window.location, referrer from document.referrer, and screenWidth from window.screen.width or null using optional chaining and the nullish operator. The comment says a throwing getter rejects, since the function does not catch.

The barrel file of this package re-exports both functions. The client handler for the browser/page-facts effect validates arguments first with parsePageFactFields and reads with readPageFacts, and the kernel owns the effect's definition.

```mermaid
flowchart LR
A[fields] --> B[readPageFacts]
B --> C[window location]
B --> D[document referrer]
B --> E[BrowserPageFacts]
```
