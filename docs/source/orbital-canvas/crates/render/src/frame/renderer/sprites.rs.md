## What this file is for
Lines: 1-18

This child module of the frame renderer manages sprite sheets and SVG rasters on the GPU. They are uploaded once per size, kept while drawn and evicted when stale. MAX_SVG_RASTERS_PER_URL caps how many rasterized sizes one SVG URL may hold, which bounds GPU memory over a long session of zooming. Raster scales are bucketed to quarter octaves by a function in the paint crate, so four sizes span one octave.

## Uploading a sprite
Lines: 20-113

ensure_sprite returns an Option of a tuple of a SpriteKey and a reference to a GpuSprite, so it lends out a borrow of the cache entry. It fetches the asset bytes with the question mark operator, so an asset still in flight yields None. It bumps use_clock and then matches the AssetKind enum.

For a Raster asset, the key has no raster size. If the sprite is cached, it refreshes last_used and returns. Otherwise it decodes with the image crate, chaining with_guessed_format, map_err to turn errors into strings, and and_then, and logs a warning on failure. For an Svg asset it computes an intrinsic size, a bucketed raster size within the device texture limit, and a key holding that size, then rasterizes. Both arms evaluate to a tuple of key, pixels, sheet size and texture size, so the match is an expression that binds four names at once.

The pixels are uploaded with crate::texture::upload_rgba, a bind group is built over the sprite layout, an SVG insert first evicts stale rasters, and the GpuSprite is stored in the HashMap.

```mermaid
flowchart LR
A[asset bytes] --> B[ensure_sprite]
B --> C[decode or rasterize]
C --> D[upload_rgba]
D --> E[GpuSprite]
```

## Upload helpers
Lines: 115-170

upload_rgba_texture uploads straight alpha RGBA8 as a sampled texture. upload_rgba wraps it in a GpuSprite through sprite_from_texture, which creates the view and bind group. These take a shared reference to self, because they only read device and queue.

## Eviction
Lines: 172-215

evict_stale_svg_rasters loops while the URL holds the maximum number of rasters. It counts matching keys with filter and count, finds the least recently used victim not requested by the in progress frame with min_by_key, clones its key and calls drop_sprite. A None victim ends the loop, so a frame can temporarily exceed the cap. drop_sprite removes the entry and destroys the texture because the web backend frees nothing on drop. svg_texture_sizes exists only in tests. The parent module, defined elsewhere, calls ensure_sprite for Sprite and TexturedTriangle commands and the upload helpers for vector layers.
