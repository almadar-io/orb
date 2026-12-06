## What this file is for
Lines: 1-23
This tiny file renders the video-embed pattern by delegating to a component. It sits in the core atoms folder of the Dioxus renderer crate. VideoEmbedRenderer is a unit struct, and its DioxusPatternRenderer impl returns "video-embed" from pattern_name.

The render method ignores the entity, the registry and most of the view. It returns an rsx block that mounts VideoAnchor, imported from the video_overlay module defined elsewhere, with a clone of the props and the view's sink. Passing a clone gives the component its own owned copy, which a component needs because props must outlive the call. The sink is the channel for events back to the runtime.

A sibling file, video_frame, registers the same pattern name for the default build, so which body runs depends on build features defined outside this file.

```mermaid
flowchart LR
A[VideoEmbedRenderer] --> B[VideoAnchor]
B --> C[props clone]
B --> D[event sink]
```
