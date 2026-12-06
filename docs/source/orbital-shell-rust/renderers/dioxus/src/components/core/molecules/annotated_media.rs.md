## What this file is for
Lines: 1-47
This file renders the annotated-media pattern, an image, video or content block with numbered pins on top, mirroring the web AnnotatedMedia component. It sits in the core molecules folder of the Dioxus renderer crate. It uses Rc, an atomic counter for unique video ids, and child_patterns for nested content.

AnnotatedMediaRenderer is a unit struct with a NAME constant. AnnotatedMediaProps carries the props, an owned view and an Element for children. PinSpec holds one pin: an id, optional x, y and time, an optional label, a resolved flag and a display number. round1 rounds to one decimal and clamp keeps a percentage between zero and one hundred.

## Pin styling and video reads
Lines: 48-77
pin_class returns the pin's class string. A resolved pin is muted, an unresolved one is primary, and the active pin gets a ring. The comparison of an Option of a string slice with Some of the id is a plain equality check between Options.

video_number is an async function. It runs a script in the page with document::eval and waits for one f64 sent back with recv. On error it logs with tracing::error and returns None, so a failed read becomes an absent value instead of a crash. An async fn returns a future that does nothing until awaited.

## Reading props and state
Lines: 78-148
The AnnotatedMedia component reads the source, the media type, title, active pin, placement flags and event names. Pins are built by mapping with enumerate, which numbers them from one. use_hook creates a unique video id once per instance from the atomic counter. Two signals hold the mounted frame element, kept in an Rc of MountedData, and the video duration.

Class strings depend on the media kind. Pins with both coordinates are placed on the media, and pins with a time are shown on a timeline only for video. The clones for place and metadata handlers exist because each move closure needs owned values.

```mermaid
flowchart LR
A[props] --> B[pins]
B --> C[placed pins]
B --> D[timed pins]
A --> E[media kind]
```

## Placing a pin
Lines: 149-202
The frame div stores itself in the frame signal through onmounted. Its onclick handler returns early when placement is off. It reads the mounted element with peek, gets the click point, and spawns an async task. The task measures the element with get_client_rect, and for content blocks uses the scroll size so pins match scrolled content. If a width or height is zero it stops.

For video it pauses the player and reads the current time through a script string. Then emit, an alias of emit_event from the renderer module, sends the place event with x and y as percentages of the frame, rounded and clamped, and the time.

```mermaid
sequenceDiagram
participant U as User
participant F as Frame
participant T as Async task
participant K as EventSink
U->>F: click
F->>T: spawn measure
T->>T: client rect and video time
T->>K: place event with x y time
```

## Rendering media and pins
Lines: 203-308
The body is an if chain on the media kind: nested children for content, a video element for video, and an img otherwise. A video reports its duration on loadedmetadata through another script and task, kept only if the number is finite. When placement is on over content, an invisible overlay div captures clicks.

Pins are drawn in a for loop, each a button positioned with percentage left and top and centered with a transform. Each block builds its strings first and ends with rsx. Clicking a pin stops propagation so it does not place another pin, seeks the video when it has a time, and emits the select event with the pin id. When timed pins exist and the duration is known, a timeline bar shows them by their time over the total.

## Registration
Lines: 309-328
The renderer collects child patterns with child_patterns, renders them into one Element, and mounts AnnotatedMedia with cloned props, an owned view and the children. The registry, defined elsewhere, finds it by the pattern name.
