## What this file is for
Lines: 1-16
This file holds one small hook, useContainerWidth, that reports an element's content width and keeps it current. It returns null until the element has mounted. Components use it to choose layouts based on the space they actually have, not the window size.

The imports are useLayoutEffect and useState from React and the RefObject type. The function takes a ref to an HTMLElement or null and returns a number or null. State starts as null. A useLayoutEffect, which runs after render but before paint, reads the ref and returns if the element is missing, then sets the width from clientWidth, so the first measurement lands before the browser draws.

If ResizeObserver does not exist, such as in a test environment, the effect returns early and the first measurement stays. Otherwise it creates an observer whose callback destructures the first entry from its array argument and sets the width from the entry's contentRect, observes the element and returns a cleanup that disconnects the observer.

```mermaid
sequenceDiagram
participant H as useContainerWidth
participant R as ResizeObserver
H->>R: observe element
R-->>H: contentRect width
H->>H: setWidth
```

The dependency array holds only the ref object, so the effect runs once per ref. Layout components elsewhere in the renderer call this hook, and the file is not listed in the hooks barrel shown elsewhere.
