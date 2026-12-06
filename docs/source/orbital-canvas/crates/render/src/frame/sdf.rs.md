## What this file is for
Lines: 1-19
This file is the SDF pass of the frame painter. It draws rounded rects, capsules, arcs, polygons, stars and ellipses as instanced quads, and the fragment stage evaluates each shape's signed distance. The instances ride one uniform array, so the pass needs no compute and no storage buffers, which lets it run on WebGL2. A shape's fill is the program's shade function, used for 2D materials.

The imports bring in DrawCommand, SdfKind, SdfMaterial and Vec2 from orbital_canvas_base, plus helpers to check and assemble material WGSL. Constants fix the layout: MAX_INSTANCES is 64, FIELDS is 12 vec4 slots per shape and HEADER_FLOATS is 8. A const item with assert checks at compile time that 64 times 12 is 768, so a change to one constant cannot silently break the shader's array size.

## Packing a shape into an instance
Lines: 20-87
SdfInstance is a tuple struct wrapping an array of 12 slots of four floats, with Debug, Copy, Clone and PartialEq derived. The function from_command takes a DrawCommand reference and returns an Option. A let else pattern destructures the Sdf variant and returns None for any other variant, which is the idiomatic early exit.

A match on SdfKind turns the shape into a float code. Optional stroke and shadow values are unpacked with match on Option, falling back to zeros. Material parameters, at most eight, are copied into two slots with take. All of it is laid out into a twelve slot array, and the return value pairs the instance with an optional borrowed SdfMaterial, so the borrow lives as long as the command.

```mermaid
flowchart LR
A[DrawCommand Sdf] --> B[from_command]
B --> C[SdfInstance]
B --> D[SdfMaterial]
```

## Blended pairs and batching
Lines: 88-141
The function from_blend handles the SdfBlend command, which holds two boxed commands and a radius. It builds both instances, writes the radius into slot 11 of the lead and marks the partner in the same slot, so the partner's own quad is not drawn. The question mark operator on an Option returns None if either inner command is not an Sdf.

The private leads_pair checks that radius slot. The function batches splits a slice of instances into sub-slices of at most MAX_INSTANCES and steps the end back by one when the cut would fall between a lead and its partner. It returns slices that borrow the input, tied by an elided lifetime. The function pipeline_key hashes the material's WGSL with DefaultHasher into a u64, and a missing WGSL maps to PLAIN_KEY.

## Pipelines and the pass
Lines: 142-223
The function build_pipeline creates a shader module from WGSL source and a render pipeline with entry points vs_main and the named fragment function, no vertex buffers, a triangle list and a given blend state. The struct SdfPass owns the bind group layouts, the pipeline layout, a map from key to RenderPipeline, an optional pair of backdrop pipelines, a sampler, a one texel empty view and a pool of uniform buffers with bind groups.

The function backdrop_blends returns two blend states. The cut state uses zero and one minus source alpha factors to clear the frame where the shape covers. The add state uses one and one to add the blurred frame.

```mermaid
classDiagram
SdfPass --> RenderPipeline : pipelines
SdfPass --> BindGroup : pool
SdfPass --> Sampler : sampler
```

## Constructing and using the pass
Lines: 224-410
The method new builds a uniform layout for the vertex and fragment stages and an aux layout with two filterable textures and a sampler. It compiles the plain pipeline with alpha blending, creates a linear sampler and a one texel empty texture. The method aux_group builds a bind group of the backdrop and the first render target, each replaced by the empty view when absent, using unwrap_or.

The method ensure_backdrop builds the two backdrop pipelines once. The method ensure compiles a material pipeline once per key. It returns Result with a String error, runs check_material, and inserts into the map. The method begin_frame drains pooled buffers the last frame did not use and destroys them, so the pool shrinks to the frame's needs.

## Writing a frame's instances
Lines: 411-470
The method bind_group writes the header floats, which are packet size, time in seconds, pointer presence and position, and scroll, followed by the held instances. Only the shapes present are written. If the pool has no spare entry it creates a uniform buffer and bind group, then it writes with queue write_buffer using bytemuck cast_slice to view floats as bytes, and returns a clone of the bind group, which is a cheap handle copy.

## Tests and how the crate uses them
Lines: 471-570
Tests check that the plain module passes the portable WGSL check and that a source without shade fails with a message naming shade. They check that a blend packs the radius and the marker, that batches never split a pair, and that keys are stable. Each has a control assertion that proves the check is not vacuous.

The renderer module, defined elsewhere, owns an SdfPass, converts commands with from_command and from_blend, batches them and draws each batch with one bind group.
