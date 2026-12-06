## What this file is for
Lines: 1-15

This module parses the props that give a 2D canvas scene its backdrops and render targets. A backdrop is a blurred, tinted view of what lies behind a shape, and a render target is an offscreen surface that a group paints into and that sprites can later read as a texture. The props are draw-shape backdrop, draw-group target, draw-sprite texture written as target:id, and material targets.

The file sits in the map crate under canvas2d, next to the other mappers that turn scene props into a display list. It imports the crate's CanvasSceneError, a colour parser, and the packet types DrawCommand, SdfBackdrop and Vec2 from orbital_canvas_base. It works on serde_json Value nodes, so every function here reads untyped JSON and reports bad input as an error instead of trusting it.

The private helper invalid builds a CanvasSceneError::InvalidProp from a field name and a detail. Its detail parameter is impl Into String, a generic bound that lets callers pass either a string literal or an owned String without converting first.

## Backdrops
Lines: 16-72

has_backdrop is a one-line check that uses Option is_some_and, so a missing key and an explicit JSON null both mean no backdrop.

wrap_backdrop takes the node, the zoom factor and the output command list. It uses let-else to return early with Ok when there is no backdrop, then validates each field. Blur must be a finite number of zero or more, tint must parse as a CSS colour when present, and saturate defaults to 1.0 and must be finite and non-negative. Each check chains Option combinators such as and_then and filter and ends with ok_or_else, which turns a None into a typed error only when it is needed. The question mark operator then returns that error to the caller.

The interesting step is the last one. The mapper has just pushed the shape as a DrawCommand::Sdf, so wrap_backdrop pops it from the end of the vector, matches it with a binding pattern that only accepts the Sdf variant, and pushes a DrawCommand::SdfBackdrop that owns the shape in a Box. The Box is needed because the enum variant contains another DrawCommand, and a recursive type needs a pointer to have a known size. Blur is multiplied by zoom so it lands in canvas pixels.

```mermaid
flowchart LR
A[Shape node] --> B[Check blur]
B --> C[Check tint]
C --> D[Pop Sdf command]
D --> E[Push SdfBackdrop]
```

## Material targets and target groups
Lines: 73-139

material_targets reads the targets list of a material. A missing list gives an empty Vec, a non-array is an error, and each entry must be a non-empty string. The iterator is mapped to Result values and collected, and collect on an iterator of Results stops at the first error and returns it, which is how the whole list is validated in one expression.

collect_target turns the commands a draw-group painted into one DrawCommand::Target. The group painted into the tail of out starting at index start, so the function drains that range with out.drain(start..). Draining moves the elements out of the vector and leaves the earlier commands in place. It reads an id, a width and a height, and the live flag defaults to false.

The inner closure size is a closure that borrows spec and returns a Result. It accepts only whole numbers from 1 up to u32::MAX, so a fractional or negative size is an error. The drained commands are shifted by minus the group origin through transform_group_commands, defined in orbital_canvas_base, so the children sit relative to the group's local origin. Then one Target command carrying the id, size, live flag and children is pushed.

```mermaid
sequenceDiagram
participant M as Mapper
participant C as collect_target
participant O as Output list
M->>C: group spec and start index
C->>O: drain commands from start
C->>C: shift to local origin
C->>O: push Target command
```

## Sprites that read targets, and cycles
Lines: 140-175

target_texture checks that a draw-sprite texture is a string that starts with the TARGET_PREFIX constant from orbital_canvas_base::targets and has a non-empty id after it. It uses strip_prefix and a match guard, and returns the original text so the packet keeps the target:id form.

require_sprite_size loops over the two keys width and height and errors if either is missing, because a target has no source image to take a default size from.

check_target_cycles takes a slice of commands and asks find_cycle in orbital_canvas_base::targets whether any target is read by its own children, directly or through others. The function body lives elsewhere; this file only turns its Option result into a scene error that names the offending id.

## The tests and how the crate uses this file
Lines: 176-548

The test module drives the whole mapper through from_props and from_props_mapped from game_canvas_2d, so these tests check behaviour end to end instead of calling each helper alone. Helper functions scene, shape, map and field build JSON scenes and pull the field name out of an InvalidProp error. Each test pairs the case under test with a control case, for example a shape without a backdrop that must not be wrapped.

The tests cover the defaults of a bare backdrop, malformed backdrops naming the right field, a backdrop that cannot join a smooth union, blur scaling by zoom and by group scale, material targets, target groups painting nothing in the frame and producing no pointer regions, malformed targets, target sprites, cycles, and live targets keeping the scene animating through has_live_material.

The functions are pub(crate), so only the rest of the map crate calls them. The draw-shape, draw-group and draw-sprite mappers elsewhere in the crate call them while building a packet.
