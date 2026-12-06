## What this file is for
Lines: 1-35
This file defines usePullToRefresh, a hook that detects a pull-down gesture on a scrollable container at its top. The header says it returns container props and the pull state, and that components send the result through the event bus; the hook itself calls only a callback given to it.

PullToRefreshOptions has a threshold, default 60 pixels, and a max pull, default 120. PullToRefreshResult has the current pull distance, an isPulling flag, an isRefreshing flag, containerProps to spread on the container and an endRefresh function. containerProps carries three touch handlers and a style of type React.CSSProperties, which the file imports through a default type import of React.

## State and refs
Lines: 37-48
The hook takes the refresh callback and options, destructuring defaults. Three state values drive rendering: pull distance, pulling and refreshing. Two refs, the start Y position and the last scroll top, hold values that do not need a render.

## Touch handlers
Lines: 50-91
onTouchStart reads the container from e.currentTarget, records its scrollTop and, if it is at or above zero, stores the first touch's clientY and sets pulling. The gesture therefore begins only when the container is scrolled to its top.

onTouchMove returns if not pulling or already refreshing. If the container has scrolled down, it resets the distance. Otherwise it measures the drag from the start. For a positive drag it applies resistance: the distance is half the drag, capped at maxPull with Math.min. The resistance makes the content feel heavy, which is a design choice in the code, not a language feature.

onTouchEnd stops pulling. If the distance reached the threshold and no refresh is running, it sets refreshing, holds the distance at the threshold, and calls onRefresh. Otherwise it resets the distance. endRefresh, to be called by the owner when work finishes, clears refreshing and the distance. All are useCallback functions listing their dependencies.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Pulling : touch at top
Pulling --> Refreshing : released past threshold
Pulling --> Idle : released early
Refreshing --> Idle : endRefresh
```

## Container props and the result
Lines: 93-110
containerProps gathers the three handlers and a style. The transform is translateY by the distance when positive, else undefined, and the transition is none while pulling and a 300 millisecond ease-out otherwise, so the content follows the finger and then springs back. The style object is cast with as React.CSSProperties. The hook returns the state values, the props and endRefresh. Components that wrap a list use it elsewhere.
