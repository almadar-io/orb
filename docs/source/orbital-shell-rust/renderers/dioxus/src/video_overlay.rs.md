## What this file is for and the data types
Lines: 1-111
This file handles video playback in the native shell. A real video cannot be drawn by the Blitz renderer, so the shell lays a platform web view over the page at the place where a video element was laid out. The file holds the data describing that overlay, the YouTube page that plays in it, the events that come back, and the per-platform glue for Android, iOS and macOS.

The imports at the top bring in Value, a queue type and OnceLock. Many imports are gated with cfg attributes so they exist only for native non-wasm builds.

VideoSource is an enum with two variants, YouTube holding an id and Page holding a URL. from_props returns an Option: the question mark operator returns None when props are not an object, then a match with guards prefers a non empty videoId and otherwise a non empty src. name returns the string inside either variant using an or-pattern in one arm. VideoBounds is a small Copy struct of four floats, and VideoOverlay collects the node id, the source, title, flags, start time and bounds. VideoScriptBridge names the three hosts.

youtube_page builds an HTML page for a YouTube overlay. let else returns None for a page source. The id is encoded as JSON, with the less than sign replaced so a closing script tag in an id cannot break out. A match on the bridge picks the three JavaScript snippets for ready, playing and failed, each posting a message the host understands: a Java object on Android, a webkit message handler on iOS, and an ipc call on desktop. A large format! string with doubled braces for literal braces then builds the page.

```mermaid
flowchart LR
A[VideoSource] --> C[VideoOverlay]
B[VideoBounds] --> C
C --> D[youtube_page]
E[VideoScriptBridge] --> D
```

## Events and the queue
Lines: 113-189
VideoOverlayEvent is an enum with Ready, Playing and Failed variants, and Failed carries an error and a code. authored_dispatch turns an event into the event name and payload that the program declared in its props. For Failed it picks a message prop from the code, such as notFoundMessage for code 100, and falls back to the raw error through unwrap_or. It returns None when the matching event prop, such as readyEvent, is missing or empty.

EVENTS is a static OnceLock holding a Mutex around a VecDeque of node id and event pairs. queue_event locks and pushes, then wakes the layout loop on native builds. drain_events locks and takes everything with drain. Platform threads call queue_event, and the UI thread calls drain_events, so the queue is the hand off between them.

## Android and iOS bridges
Lines: 191-397
The Android part keeps a OnceLock with the Java VM and a global class reference. The no_mangle extern system functions are the Java native methods: nativeInstall stores the VM and class, and nativeVideoEvent reads the Java strings, builds an event by the kind number and queues it. upsert_android attaches the thread and calls a static Java method named upsert with a method signature string and an array of JValue arguments, and remove_android calls remove. Errors turn into strings with map_err.

The iOS part declares extern C functions implemented in Objective-C and exports orbital_native_video_event for the other direction. The unsafe blocks read C strings with CStr::from_ptr after null checks. upsert_ios converts strings with CString::new, which can fail on an inner null byte, and passes raw pointers to the foreign function. unsafe marks the lines where the compiler cannot check the foreign contract.

```mermaid
sequenceDiagram
participant S as sync_layout
participant P as Platform view
participant Q as Event queue
S->>P: upsert overlay
P->>Q: queue_event
S->>Q: drain_events
```

## The macOS desktop overlay
Lines: 399-525
This code exists only on macOS with the research-video feature. DesktopVideoView holds a wry WebView and its overlay. A thread_local RefCell holds a map from node id to view, since web views must stay on the UI thread.

desktop_rect converts bounds to a wry rectangle with rounding. upsert_desktop reuses an existing view when only the bounds changed, and calls set_bounds, otherwise it removes the old view and builds a new one with WebViewBuilder. The ipc handler closure parses a DesktopVideoMessage and queues the matching event. The builder gets html for a YouTube source, or a URL and a page load handler for a page source, and build_as_child puts the view inside the window. remove_desktop drops the entry, which closes the view.

## Anchors and layout sync
Lines: 527-767
This part is native only. VideoEntry keeps the props and sink for each mounted anchor, and thread_local maps record entries and visible overlays. NEXT_VIDEO_ID is an AtomicUsize used to hand out ids. VideoMount wraps an Rc of VideoMountInner, whose Drop impl removes the entry from the map, so unmounting a component cleans up without extra code.

VideoAnchor is a Dioxus component. It creates its mount once with use_hook, records the latest props on each render, reads the accessibility props, and renders a div carrying a data-orbital-video attribute with the id, a 16 by 9 box, and a fallback label when no source exists. The Blitz layout gives that div a real size, and the overlay will be placed on it.

overlay_from_props builds a VideoOverlay from props, with autoplay off unless true and controls on unless false. sync_layout takes the window and a list of positions found after layout. It builds overlays, compares each to the visible one, and calls the platform upsert for changed ones, using cfg gated let statements so each target picks its own function. It removes overlays that no longer appear, then drains the event queue and, for events that match the video's source, calls the sink with the authored dispatch.

```mermaid
flowchart LR
A[VideoAnchor] --> B[VIDEO_ENTRIES]
C[layout positions] --> D[sync_layout]
B --> D
D --> E[platform overlay]
```

## Tests for layout and slot stability
Lines: 769-900
The test module starts with two tests that use a real Blitz document. The first builds a DioxusDocument with a small app that contains a VideoAnchor, adds the stylesheets, resolves layout and checks that the anchor's box is wider than three hundred and taller than one hundred and fifty. It takes a global lock, EVENT_CONVERTER_TEST_LOCK from lib.rs, so tests do not run at the same time. The failure message prints the ancestor chain for debugging.

The second test, for the research-video feature, mounts a program through the shell, sends an event that adds a HUD slot, and checks that the set of video ids is the same before and after, so inserting an authored slot does not remount the video. It then confirms the slot exists.

## Source, queue and page tests
Lines: 901-984
The next tests are plain unit tests. One checks that a videoId beats a src and that each event type produces its declared event name and payload. Another queues events for nodes four and two and checks that they come out in the same order and that a second drain is empty. A third checks that youtube_page escapes a closing script tag in the id and, for all three bridges, contains the same player settings and failure handler.

## Error message test and use by the crate
Lines: 986-1024
The last test checks that Failed events use the authored message for codes 101, 150 and api_unavailable, reading the payload error with a chain of as_object, get and as_str.

The rest of the crate reaches this file through the video embed renderer, which renders VideoAnchor, and through the native shell loop, which calls sync_layout after each layout pass and drain_events on the UI thread.
