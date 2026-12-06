## What this module is for
Lines: 1-93
This is the animation player of the canvas base crate. The header comment says it plays a packet's animations using the CSS keyframe model: a delay, a number of iterations, per-interval timing functions, and properties that fall back to the rest frame, all evaluated at a time given by the host clock. The packet's draw commands already carry each animated range's rest frame, so reduced motion, an unelapsed delay and a finished animation all draw that frame unchanged.

The imports pull the packet types, serde_json's Value, Cow from the standard library and the TAU constant. There are two kinds of animation here. Packet animations are typed Animation structs inside a GameRenderPacket. Drawable animations are untyped JSON Value objects, authored by the drawable layer, and the small functions at the top inspect them.

The function start_ms returns Result<Option<f64>, String>. The three-way answer matters: no startMs field gives Ok of None, a valid number gives Ok of Some, and a negative or non-finite number gives Err with a message. The filter calls on Option keep only values that pass a check. The function is_scroll_clocked checks whether the clock field is the string scroll. The function plays_on_packet says whether the packet plays the animation per frame, either because it is scroll clocked or because some keyframe carries a d field, which means a path morph.

The constant EPOCH_PACKET_KEYS is an array of three string slices. The function plays_on_epoch_packet decides whether a startMs animation can run on the packet's epoch clock. It uses the let else syntax to return false early, and several closures to check that only known keys appear and that each named key is defined at both progress zero and one. The function plays_at combines the previous checks.

```mermaid
flowchart LR
A[Drawable JSON] --> B[start_ms]
A --> C[is_scroll_clocked]
C --> D[plays_on_packet]
D --> E[plays_on_epoch_packet]
D --> F[plays_at]
```

## Sampling a drawable track
Lines: 95-152
The function drawable_track samples one property of a drawable animation at a time. It returns Option<Value>, and the question mark operator on Option returns None early when the duration or keyframes are missing. It rejects non-finite or non-positive durations and empty keyframe lists. Looping is the default unless the loop field is false.

Local time depends on startMs. With none, local time is the host time. With one and a time of zero or less, there is no local time yet, so progress is one, the end state. Otherwise local time is the time since start, never negative. Progress is the cycle fraction when looping, and the cycle clamped to one when not.

The key can be a dotted path. The code splits it and uses try_fold with Value::get to descend into each keyframe. Frames that define the key are collected as pairs of the at value and a reference to the value, then sorted with sort_by and total_cmp, which gives floats a total order. It then finds the frame at or before progress and the next one after. Numbers are linearly interpolated, building a new serde Number from the float, while other values, such as colours, hold the earlier frame. The cfg(test) mod line at the end brings in the separate test file for this function.

## Easing and animation sampling
Lines: 154-333
The pub(crate) struct Sample holds scale, rotate, opacity, dash offset and the two offsets for one moment. Visibility pub(crate) means other modules in this crate can use it but outside crates cannot.

The function bezier solves a CSS cubic bezier for a given x. It defines a closure at, which captures nothing and evaluates the cubic, then runs 32 steps of bisection to find the parameter whose x matches, and returns the y at that parameter. The impl block for Easing, a type defined in the packet module, adds apply, which clamps the input and matches on the five easing variants, each with the standard CSS control points. Adding methods to a type from another module of the same crate is allowed because inherent impls just need to be in the same crate.

The private function track takes an Animation, a progress, a rest value and a closure bound by impl Fn that reads one property from a keyframe. It collects the keyframes that name the property, sorts them, pads the ends with the rest value so a missing 0 or 1 falls back to the rest frame, finds the surrounding pair using windows(2) and interpolates with the eased fraction.

The impl block for Animation defines epoch_progress and epoch_moving for the epoch clock, time_progress for the host clock with delay and iterations, and progress_at, a match over the AnimationClock enum covering Time, Epoch and Scroll. Scroll maps the offset between from and to into zero to one. The method morph_at blends two morph frames around the progress by calling morph::blend, and sample_progress builds a Sample from six tracks. Two methods marked cfg(test) are only there for the tests.

```mermaid
stateDiagram-v2
[*] --> RestFrame
RestFrame --> Playing : delay elapsed
Playing --> Playing : next iteration
Playing --> RestFrame : iterations done
```

```mermaid
flowchart LR
A[progress_at] --> B[sample_progress]
B --> C[track]
C --> D[Easing apply]
D --> E[bezier]
```

## The Xform helper
Lines: 335-548
Xform is a private Copy struct that holds everything needed to transform draw commands: an origin, a translation, a scale, the sine and cosine of the rotation, an opacity, a dash offset and flags that say whether layers may fade or scale outside the geometry. It is built by Xform::new from an Animation and a Sample, or by Xform::group, which uses radians and does not scale strokes.

The methods are small. The method places says whether a transform can be left outside a command as the placement of a Faded layer. The method moves_only says it only translates. The method point rotates and scales a point around the origin and then adds the translation. The method color multiplies alpha by opacity and clamps. The method stroke rebuilds a Stroke with scaled width and dashes. The method gradient maps linear, radial and conic gradients, matching on the enum and using struct patterns to bind fields. The method segments maps each PathSegment, and for arcs either keeps them as arcs or, when rotated and elliptical, flattens them to line segments, since an arc cannot be rotated. Because Xform is Copy, struct update syntax like Self with opacity one and the rest taken from the old value copies it cheaply.

## Transforming every kind of draw command
Lines: 550-900
The method command is the large match at the heart of the file. It returns a new DrawCommand for each old one and never mutates, so the original packet stays as the rest frame. It first handles a Faded layer: depending on whether the layer already has its own placement and what the transform does, it adjusts the layer's offset, replaces its placement, or bakes the placement into the children and recurses with a transform that no longer fades. Then it handles the case where a plain layered command can be wrapped in a Faded command, and the case where opacity must stay outside commands cached by the vector layer.

After that comes the match proper, with one arm per variant: Path, GradientPath, PatternPath, Blurred, Shadow, AdditiveGroup, ClipGroup, ClippedPath, Line, Text, Quad, Poly, TexturedTriangle, Sprite, SdfBackdrop, SdfBlend and Sdf, continuing past this range. Each arm maps points through point, colours through color and sizes through scale. A Quad becomes a Poly when rotated, since a rectangle with a rotation is no longer axis aligned. Boxed fields use Box::new around a recursive call. The final arm, other, clones any variant not listed.

## Sdf arm and the layer helpers
Lines: 901-1041
The Sdf arm finishes the match. It transforms the centre of the rectangle, scales the width, height and corner radii by the absolute scale, adjusts stroke and shadow, rotates the shadow offset, and adds the rotation, plus a half turn when the scale is negative.

The function is_layer says which commands go through the CPU vector layer, whose cache keys on content, so a fade must stay outside them. It is a match returning a bool, with an or-pattern over several variants and a guard for text with a halo. The public function placed_commands takes any iterator of command references through the generic parameter impl IntoIterator with a lifetime, and bakes a scale and offset into the geometry. The function is_scaled_layer uses the matches! macro. The public function transform_group_commands applies one group transform in place over a mutable slice of commands.

The private function play_range replaces the commands between two indices, following a path of indices through folded commands such as ClipGroup, AdditiveGroup and Target, or through the two shapes of an SdfBlend. It takes a mutable dyn FnMut closure, so the caller can pass any stateful replacement function.

```mermaid
flowchart LR
A[Xform] --> B[command]
B --> C[placed_commands]
B --> D[transform_group_commands]
E[play_range] --> B
```

## Packet methods and how the crate uses them
Lines: 1043-1141
The last impl block adds methods to GameRenderPacket. The method is_animated is true if any animation uses the host clock, and has_animations if there are any at all. The method scrolled takes the packet by value, records the scroll offset and, if it is not zero, shifts every command that is not inside a pinned range up by building an Xform group, so scrolling reuses the same transform code.

The method epoch_live asks whether any animation is still moving on the page's wall clock. The method resolved calls resolved_at, which calls resolved_at_scroll, a chain that adds the epoch and scroll arguments step by step. The final one returns Cow<GameRenderPacket>, a clone-on-write pointer. When there is nothing to animate or motion is off, it returns Cow::Borrowed, avoiding a copy. Otherwise it clones, then for each animation computes progress, builds the Xform, takes the morph outline if any, and calls play_range with a closure that transforms each command. It returns Cow::Owned.

Hosts call resolved at each paint to get the frame to draw, and the mappers use start_ms, plays_on_packet and drawable_track when they translate drawable animations. The file ends with a cfg(test) mod tests line for the large test file.

```mermaid
sequenceDiagram
Host->>resolved: time and motion flag
resolved->>progress_at: clock and scroll
progress_at->>resolved: progress
resolved->>play_range: Xform command
resolved->>Host: Cow packet
```
