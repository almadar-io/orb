## What this file is for
Lines: 1-84

This is the root module of the frame renderer, the shared device painter. It draws one GameRenderPacket into any target texture of a wgpu device the host owns. It imports DrawCommand, GameRenderPacket, Rect and Vec2 from the base crate, Arc for shared ownership, and the wgpu DeviceExt trait.

DeviceResources is a public struct bundling the adapter, an Arc of the device, an Arc of the queue and a surface format. Arc is an atomically reference counted pointer, so the device can be shared across owners. SpriteKey derives Clone, Debug, PartialEq, Eq and Hash so it can key a HashMap; it is a URL plus an optional rasterized size. GpuSprite holds an uploaded texture, its bind group and a last_used stamp for eviction.

Draw is a private enum with one variant per resolved draw of a frame: Quads, Particles, Sprite, MaskedSprite, SdfRun, Sdf, Backdrop, TargetSprite, GlyphRun and Glyphs. Variants carry different data, which is what makes an enum a sum type. The Backdrop variant holds a Box of BackdropDraw, boxed to keep the enum small.

```mermaid
classDiagram
Draw <|-- Quads
Draw <|-- Sprite
Draw <|-- Sdf
Draw <|-- Backdrop
Draw <|-- Glyphs
Draw <|-- 5 more variants
```

## The renderer struct and constructor
Lines: 86-227

SharedDeviceRenderer owns the device and queue as Arcs, one render pipeline per kind of draw, a sprite cache, counters and lazily created passes held as Option fields: scene3d, particles, sdf, glyphs, blur. Lazy Options mean the cost of a pass is paid only when a packet needs it. Fields like transient and glyph_buffers sit behind a Mutex, and glyph_buffers_made is an AtomicU64, so helper methods can update them through a shared reference. Fields gated by cfg test exist only in test builds.

SharedDeviceRenderer::new builds all pipelines through functions from the pipelines child module, such as build_pipeline and textured_pipeline, with different blend states: additive, alpha and premultiplied alpha. It logs creation with tracing info and builds the struct, filling many fields with Default.

## Helpers and the public surface
Lines: 229-307

keep, transient_len and release_transient manage the transient buffers made for one frame. Each locks the mutex and recovers from poisoning with PoisonError::into_inner. release_transient drains the buffers after a mark and destroys them, since the web backend never frees on drop. device and queue return references. render_packet_to_rgba_async is an async function: it makes an Rgba8Unorm texture, renders into it and awaits a readback, returning the crate's Result. take_scene3d_error uses Option take to report an error once.

## Rendering one packet, part one: resolving commands
Lines: 309-535

render_packet_to_texture is the heart of the file and returns a bool for whether anything was drawn. It first handles a zero size packet by recursing with an empty copy built with struct update syntax. At depth zero it starts a frame: bumps counters, prunes caches and calls begin_frame on the glyph pass, targets and SDF pass. render_depth counts nesting because clipped groups render child packets into layers through this same method.

If any command is an SdfBackdrop, then on a bool is used to lazily fetch a layer set, and rendering goes into an internal frame texture instead of the host target. Scene3D commands are encoded first. The code then resolves every command into a draws vector before opening a pass, because uploads need mutable borrows while the pass borrows self immutably. Commands are walked with a peekable iterator, so consecutive Faded groups with equal settings merge. quad_batch and vector_run accumulate neighbours, and std::mem::take moves a batch out leaving an empty Vec.

```mermaid
flowchart LR
A[packet commands] --> B[draw list]
B --> C[finalize_sdf]
C --> D[finalize_glyphs]
D --> E[render passes]
```

## Rendering one packet, part two: the match on commands
Lines: 536-740

The match handles each DrawCommand variant: Clear sets the clear colour, Quad pushes into the batch, Particles asks ParticlePass::prepare and logs an error on Err, Sdf and SdfBlend create SdfRun draws, SdfBackdrop calls backdrop_draw, Target calls paint_target, plain Text tries atlas_text and falls back to vector_run, and vector commands such as Path and Line wait in vector_run. AdditiveGroup and ClipGroup call helpers from child modules.

TexturedTriangle and Sprite compute a device scale, ask ensure_sprite for a cached texture, and push a Sprite draw. A sprite whose texture starts with the target prefix reads from the TargetStore. let else with continue skips assets still loading. A final arm ignores other variants. After the loop the remaining runs are flushed and the draws pass through finalize_sdf and finalize_glyphs.

## Encoding passes and backdrop segments
Lines: 743-915

The draw list is split at Draw::Backdrop items, found with position and map_or. For each segment a render pass starts with a Clear load op for the first segment and Load afterwards or after 3D. A match over Draw sets pipelines, bind groups and vertex buffers and issues draws. Quads and sprites create vertex buffers with create_buffer_init and register them through keep. Variants resolved earlier are matched as empty arms, which keeps the match exhaustive without a wildcard.

Between segments encode_backdrop runs, since a backdrop blur needs the frame so far. At the end, if a layer set exists, the blur pass blits the internal frame into the host's target. The encoder is submitted, the transient buffers released and the depth decremented.

```mermaid
stateDiagram-v2
[*] --> Segment
Segment --> Backdrop : Backdrop draw
Backdrop --> Segment : blur encoded
Segment --> Blit : no more draws
Blit --> [*]
```

## Module wiring
Lines: 918-947

The file re-exports copy_texture_to_rgba and declares the child modules: backdrops, blur_layers, clip, glyphs, pipelines, sdf_draws, sprites, targets, vector_layers and vertices. Glob imports bring in their items, with pipelines re-exported pub(crate). Several test modules are included only under cfg test. The rest of the crate, defined elsewhere, uses SharedDeviceRenderer as the entry point for host canvases.
