## What this file is for
Lines: 1-20
This file decides what happens when a link is activated. It imports isInertNavStack and the NavStackApi type from the providers folder, where the navigation stack is defined. The inline type modifier marks NavStackApi as type only, so it disappears at compile time.

isAbsoluteHref tests the href with a regular expression: a scheme of a letter followed by letters, digits, plus, dot or dash, then a colon. That matches https and mailto style links that must load outside the app.

followHref has three branches in an if chain. A link starting with a hash looks up the element by id, using decodeURIComponent on the rest, scrolls it into view smoothly and moves focus to it without scrolling again. Optional chaining makes these calls no-ops when the target is missing. An absolute URL, or any link when the nav stack is inert, goes to window.location.assign, a full page load. Anything else calls goTo on the nav stack, which the app handles in place.

```mermaid
flowchart LR
A[followHref] -->|hash| B[scrollIntoView]
A -->|absolute| C[location assign]
A -->|path| D[navStack goTo]
```

Link and button components elsewhere call followHref on click, and the core index re-exports both functions.
