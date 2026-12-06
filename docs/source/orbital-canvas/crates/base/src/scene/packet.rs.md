## What this file is for
Lines: 1-55
This file defines the draw-command packet: the typed display list that the shared game renderer consumes. It is mostly data types, with serde attributes that control how each type becomes JSON, plus a few small geometry helpers. Most other files in the canvas base crate, such as the animation player, the morph code and the SVG path parser, import their types from here.

The first type, ParticleSource, is an enum with two variants: Bytes holds packed words inline and Gpu names a live GPU buffer by id and device. The serde attribute tag equal to from makes it an internally tagged enum, so JSON carries a from field naming the variant, and rename_all with kebab-case changes the variant names.

GameRenderPacket is the top-level struct for one frame. It carries a pattern name, the width and height, optional background and asset base URL, an optional camera, the ordered vector of DrawCommand values, optional event names and a frame rate, a list of Animation values, the canvas clock, the pointer position, the scroll offset and the pinned ranges. It derives Debug, Clone, Default, Serialize and Deserialize. Field attributes such as serde default let a missing field take its default value, and skip_serializing_if leaves out an empty vector, which keeps the JSON small. Option fields model values that may be absent.

```mermaid
classDiagram
GameRenderPacket --> DrawCommand : draw_commands
GameRenderPacket --> Animation : animations
GameRenderPacket --> Camera : camera
GameRenderPacket --> Vec2 : pointer
```

## Animation types
Lines: 57-173
Easing is an enum of five CSS timing functions. The attribute default on the Linear variant, together with deriving Default, makes it the default value. Keyframe holds an offset from zero to one and optional properties: scale, rotate, opacity, dash offset and two translations. Because it derives Copy and Default, tests can write a keyframe with struct update syntax and fill the rest from defaults.

Animation describes a CSS style keyframe animation over a range of draw commands, with first and end indices, a path for ranges inside folded groups, duration, delay, optional iterations, easing, an origin, a base rotation, the keyframes, a clock and morph frames. The method folded_under re-addresses the range when a group folds the commands after a start index into a single command. It matches on the first element of the path, taken by first_mut, using guards on the cases: a path whose top index is at or after the start is shifted and the start is inserted in front, and an empty path with a range at or after the start gets a path of one step. This is a match with guards on mutable references.

MorphFrame and MorphContour carry resampled outlines. AnimationClock is an enum with variants Time, Scroll with from and to fields, and Epoch with a start time. The serde tag named kind makes it an internally tagged enum whose data variants carry their fields beside the tag.

```mermaid
stateDiagram-v2
[*] --> Time
Time --> Scroll : clock scroll
Time --> Epoch : startMs set
Scroll --> Time : default
```

## Geometry and text types
Lines: 175-295
Camera is a plain struct with x, y, zoom and rotation. Rect is an axis aligned rectangle with two methods. The method cover_crop returns the centred part of the source with a given aspect ratio, so an image fills its box without stretching. It compares the two aspect ratios and trims either the width or the height, using struct update syntax with two dots and self to copy the other fields. The method contained_in scales the whole source to fit inside an area and centres it, using the smaller of the two scale factors. Both take self by value, which is cheap because Rect is Copy, and both return the input when a size is zero or negative.

Vec2 is a two number vector, and Tile is a grid cell with a row, a column and a kind string. TextFamily is an enum of generic families plus Face, a tuple variant that holds a u16 font id defined in the faces module. TextAlign is another small enum. Two private helper functions, default_text_weight and is_zero_angle, are named in serde attributes elsewhere in the file: one returns 400 as a default, the other lets rotation be skipped when it is zero. ColorRun and Halo are small Copy structs for coloured text ranges and text outlines.

## Strokes, gradients and SDF types
Lines: 297-453
LineCap and LineJoin are enums for stroke ends and corners with a default of Round. Stroke holds a colour as an array of four f32, a width, an optional dash pattern as a vector, a dash offset, a cap and a join. GradientStop is an offset and a colour. Gradient is an enum with Linear, Radial and Conic variants, tagged by kind and renamed to lowercase, each holding its geometry and a vector of stops. FillPattern covers noise and image fills.

The SDF types describe shapes drawn from signed distance functions. SdfKind lists Rect, Capsule, Arc, Polygon and Ellipse. SdfStroke and SdfShadow have fixed length arrays, an array type that lives inline with no heap allocation. SdfMaterial holds a WGSL program as a string with up to eight parameters, flags for live motion, a since value, an optional anchor and the ids of render targets it samples. SdfBackdrop describes a blurred and tinted view of what is behind a shape, with a serde default function default_saturate that returns one. A function default_layer_scale does the same for the scale of a Faded layer.

## PathSegment and DrawCommand
Lines: 455-711
PathSegment is the path operation enum, tagged by op. It has MoveTo, LineTo, Arc with centre, radii and start and end angles in radians, CubicTo with two control points and an end point, and Close. The doc comment says angles follow the screen convention, with zero along plus x and increasing clockwise because y points down.

DrawCommand is the central enum, tagged by kind, and each variant is one drawing primitive. Clear fills the surface. Sprite draws a textured quad with an optional tint. TexturedTriangle draws a skinned triangle. Quad and Poly are solid shapes. Particles draws packed particles from a ParticleSource. Scene3D holds a boxed Scene3D from the scene3d module, since a Box gives a recursive or large type a fixed size on the stack. Line and Text are as described in their comments. Sdf, SdfBlend and SdfBackdrop draw signed distance shapes, with SdfBlend and SdfBackdrop holding Box<DrawCommand>, so the enum can contain itself. Sdf renames its kind field to shape in JSON with a serde rename, because the enum tag already uses kind.

Target paints children into an offscreen texture. Path, GradientPath and PatternPath draw vector paths with different fills. Blurred, Shadow, AdditiveGroup, Faded, ClipGroup and ClippedPath wrap or restrict other commands. TileGrid, Scissor and ResetScissor complete the list. Many fields use serde default so older or shorter JSON still parses.

```mermaid
flowchart LR
A[DrawCommand] --> B[Path variants]
A --> C[Sdf variants]
A --> D[Group variants]
A --> E[Sprite and Text]
A --> F[8 more variants]
```

## Tests and how the crate uses this file
Lines: 713-812
The last module, rect_fit_tests, is compiled only for tests and imports Rect from its parent. A const WIDE rectangle of four hundred by two hundred is used in each test. The tests check that contained_in scales the whole source into a square, a tall box and a wide box and centres it, that an empty source or box returns the box, and that cover_crop trims the source to the aspect of the box and takes it all when the aspect already matches. They compare whole Rect values with assert_eq, which works because Rect derives PartialEq and Debug.

The rest of the crate uses these types everywhere. The animation player reads Animation, Keyframe, AnimationClock and Easing and rewrites DrawCommand values, the morph code works on MorphContour and PathSegment, the SVG path parser produces PathSegment and Rect, and the spring and effects modules work on JSON that is later turned into these commands by mappers defined elsewhere.
