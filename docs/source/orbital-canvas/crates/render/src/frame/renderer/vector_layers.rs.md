## What this file is for
Lines: 1-19
This file rasterizes runs of vector commands on the CPU and draws each run as one layer texture, cached by what it draws. It is an impl block for SharedDeviceRenderer, split into its own file inside the renderer module, and it pulls the parent's names in with use super star.

Four constants tune the cache. VECTOR_LAYER_PREFIX marks cache keys that are never fetchable URLs. VECTOR_LAYER_TARGETS says the cache holds three target sizes in bytes before eviction. WHOLE_RUN_TARGETS lets a run be rasterized whole while it is at most two targets in area. PHASE_STEPS snaps sub-pixel phase to quarter pixels, so a run drifting by fractions of a pixel reuses a few cached layers.

## Flushing a run
Lines: 20-87
Three thin methods chain: flush_vector_run calls flush_vector_run_with_blend, which calls flush_vector_run_faded with opacity one. The real work is in the last one, which takes the run by mutable reference and empties it with std mem take. That call swaps in an empty Vec and gives the commands by value, a way to move out of a borrow.

If the run has several commands and any of them is a blur, the run is split. Each blur is flushed alone and the commands between blurs are flushed as segments, by recursive calls. A blur needs its own layer, so it cannot share a raster with plain paths.

```mermaid
flowchart LR
A[flush_vector_run] --> B[with_blend]
B --> C[faded]
C --> D[blur split]
D --> C
```

## Choosing the layer box
Lines: 88-139
The code reads the target size, checks the device's texture limit and logs a tracing warning if exceeded, then computes the scale from the packet size. A match on run_bounds returns an enum RunBounds: Empty returns, Anywhere takes the whole target, and Box gives a rectangle. For a box, a closure named snap rounds the origin to the phase step and the box is expanded to whole pixels. If it fits within the limits and area budget, the whole box is used, otherwise it is clamped to the target. Runs entirely off screen return early.

The tuple of four i64 values gives the pixel box. The layer size, its origin in packet units and the reduced origin used for hashing follow from it.

## The cache key and the upload
Lines: 140-217
The key comes from hashing the scale bits, then the font generation if any command uses text, then the asset generation if any uses an image pattern, then the commands relative to the box origin via hash_commands_from. A failure is logged and the run is skipped. The format produces a string key with a sixteen digit hex hash, wrapped in a SpriteKey with the raster size.

The renderer's use_clock stamps last_used. On a hit, the stamp is refreshed. On a miss, a lone blur uses blurred_layer, and anything else goes through rasterize_box, which returns an Option, and upload_rgba. A missing result is logged and skipped. After insertion, evict_stale_vector_layers runs with a byte budget. Finally sprite_vertices builds the quad and a Draw Sprite is pushed with its key, vertices, additive flag and tinted false.

```mermaid
sequenceDiagram
participant R as Renderer
participant C as Sprite cache
participant P as Paint crate
R->>C: look up key
C->>R: miss
R->>P: rasterize_box
P->>R: rgba pixels
R->>C: insert sprite
```

## Placed layers
Lines: 218-399
The method flush_placed_layer draws a layer scaled about an origin and moved by an offset, the placement of a Faded command. It rasterizes at the top of a scale step, a factor of the square root of two wide, and draws at its true scale on the GPU, so many scales inside a step share one layer. Closures named shift, shown, px and allocatable compute where points land, what is visible, pixel boxes and whether allocation is possible.

The result of held is an Option of an Option: Some of Some is a box, Some of None means nothing is visible, and None means the layer cannot be served, in which case it is baked with placed_commands and flushed as an ordinary run. The remaining code repeats the hash, lookup, raster and sprite steps with the step's scale.

## Eviction and test helpers
Lines: 400-467
The method evict_stale_vector_layers sums the bytes of held vector layers, using a closure that multiplies width, height and four. While over budget it picks the least recently used layer not drawn this frame, found with filter and min_by_key, and calls drop_sprite. If there is no victim it returns.

Four methods marked cfg test expose cache sizes, keys, count and bytes for tests. They compile only in test builds. Other files in the renderer call the flush methods from the packet drawing loop, and the tests in vector_layer_tests.rs use these observers.
