## A test for drawable tracks
Lines: 1-23
This file is a test module of the animate module. The mod.rs next to it includes it with a cfg(test) attribute and a mod declaration, so it is compiled only when tests run and it can reach the parent's items. Here it imports the function drawable_track from the parent with use super and the json! macro from serde_json.

It holds one test, marked with the test attribute. The json! macro builds a serde_json Value from JSON-like syntax. The animation has a duration of 1000 milliseconds, no looping, and two keyframes at progress zero and one. Each frame names a width, a fill colour string and a shadow object with a blur.

The assertions call drawable_track with the animation, a time and a property key. At 500 milliseconds the numeric width is halfway, so the result is Some of 1.0. The fill is a string, which cannot be interpolated, so it is held at the earlier frame value. The key shadow.blur uses a dotted path to reach into the nested object, and gives 3.0. At 1500 milliseconds the animation has run past its end and, because it does not loop, it stays at the last frame, width two. The return type is Option<Value>, and assert_eq compares it against Some of a json! value, which works because Value implements PartialEq.

```mermaid
flowchart LR
A[json animation] --> B[drawable_track]
C[time and key] --> B
B --> D[Some value]
```

```mermaid
sequenceDiagram
Test->>drawable_track: animation 500 width
drawable_track->>Test: Some 1.0
Test->>drawable_track: animation 500 fill
drawable_track->>Test: Some held color
```
