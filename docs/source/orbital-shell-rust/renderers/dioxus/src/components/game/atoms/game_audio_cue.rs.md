## What this file is for
Lines: 1-18
This file is the Dioxus renderer for the game-audio-cue pattern. It draws nothing. It exists to keep an audio session in step with its props, so a program can trigger sound effects and music through the UI tree. It lives in the game atoms folder of the Dioxus renderer in the Rust shell.

The imports bring in AudioPlay, AudioProps and AudioSessionHandle from the crate's audio module, which is defined elsewhere, plus the registry, renderer trait and view, the Dioxus prelude, number helpers, Value and Rc. GameAudioCueRenderer is a unit struct. CueProps derives Props, Clone and PartialEq and carries the value, which is the whole props, and the source trait name.

```mermaid
flowchart LR
A[GameAudioCueRenderer] --> B[Cue]
B --> C[AudioPlay]
B --> D[AudioProps]
B --> E[AudioSessionHandle]
```

## The Cue component
Lines: 18-54
Cue creates one AudioSessionHandle for the lifetime of the component with use_hook, wrapped in Rc so the effect closure can share it. The handle's internals are defined in the audio module.

use_effect registers a closure that runs after rendering. Inside, a field closure reads a named key from the props object. Three plans are parsed: a one-shot cue, music and an autostart list. AudioPlay::from_value and list_from_value return a Result, so the three results are put in a tuple and matched. The first arm needs all three to be Ok. The second arm catches any failure, collects the errors with err, flattens the Options, logs each with tracing and returns. This is explicit error handling: a bad plan is logged and the effect stops, with no silent fallback.

When the plans are valid, an AudioProps value is built with the source trait, the cue sequence number, the plans, the muted flag and a volume clamped between zero and one and cast to f32. handle.sync applies it. After registering the effect, mark_dirty is called so that it runs on every render. The comment in the code explains why: props are plain values, so Dioxus does not track them as dependencies. The component returns an empty rsx.

## Renderer impl
Lines: 56-70
The trait impl names the pattern game-audio-cue and mounts Cue with the props and a source trait name. The name is the view's source trait or, if there is none, the view's own trait name, converted to a String with as_deref and unwrap_or. The registry argument is not used. The game registry registers this renderer by name.

```mermaid
sequenceDiagram
participant R as render
participant C as Cue
participant E as effect
participant H as session handle
R->>C: mount with props
C->>E: run after render
E->>H: sync AudioProps
```
