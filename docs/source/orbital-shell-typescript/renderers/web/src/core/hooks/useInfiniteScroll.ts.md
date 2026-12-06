## What this file is for
Lines: 1-23
useInfiniteScroll watches a sentinel element with an IntersectionObserver and calls a function when it comes near the viewport. The header says components route the result through the event bus; the hook itself knows nothing about events. InfiniteScrollSentinel is the atom that uses it.

InfiniteScrollOptions has an optional rootMargin, hasMore and isLoading, each documented. InfiniteScrollResult has one field, sentinelRef, typed React.RefCallback of HTMLElement. A ref callback is a function React calls with the element when it mounts and with null when it unmounts.

## The hook
Lines: 25-68
useInfiniteScroll takes the load function and an options object defaulting to an empty one. Destructuring gives defaults of a 200 pixel margin, more items available and not loading.

A ref holds the observer. Three more refs, callbackRef, hasMoreRef and isLoadingRef, hold the latest function and flags, each reassigned on every render. The observer callback reads those refs, so it always sees fresh values without the observer being rebuilt when they change. This is the usual pattern for avoiding stale closures.

An effect with an empty dependency list returns a cleanup that disconnects the observer on unmount. The disconnect uses optional chaining because the observer may not exist.

sentinelRef is a useCallback depending on rootMargin. When React calls it, it disconnects any earlier observer, returns if the node is null, and otherwise creates a new IntersectionObserver with a callback and the margin option. The callback takes the first entry and calls the load function only when it is intersecting, more items exist and no load is running. The observer then observes the node. Changing the margin yields a new callback identity, so React re-attaches and the observer is rebuilt.

```mermaid
sequenceDiagram
participant R as React
participant H as useInfiniteScroll
participant O as IntersectionObserver
R->>H: sentinelRef node
H->>O: observe node
O->>H: entry isIntersecting
H->>R: onLoadMore called
```
