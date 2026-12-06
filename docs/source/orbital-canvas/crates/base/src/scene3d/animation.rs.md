## What this file is for
Lines: 1-35
This file checks and samples the keyframe animation that a draw-mesh or draw-group node declares in a 3D scene. The module comment states the rules: one cycle of durationMs, looping unless loop is false, in which case the last values are held. Each track moves linearly between the keyframes that define it, holds its first value before them and its last after, and colours step. Time is the canvas clock, not a per-mesh clock, and the output is meant to match the three host's applyMeshAnimation.

The file imports drawable_track from the animate module, which is defined elsewhere, and the Map and Value types from serde_json. Three public or private constant arrays list the known tracks: TRANSFORM_TRACKS, MATERIAL_TRACKS and COLOR_TRACKS. A fixed-size array type such as [&str; 7] carries its length in the type.

## The error type
Lines: 15-35
AnimationError is a struct with a field name and a reason. It derives Debug, Clone and PartialEq. A Display implementation writes the field, a colon and the reason, and an empty impl of std::error::Error makes it a normal error that can be boxed or passed with the question mark operator. The private helper function error builds one and accepts impl Into of String, so a literal or a formatted String both work.

```mermaid
classDiagram
AnimationError <|-- Display
AnimationError <|-- Error
Animation --> AnimationError : parse fails with
```

## Animation, AnimatedState and parse
Lines: 36-120
Animation wraps the declared JSON Value in a private field, so only this module can build one, and it can only be built through parse. AnimatedState is the result at one moment: offset and rotate arrays of three f64 values, a scale, and Option values for the material tracks, where None means no keyframe sets that track.

Animation::parse takes a Value and a path string for messages and returns a Result. It requires an object, rejects any key other than durationMs, loop and keyframes, requires a finite durationMs above zero, requires loop to be a boolean when present, and requires a non-empty keyframes array, checking each frame. ok_or_else builds the error only when the Option is None, and the question mark operator returns the error early. declares and values let a caller ask which keyframes define a track. frames is a private helper that returns an empty slice when the array is missing, using map_or.

## Keyframes and numbers
Lines: 121-152
keyframe checks one frame object. It needs an at key. Each other key must be a number track or colour track; numbers must be finite, colours must be strings, and anything else is a not a declared keyframe prop error. The path in each message is built with format, so an error reads like a.keyframes[0].at: is required. finite returns the f64 only when as_f64 yields a number that is_finite.

## Sampling
Lines: 153-176
sample takes a reference to an Animation and an elapsed time in milliseconds and returns an AnimatedState. It defines three closures, value, number and text, that call drawable_track for a key. Closures capture the surrounding names by reference. The result uses unwrap_or to give zero offsets and rotations and a scale of one when a track is absent, and it leaves the material tracks as Option.

```mermaid
sequenceDiagram
Caller->>sample: Animation and elapsed ms
sample->>drawable_track: declared and key
drawable_track-->>sample: value or none
sample-->>Caller: AnimatedState
```

## Tests and how the crate uses it
Lines: 177-324
The tests build a bounce animation with unordered keyframes and check looping, play-once holding, first-value holding for rotation and emissive tracks, the identity result without tracks, and the exact error text for unplayable or undeclared input. The expected values are the output of the three host sampler for the same input.

Other parts of the scene3d module, defined elsewhere, read the declared animation when mapping a canvas node into the Scene3D model and apply the sampled offset, rotation, scale and material overrides to meshes.
