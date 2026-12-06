## What this file is for
Lines: 1-13
This file implements draw-group in the 2D mapper: a group applies a transform, an opacity, a clip and an optional smooth union to the drawables it holds, and the file also computes the bounds of what gets painted. It starts with use super star, so it shares the parent's imports. The entry point paint_group is pub(super) and returns a Result with a CanvasSceneError, so any bad prop turns into an error instead of a panic.

## Walking the children
Lines: 14-62
paint_group needs a position; without it a gap is logged once and the function returns Ok. The position is projected, the screen zero point is found through the to_screen closure, and the animation, if it plays at the current clock, supplies tracks through the animated_number closure: it reads an optional track value and falls back to a default with unwrap_or. Offsets are in tile units and are multiplied by tile width. The rotation combines the rotate field, the third angle of a rotation array, and the animated rotateZ.

The function records where each output list stood before the walk: commands, regions, measured texts, text hits and semantic nodes. Then it calls walk on each child from items. Remembering list lengths and later working on the tail slices is how this module moves just what the group added.

## Target, union and clip
Lines: 63-108
If the group has a target, the regions and text hits are cut back to their starts, collect_target from layer_props folds the commands into a render target, and the function returns. The fold_animations helper re-addresses the animations recorded inside.

A smoothUnion calls blend_group_shapes. Then the clip is read: a non-empty string is parsed as SVG path data, and a parse failure truncates the output, drops the animations that started inside, logs a gap and returns. An object is a rect clip built by rect_clip_segments. When a clip exists, drain removes the group's commands and pushes one ClipGroup that holds them, an example of moving ownership out of a Vec with drain and collect.

## Transform and the Walked record
Lines: 109-153
The origin, translation, scale and opacity are computed, each with the authored value multiplied by the animated one, and the code calls transform_walked with a Walked struct. Walked is a Copy struct of five start indices. A rect clip then cuts the gathered regions to the clip bounds with path_bounds and cut_regions_to.

```mermaid
flowchart LR
A[paint_group] --> B[walk children]
B --> C[blend or clip]
C --> D[transform_walked]
D --> E[cut_regions_to]
```

## Moving everything with the group
Lines: 155-284
transform_walked applies the group transform to the commands from the start index with a function in the base crate. Regions, semantic boxes and text hits are not commands, so the code wraps each rectangle in a placeholder Sprite command, runs the same transform over those carriers, and copies the results back with zip. That reuse means one transformation routine serves every list. For text hits, each line's four corners are carried as a Poly, and after the transform the new bounding box is computed with fold using f32::INFINITY and NEG_INFINITY, and the edges are rescaled. The measured sizes are multiplied by the absolute scale. The allow attribute for clippy too_many_arguments acknowledges the long parameter list.

## Smooth unions and rect clips
Lines: 286-456
blend_group_shapes checks the radius is a finite number above zero and that the output slice matches exactly two Sdf commands, using a slice pattern in matches!. It pops them, checks they are compatible (solid stroke on the first, no stroke or shadow on the second, same opacity and material), and pushes one SdfBlend holding both in Box values. The compatibility check is a match with Err of a static str, mapped to an error with map_err.

rect_clip_segments reads x, y, width, height and a radius that is one number or four. It maps to screen units, limits each radius to half the shorter side, and builds a path of MoveTo, LineTo and CubicTo segments. KAPPA, 0.5522848, is the constant that makes a cubic Bezier approximate a quarter circle.

```mermaid
flowchart LR
A[smoothUnion] --> B[two Sdf shapes]
B --> C[SdfBlend]
D[rect clip] --> E[path segments]
E --> F[ClipGroup]
```

## Region cutting and bounds
Lines: 458-580
cut_regions_to drains regions from an index, drops those fully outside the clip bounds, intersects straddling ones, and keeps rotated ones whole, then extends the vector. commands_bounds returns an Option of Rect: it defines an add closure that grows a running box and a nested function walk_commands that matches on each DrawCommand variant, recursing through blurred, blended and additive commands. A nested fn is used because a closure cannot easily recurse. The last function, fold_animations, shifts animation indexes after a fold and moves the transform origin by the target's zero point. Other files in the module use these helpers: origin.rs calls transform_walked and Walked, and shape.rs calls commands_bounds.
