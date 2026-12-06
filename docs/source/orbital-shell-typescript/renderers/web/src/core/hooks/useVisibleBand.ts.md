## What this file is for
Lines: 1-19
This file defines a React hook, useVisibleBand, that measures which vertical slice of an element the viewer can actually see. It exists for contained overlays such as a dialog inside a preview frame that has grown as tall as its content, so the dialog can open where the viewer is looking.

The file imports useLayoutEffect, useState and the RefObject type. CLIPS is a Set of the four overflow values that clip content: auto, scroll, hidden and clip. VisibleBand is an interface with top and height in the element's own coordinates.

```mermaid
flowchart LR
A[CLIPS set] --> B[measure]
B --> C[VisibleBand]
D[useVisibleBand] --> B
```

## The hook
Lines: 19-52
useVisibleBand takes a ref and an enabled flag and returns a VisibleBand or null. State holds the band, initially null. The effect uses useLayoutEffect rather than useEffect so the measurement happens before the browser paints, which avoids a visible jump.

If the hook is disabled or window is undefined (server rendering), it sets null and returns. Otherwise it defines measure, a closure. It reads the element's rectangle, starts with the window's height as the clip range, then walks each parent with a for loop and skips any whose computed overflowY is not in CLIPS. For each clipping ancestor it narrows the range with Math.max and Math.min. The band is the intersection of the element with that range, converted to element coordinates and floored at zero height.

setBand receives an updater function that returns the previous object when nothing changed, which makes React bail out of a re-render. This keeps the scroll listener cheap. The scroll listener is registered with the capture flag true, so scrolling inside any nested scroller triggers it. The cleanup function removes both listeners, and the dependency array is the ref and the flag.

## How the crate uses it
Lines: 52-52
The core index re-exports this file. Components that place a modal or popover in a contained frame call it; those callers are defined elsewhere.
