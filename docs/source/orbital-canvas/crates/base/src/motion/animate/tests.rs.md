## What this test file is for
Lines: 1-136
This is the test module for the animate module, brought in by a cfg(test) mod tests line at the end of mod.rs. Because it is a child module, it starts with use super::*, which imports everything the parent has in scope, including private items such as Sample, Xform and the track function. That is why tests in a child module can check internals that the rest of the crate cannot see.

The top of the file builds fixtures. RED is a const colour array. The function pulse returns an Animation with a two second duration, a 600 millisecond delay, infinite iterations, ease-out easing, an origin at seventy by seventy and two keyframes that shrink the scale to 0.3 and the opacity to 0.4 at the start. The Keyframe values use struct update syntax with Keyframe::default, which fills every field not named. The function circle builds a DrawCommand::Path with one full arc and a red stroke, and packet wraps commands and animations in a GameRenderPacket with Default::default for the rest.

The helper unfaded unwraps a Faded layer by calling placed_commands, so tests can read a command's real geometry whether or not the player wrapped it. The helpers radius, alpha and centre then match through the enums, panic with a message when the shape is wrong, and return one number. The function scrolled builds a scroll clocked animation from the pulse, again using struct update syntax.

```mermaid
flowchart LR
A[pulse] --> B[packet]
C[circle] --> B
B --> D[resolved]
D --> E[radius alpha centre]
```

## Scroll clock and rest frame tests
Lines: 138-309
These tests are plain functions marked with the test attribute, each named as a sentence that states the rule it checks. The first four cover the scroll clock. Sampling at scroll 100 to 300 holds the start frame before the range and the end frame after it, interpolates at the middle, and plays backward when scrolling back. A time-clocked animation ignores scroll. A degenerate range, where from equals to, is a step at that offset. Resolving a packet at its own scroll offset translates the animated command and leaves one outside the range alone. The test only_time_clocked_motion_asks_for_frames checks is_animated and has_animations, and that reduced motion returns Cow::Borrowed, using the matches! macro to test an enum variant without caring about its content.

The easing test loops over all five Easing variants in an array, asserting each starts at zero and ends at one, and that ease-out lies above the straight line while ease-in lies below it. Float comparisons use a tolerance because floating point sums are inexact. The delay test shows that sampling before the delay gives None and sampling at the delay gives the first keyframe values. The iteration tests use struct update syntax to copy an animation and change one field, which moves the value, so the original is gone unless the code takes a clone. The rotation test checks that a keyframe rotation replaces the rest frame's rotation, with the result stored as the difference from the base rotation.

```mermaid
stateDiagram-v2
[*] --> Held
Held --> Moving : scroll enters range
Moving --> Moving : scroll inside
Moving --> Held : scroll leaves range
```

## Resolving packets
Lines: 311-540
The test resolving_scales_a_circle_about_the_origin_and_fades_its_stroke builds a packet with one circle and the pulse and checks that at time zero the radius is forty times 0.3, the alpha is 0.4, the arc centre has not moved and the stroke width scaled with the geometry. Later time gives a different radius. Another test shows that with motion off, or with no animations, resolved returns a borrowed packet, and that a delayed animation still shows the rest frame.

The test only_the_animated_range_changes runs three circles with an animation over the middle one. A range past the end of the list is clamped, not a panic, which exercises the min calls in play_range. The dash test mutates a stroke through if let with a mutable borrow, then checks the dash offset moved by half of its travel while the dash pattern and width are untouched. The final test of this part rotates a circle, which stays an arc, and an ellipse, which is flattened into more than eight line segments with the long axis now pointing down. It uses filter_map and fold with f32::max to get the largest vertical extent.

## Text, quad, sprite and sdf transforms
Lines: 542-818
These tests call the public function transform_group_commands directly. The text and line test shows that size, position, alpha and stroke width follow the group scale. The affine test builds a quad, a sprite and a path, applies a translate, a scale of two, a quarter turn and an opacity of one half, then uses let else patterns to destructure the result. A rotated Quad becomes a Poly, the sprite keeps its centre but gets a rotation, and the stroke keeps its width because group strokes are not scaled, with the fade riding outside as a Faded layer.

The Sdf test checks the centre-based scaling of the rectangle, the corner radii, the shadow sigma and the rotation field. The identity transform changes nothing, compared by formatting both sides with the Debug trait. The blend test shows that an SdfBlend scales its radius and transforms both of its boxed shapes. In the entry fixture that follows, the function entry builds an epoch clocked animation with a start time and either infinite or one iteration.

## Epoch animation tests
Lines: 820-895
The test an_epoch_animation_holds_its_first_frame_before_it_starts_and_its_last_after defines a closure, at, that resolves the packet at an epoch time and takes ownership of the result with into_owned, which turns a Cow into an owned value. It checks the first keyframe before the start, the half way point, the last keyframe after the end, the end state when no epoch clock is set, the end state under reduced motion, and wrap around when looping. The second test uses epoch_live to check that a once-only animation is live before and during play but not after, that a loop is always live, and that a paint clock animation is not epoch motion.

```mermaid
stateDiagram-v2
[*] --> BeforeStart
BeforeStart --> Playing : epoch passes start
Playing --> Ended : iterations done
Playing --> Playing : loop wraps
```

## Epoch packet eligibility and folds
Lines: 897-1007
The test a_start_ms_fade_and_slide_plays_on_the_epoch_packet_and_others_stay_with_the_mapper defines a closure that builds a JSON animation and checks plays_on_epoch_packet. A fade and slide with opacity and offsetY at both ends qualifies. A colour track, a key missing at one end, a missing startMs and a zero duration do not. Each negative case has a message that starts with the word control, which names the contrast case.

The helpers clip, stroke_alpha and children wrap and unwrap ClipGroup commands. The folded_under test calls a method on Animation that is not defined in this file, so it lives elsewhere in the crate. It checks that a range inside a fold is re-addressed relative to the fold and the path grows, and that a range before the fold is untouched. The following test plays an epoch fade on one child of a clip group and checks that its sibling stays at rest, using the path field to address the group.

## Nested paths, blends and fades
Lines: 1009-1171
The test a_scroll_animation_under_nested_clips_moves_only_its_own_command uses a two step path through nested clip groups, then compares the animated command and its sibling at scroll zero and at scroll one hundred. Cloning the packet with struct update syntax, scroll set, gives the shifted case. The next test builds an SdfBlend and animates the second shape by pointing the path at the blend.

The helper fade applies transform_group_commands with only an opacity. The helper json converts commands to a serde_json Value so two command trees can be compared structurally. The Shadow tests show that a faded shadow keeps its colours and wraps in a Faded layer, that two fades multiply to 0.25 and that unit opacity wraps nothing. A faded Quad keeps the cheap colour multiply and text wraps in a layer only when it has a halo. The slice patterns such as the single element pattern in square brackets match on the result of as_slice.

## Scaled layers
Lines: 1173-1322
The last tests cover placement. A path moved by five units with half opacity becomes a Faded layer whose inner path is translated and whose colour keeps full alpha. The helper layer_of returns the layer scale, origin, offset and children as a tuple, with a lifetime tied to the borrowed command through elision.

The scale test checks that a scale track stays outside the drawing, so the circle inside the layer is carried at rest and every frame of the scale can share it, while placed_commands still gives the scaled circle. Scrolling a scaled layer keeps it whole and changes only the offset. Rotating it bakes the scale into the geometry, because a rotation cannot ride outside. The final test shows that placed_commands scales a radius and a stroke width about an origin and then applies the offset. Together these tests describe the public behaviour of resolved, resolved_at, placed_commands and transform_group_commands in mod.rs.

```mermaid
flowchart LR
A[Scale track] --> B[Faded layer]
B --> C[scrolled keeps layer]
B --> D[rotation bakes]
B --> E[placed_commands]
```
