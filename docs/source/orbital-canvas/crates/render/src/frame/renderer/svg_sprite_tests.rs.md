## What this file is for
Lines: 1-117

This is a test only child module of the frame renderer. It tests sprites on the GPU, mostly SVG sprites: the textured pipeline, density, caching, eviction and tinting. It is also the shared harness for the sibling test modules, which import renderer, fixture, draw and px from here, so those helpers are marked pub(super).

renderer builds a SharedDeviceRenderer on a real wgpu adapter. It creates an Instance, blocks on request_adapter with pollster::block_on, which runs a future to completion on the current thread, and uses the question mark on the Result converted with ok so it returns None when no adapter exists. It then requests a device with downlevel WebGL2 limits raised to the adapter's resolution. fixture writes a file under the temp directory and polls asset_bytes until the asset arrives, panicking after two seconds. draw renders a packet into a texture, asserts it drew, and reads the pixels back. px returns the four bytes of one pixel by index arithmetic.

```mermaid
flowchart LR
A[renderer] --> B[fixture]
B --> C[sprite_packet]
C --> D[draw]
D --> E[px]
```

## SVG drawing and density
Lines: 119-227

The first test draws a half blue SVG and checks the left half is blue and the right half keeps alpha zero. The second builds an SVG with a pattern, a linear gradient and a mask inside a raw string, and checks gradient alpha falls from edge to edge and tile gaps are mostly clear. Raw strings with hash marks let quotes appear inside without escaping.

The density test shows a texture is rasterized at logical size times density: one pixel density yields an 8 pixel texture, and a 24 pixel target yields a bucketed texture of at least 24 and under about 29 pixels, with interior pixels checked exactly because edges are soft.

## Caching and eviction
Lines: 229-302

One test checks that repeat frames hit the cache, using svg_texture_sizes and parse_count from the paint crate to prove the tree was parsed once. A zoom within the same quarter octave bucket reuses the texture, and a genuinely larger draw adds exactly one. The eviction test draws four sizes up to MAX_SVG_RASTERS_PER_URL, shows another URL has its own budget, touches the oldest size, adds a fifth and asserts the least recently used one is the one evicted. It reads the sprites HashMap keys directly, which is possible because the test module is a child of the renderer module. It also shows an evicted size re-rasterizes on demand.

## PNG control and tinting
Lines: 304-379

A control test encodes a PNG in memory with the image crate, writes it through Cursor and checks no SVG raster exists, only one sprite is cached, and a repeat is a cache hit. The tint tests use tinted_packet, which edits the Sprite command through a pattern on first_mut. They check a black half alpha icon painted with a red tint keeps its own alpha, that the untinted control stays black, and that a tint alpha of one half scales the icon alpha. They check the tinted shader's rule that colour comes from the tint and alpha from the texture times the tint alpha.

The file is compiled only under cfg test and is used by the other test modules for its helpers.
