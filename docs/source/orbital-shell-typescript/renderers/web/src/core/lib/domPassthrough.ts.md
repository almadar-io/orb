## What this file is for
Lines: 1-22
This file holds one function, domPassthrough, which picks the attributes a layout or text component may forward to its DOM element. The runtime renderer spreads schema props onto components, so without a filter arbitrary props would reach the DOM. The allowed set is aria and data attributes plus role, id, lang, dir and tabIndex.

DomPassthrough is a type alias for a Record from string to string, number, boolean or undefined, which describes valid attribute values. GLOBAL_ATTRIBUTES is a Set of the five global names, giving constant time membership checks.

domPassthrough takes props typed as object, iterates Object.entries with a for of loop and array destructuring, and keeps an entry when its key starts with aria- or data- or is in the set. It also checks the value type with typeof tests, so functions and objects are dropped. The result is built in a local mutable object and returned.

```mermaid
flowchart LR
A[props] --> B[domPassthrough]
B --> C[DomPassthrough]
D[GLOBAL_ATTRIBUTES] --> B
```

Layout and text atoms elsewhere call it and spread the result onto their element, and the core index re-exports it.
