## What this file is for
Lines: 1-11
This file renders the infinite-scroll-sentinel pattern, an invisible marker at the end of a list that asks for more rows when it scrolls into view. It is in the atoms tier of the iOS SwiftUI renderers. InfiniteScrollSentinelAtomView holds props and onEvent and reads the theme.

## The body
Lines: 12-30
The body reads isLoading, hasMore (default true) and the loadMoreEvent name. A VStack shows a small ProgressView with the accessibility label Loading while loading. Below it is a clear color with a hairline height. Its onAppear closure does the real work: a guard statement returns unless there is more to load, nothing is loading and an event is named. Then it sends the event with an envelope whose payload comes from the loadMorePayload prop.

The guard makes the event fire once per appearance and never while a load is in progress. Because the list renders lazily, the marker only appears when the user scrolls near the end. The marker is hidden from accessibility and tagged with atomAction. The stack gets full width and vertical padding.

```mermaid
stateDiagram-v2
[*] --> Waiting
Waiting --> Requested : onAppear and hasMore
Requested --> Waiting : isLoading ends
```

## The renderer
Lines: 33-40
InfiniteScrollSentinelRenderer wraps the view in AnyView and CorePatternRegistry stores it under infinite-scroll-sentinel. The kernel owns the data and the loading flag, and this atom only reports that the end was reached.

```mermaid
sequenceDiagram
participant List
participant Sentinel as InfiniteScrollSentinelAtomView
participant Host as onEvent
List->>Sentinel: appears
Sentinel->>Host: loadMoreEvent
```
