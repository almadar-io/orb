## What this file is for
Lines: 1-16
This file paints draw-sprite drawables and the background image of a 2D canvas. A sprite is an image placed by its source frame; the file also remembers images that failed to load so the scene still paints. FAILED_IMAGES is a static OnceLock holding an RwLock around a HashSet of urls. OnceLock gives lazy one-time initialization of a global, and RwLock allows many readers or one writer. skip_failed_image takes the write lock, inserts the url, and logs a warning with tracing::warn only when the insert returned true, so each url is logged once. The expect call panics if the lock was poisoned, which is a choice to treat that as a bug.

## Gathering a sprite and its hit region
Lines: 18-48
paint_sprite_gathering calls paint_sprite and then, for a node that hit_id marks as a pointer region, finds the Sprite command it appended and records a Region with the rectangle, rotation and the wheel, zoom wheel and drag flags. It is the same pattern as the 3D scene file. The loop uses find_map over the new slice of the output vector, starting at the start index.

## Resolving the source rectangle
Lines: 50-193
paint_sprite is a long function in several steps. It needs a position, else it logs a gap once and returns. It parses a tint with sprite_tint. If the node has a texture, it is a render target sprite: tint is refused with an error, the texture name is validated by a function from layer_props in this crate, the size is required, and a Sprite command is pushed directly.

Otherwise the asset url comes from asset.url or from a plain string asset, chained with or_else. A missing url is an error value of the enum variant CanvasSceneError::UnresolvedSprite. Failed images are skipped. A shadow logs a gap, because it needs a GPU blur pass.

The source rectangle follows a stated order: an explicit frame, then an atlas, then the whole image. Within the atlas branch, an animation with a sprite sheet picks a frame by time, a named sprite picks a sub-rectangle, and anything else uses the full image size. When data is still in flight the function returns Ok without painting, which is how it handles a resource that has not arrived. The tuple pattern in if let combines two Options at once. For a plain image, fit cover crops the source with cover_crop. The final Sprite uses contained_in for fit contain, which scales the whole image into the box.

```mermaid
flowchart LR
A[frame] --> D[source rect]
B[atlas] --> D
C[whole image] --> D
D --> E[Sprite command]
```

## Tint and destination rectangle
Lines: 215-270
sprite_tint returns Result of Option: absent or null is None, a string is parsed as a CSS color, and anything unparseable is an error that names the field. sprite_dst computes the on-screen rectangle. Width and height are world units times the tile width; if absent they are the source size on a free board or one tile otherwise. The anchor, parsed by Anchor::parse, picks between top-left, ground and center placement, and the point is mapped through to_screen, a borrowed closure, and scaled by the zoom.

## Background tiles
Lines: 272-363
background_sprites is crate-visible and returns a vector of commands. For a url it first tries an atlas slice: it scales the slice to cover the viewport, centres it, and returns one sprite. Otherwise it tiles the whole image at native size, offsetting the start by the camera with rem_euclid, so the pattern wraps smoothly. The nested while loops push one Sprite per tile until the viewport is filled. Early returns of an empty Vec cover missing urls or sizes.

```mermaid
stateDiagram-v2
[*] --> Url
Url --> AtlasSlice : atlas and sprite named
Url --> Tiles : whole image
AtlasSlice --> [*]
Tiles --> [*]
```

## Tests and how the crate uses the file
Lines: 365-437
The file ends with a test module named fit_tests, compiled only under cfg test. It registers a 400 by 200 PNG as an asset, draws a sprite through from_props, and checks that fit contain keeps the whole source, shrinks it to 100 by 50 and centres it, while a plain sprite stretches to 100 by 100. The mapper's walk_paint calls paint_sprite_gathering for draw-sprite and for each item of a draw-sprite-layer, and the sprite_dst helper is also used by the 3D scene file.
