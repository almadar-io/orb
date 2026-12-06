## What this file is for
Lines: 1-20
This file renders the infinite-scroll-sentinel pattern. It is a small marker placed at the end of a list. When it scrolls into view, and more items exist and none are loading, it fires a load-more event once. This is how infinite lists ask the program for the next page.

The visibility helpers are imported only for native builds, through a cfg attribute. SentinelProps derives Props, Clone and PartialEq and carries the pattern's props as a Value plus an optional EventSink, the callback type that sends events to the program.

## The Sentinel component
Lines: 21-67
Sentinel reads isLoading, hasMore, a threshold string with a default of two hundred pixels and the loadMoreEvent name. The payload is read from loadMorePayload and defaults to an empty object.

On native builds, use_visibility gives an id for the element and a snapshot of its position. root_margin converts the threshold text into margins, and intersection computes whether the element is visible within them. is_some_and runs a test on an Option only when it is Some. On other targets visibility is simply false, so nothing fires.

use_hook creates a shared flag in an Rc of RefCell that records whether the event has fired. use_effect runs a closure after rendering. The element is eligible when it is visible, there is more to load and it is not loading. When it becomes eligible and has not fired, the closure sets the flag and calls the sink with the event and payload. When it stops being eligible, the flag is reset, so the next time it can fire again. Calling mark_dirty on the effect makes it run again each render.

```mermaid
stateDiagram-v2
[*] --> Waiting
Waiting --> Fired : visible and idle
Fired --> Waiting : not eligible
```

The rsx output is a div with a one pixel tall marker element that carries the visibility id as a data attribute, and a spinner while loading.

## The renderer
Lines: 68-83
The trait implementation names the pattern infinite-scroll-sentinel and renders the Sentinel component with a clone of the props and the sink from the view. The registry, defined elsewhere, uses it for that name, and list patterns put it after their last item.
