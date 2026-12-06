## What this file is for
Lines: 1-13
infinite_scroll_sentinel.kt defines InfiniteScrollSentinelRenderer, the Compose function for the infinite-scroll-sentinel pattern. It is a marker placed at the end of a list. When it appears and more data is available, it asks the app to load another page. It is in generated.patterns.core under atoms, uses the standard imports and the shared renderer signature.

## Asking for more
Lines: 14-27
The function reads the loadMoreEvent name, the isLoading flag and hasMore, which defaults to true. A LaunchedEffect is keyed on hasMore, loading and the event name, so it runs when the sentinel first enters composition and again whenever one of those values changes. Its block sends the event with eventEnvelope of the props and the loadMorePayload object, but only when hasMore is true, loading is false and the event name is not empty.

The effect fires on composition, not on scroll position. This works because a lazy list only composes an item when it is near the viewport, so composing the sentinel means the user has scrolled to it. When loading ends and the key changes, the effect runs again and requests the next page if one remains.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Requesting : hasMore and not loading
Requesting --> Idle : isLoading true
```

## The visible part
Lines: 28-44
A Box fills the width, adds md padding, a verification tag from almadarActionId and an accessibility label that is the aria-label, or Loading, only while loading and empty otherwise. Content is centered. While loading, a CircularProgressIndicator sized one and a half times the default icon size is drawn in the foreground color with the theme's heavy border width as its stroke.

```mermaid
flowchart LR
A[isLoading] --> B[Spinner]
C[hasMore and not loading] --> D[loadMoreEvent]
```

The registry maps infinite-scroll-sentinel here, and the paging itself is decided by the app's .lolo logic, since this file only emits the event.
