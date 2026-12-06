## What this file is for
Lines: 1-7
This file is a 28-line hook, useOnScreen, that answers one question: is an element near the viewport and is the browser tab visible. The doc comment says a continuous animation loop pauses on false so off-screen work stops. It imports useEffect, useState and a type-only RefObject from React; the inline type modifier on that import keeps it erased at compile time.

The signature takes a ref to an Element or null and a margin string defaulting to 200px, and returns a boolean.

## Two pieces of state
Lines: 8-9
The hook keeps intersecting and pageVisible, both starting true. Starting true means that before any observation, or where observation is unavailable, the element counts as visible and work is not paused by mistake.

## Watching the element
Lines: 11-17
The first effect reads ref.current. If there is no element, or IntersectionObserver is not defined, as in server rendering or an old browser, it returns without doing anything. Otherwise it builds an IntersectionObserver whose callback destructures the first entry from its array argument and sets intersecting from entry.isIntersecting. The rootMargin option grows the detection box, so the element counts as on screen slightly before it is truly visible. The effect observes the element and returns a cleanup that disconnects the observer.

## Watching the tab
Lines: 19-25
The second effect guards on document being defined, defines update to set pageVisible from document.visibilityState not being hidden, calls it once, and listens for the visibilitychange event, removing the listener on cleanup. It has an empty dependency array, so it runs once per mount.

```mermaid
flowchart LR
A[IntersectionObserver] --> C[useOnScreen]
B[visibilitychange] --> C
C --> D[boolean]
```

## The result
Lines: 27-28
The hook returns intersecting and pageVisible combined with logical and. Animation components elsewhere in the renderer pass a ref and use the boolean to start or stop their loop; those callers are defined elsewhere.
