## What this file is for
Lines: 1-25

This child module of the frame renderer implements clip groups. A group is painted into a layer and drawn over its clip's box, through a coverage mask unless the clip is a rectangle on whole pixels. It imports the parent's names with use super::star.

ClipLayer holds a key of width, height and format, a texture and the frame that last used it. ClipMask holds a texture, its view and a used_in frame. Both are pub(super). The constants CLIP_MASK_FRAMES and WHOLE_CLIP_TARGETS set how long masks are kept and when a mask covers the whole clip box.

## Pruning and layer reuse
Lines: 27-77

prune_clip_surfaces uses retain on a Vec of layers and a HashMap of masks. The closure returns whether to keep each item, and destroys the texture of the ones dropped, because the web backend frees nothing on drop. clip_layer returns a clone of an existing layer with the same key that this frame has not used, else creates a texture and pushes a new ClipLayer. Cloning a wgpu Texture clones a handle.

## Drawing a masked group
Lines: 79-244

masked_group_draw returns Option of Draw. It checks device limits, computes pixel bounds of the clip path with path_bounds, clamps them to the target, and returns None for an empty box. It builds a child GameRenderPacket with struct update syntax, which fills the remaining fields from Default, and renders the group into the layer with render_packet_to_texture.

If axis_rect says the clip is an axis aligned rectangle on whole pixels, it returns Draw::TargetSprite with a plain sprite bind group. Otherwise it decides whether the mask covers the whole clip box or only the visible part, hashes the shape relative to its box so a scrolled clip reuses the mask, rasterizes the mask on a cache miss, and stores a ClipMask in the HashMap. It then writes mask coordinates into the vertex colour of each vertex, since the masked shader reads them from there, and returns Draw::MaskedSprite.

```mermaid
stateDiagram-v2
[*] --> Bounds
Bounds --> Layer : box visible
Layer --> Exact : whole pixel rect
Layer --> Mask : any other clip
Exact --> [*]
Mask --> [*]
```

## Test helpers and use
Lines: 246-257

Two cfg test methods report how many masks and layers are cached. The renderer in the parent, defined elsewhere, calls masked_group_draw for clipped groups and prune_clip_surfaces at the start of a frame.
