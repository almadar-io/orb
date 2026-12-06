## What this file is for
Lines: 1-47

This file defines PullToRefresh, a wrapper that adds the pull-down gesture familiar from mobile apps. It shows a spinner while the user pulls and emits a refresh event on the event bus when the pull passes a threshold. It sits in the web renderer's molecules folder, and the gesture logic itself lives in a hook, usePullToRefresh, imported from the hooks folder and defined elsewhere.

useSafeEventBus wraps useEventBus in a try and catch and falls back to an object with no-op emit, on and once. It lets the component render outside an EventBusProvider, which is error handling by substituting a harmless default.

PullToRefreshProps extends A11yProps. refreshEvent is required and has the type EventKey, refreshPayload is an optional EventPayload tagged for tooling, threshold defaults to 60 pixels in the component, and children are the content to wrap. SAFETY_TIMEOUT_MS is five seconds.

## Behavior and cleanup
Lines: 48-94

The component reads the event bus and a ref for a safety timer. handleRefresh is a useCallback that emits UI: plus the refresh event with the payload or an empty object. The hook usePullToRefresh receives that callback and the threshold and returns pullDistance, isPulling, isRefreshing, containerProps and endRefresh.

The first useEffect handles a safety timeout. When isRefreshing becomes true it starts a timer that calls endRefresh after five seconds, so a host that never answers cannot leave the spinner running forever. The returned function clears the timer. The effect returns nothing on the other branch, which is allowed. A second effect with an empty dependency list clears any timer on unmount.

pullProgress is the pull distance over the threshold, capped at one with Math.min, and showIndicator is true while pulling or refreshing.

```mermaid
stateDiagram-v2
[*] --> isPulling : touch drag down
isPulling --> isRefreshing : pullDistance past threshold
isPulling --> [*] : released early
isRefreshing --> [*] : endRefresh
```

## Rendering and the crate
Lines: 95-145

The root Box is relative and hides overflow. Inside, an absolutely positioned indicator is as tall as the threshold, slides in with translateY and fades by opacity, and has pointerEvents none so it never blocks touches. A Spinner scales and fades with the pull progress, picks a larger size past half way, and spins only while refreshing.

The children are inside a second Box that receives containerProps, the touch handlers from the hook, spread onto it, and it disables text selection while the pull is in progress.

The component is exported by name with a displayName. Which lists or pages wrap themselves in it is defined elsewhere. The file relies on the event bus naming convention, UI: plus an event key, to hand the refresh request to the runtime.

```mermaid
flowchart LR
A[usePullToRefresh] --> B[pullDistance]
A --> C[containerProps]
B --> D[Spinner]
C --> E[Box]
```
