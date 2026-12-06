## What this file is for
Lines: 1-33
InfiniteScrollSentinel is an invisible marker placed at the end of a list. When it nears the viewport it fires a load-more event through the event bus. It builds on the useInfiniteScroll hook, which wraps IntersectionObserver.

The props extend A11yProps. loadMoreEvent is an EventKey, a core type naming an event. loadMorePayload is an EventPayload with a payloadFor tag tying it to the event. isLoading, hasMore and threshold control the behavior, and threshold is passed as the observer's root margin.

## The component
Lines: 35-67
The component is a React.FC with defaults: not loading, more items available and a 200 pixel margin. useEventBus returns the bus. onLoadMore is a useCallback that emits the string UI colon loadMoreEvent with the payload, using nullish coalescing to send an empty object when none exists.

useInfiniteScroll takes that callback and an options object and returns a sentinelRef. A ref callback or object attached to an element lets the hook observe that node. The returned markup is a centered Box that holds a one pixel tall hidden Box carrying the ref and, while loading, a small Spinner. The conditional uses the and operator in JSX.

```mermaid
sequenceDiagram
participant S as sentinel Box
participant H as useInfiniteScroll
participant B as eventBus
S->>H: enters view
H->>B: onLoadMore emits UI event
```

Lists elsewhere in the crate place this atom after their rows. The hook and the bus are defined in other files.
