## What this file is for
Lines: 1-36
This is a test module of the frame renderer, a sibling of vector_layers.rs, and it checks that vector commands reach real GPU pixels, that the layer cache behaves, and that text goes through the glyph atlas. Every test begins with a let else that returns when no renderer can be built, so a machine without an adapter skips them.

The imports reuse helpers from svg_sprite_tests, namely draw, px and renderer, plus the VECTOR_LAYER_TARGETS constant from vector_layers and the parent module's names through use super star. Two colour constants, RED and BLUE, and small builders follow: rect makes a closed path out of PathSegment values, packet wraps commands in a sixteen unit square GameRenderPacket using struct update syntax with Default, and filled makes a path with a fill colour.

## Pixels, density and z order
Lines: 37-113
The first tests draw a filled path and read a pixel with px to check it lands at its logical position, and that the outside stays clear as a control. A second test draws at twice the target size and checks logical extents are kept, so density scales the layer. The z order test draws a quad and a path in both orders and expects the later one on top. The clip group test checks that a clip masks both quad and vector children.

Each test pairs an assertion with a control assertion that would fail if the check were vacuous, a habit across the whole file.

```mermaid
flowchart LR
A[packet] --> B[draw]
B --> C[rgba pixels]
C --> D[px asserts]
```

## Authored shapes through the canvas map
Lines: 114-249
These tests build packets from JSON through orbital_canvas_map game_canvas_2d from_props, using the serde_json json macro. They check that a pivot rotates a shape into the expected pixels, that a group scale leaves stroke width in pixels, that a blur softens edges and produces a Blurred command, and that the lighter blend mode adds colour when two shapes overlap. The last one builds a four by four PNG in memory with the image crate and checks a textured triangle samples the authored UVs, red on the left and blue on the right.

## Cache behaviour of layers
Lines: 250-407
These tests use the cfg test observers from vector_layers: vector_layer_count, vector_layer_sizes and vector_layer_bytes. An identical packet reuses one layer and a changed colour adds a second. A guard named _font locks FONT_GENERATION_TEST_LOCK, a static mutex, so a parallel test cannot change the font generation and disturb the key. A run is rasterized into its own box, with a layer at most ten pixels wide for an eight pixel path. A stroke paints past its outline. A change of world size makes a new layer. Twelve slightly shifted runs stay within VECTOR_LAYER_TARGETS times the target size in bytes, which tests the eviction.

```mermaid
stateDiagram-v2
[*] --> Miss
Miss --> Held : rasterize and insert
Held --> Held : same key reused
Held --> Evicted : over byte budget
Evicted --> [*]
```

## Text helpers and atlas comparisons
Lines: 408-622
A block of helpers supports the text tests. word builds a Text command, alpha keeps only the alpha channel with chunks_exact, cpu_alpha rasterizes on the CPU for comparison, gpu_alpha draws on the GPU, and mean_diff, ink_sum and ink_width measure similarity and extent. The test atlas_text_paints_the_same_pixels_as_the_cpu_path demands a small mean difference and similar total ink, with a control where text moved three pixels is far from the atlas pixels. Others check the text colour and z order, that colour runs colour single glyphs, and that Arabic letters are joined, which makes the word narrower than the same letters set apart.

## Glyph atlas caching and whole pixel moves
Lines: 623-900
These tests inspect the glyph pass through glyph_buffers_made and a helper rasterized that reads self.glyphs with map_or. A second frame of the same text makes no new instance buffer and rasterizes no new glyphs, though a longer run makes a larger buffer. A text too large for an atlas page is refused before any glyph bitmap is made. A packet with no height draws nothing and rasterizes nothing, checked by reading the texture back with copy_texture_to_rgba. Tests that install GlyphPass with_limits force a tiny atlas, and show that a full atlas evicts a page and still draws, and that a frame wider than the budget grows the atlas and then trims it back.

A stroke and a text command also draw on the target. A run moved by whole pixels reuses its layer and draws at the new place, while a half pixel move adds another quantized phase, matching the cache key described in vector_layers.rs.

## Clip groups and masks
Lines: 901-1017
The second part begins with helpers clip_group, which wraps a quad in a ClipGroup with a given clip path, and diamond, which builds a diamond path. A rectangle clip on whole pixels draws its box with no mask, which clip_mask_count confirms is zero, while a rectangle edge inside a pixel needs one mask. A path clip mask is cached by shape and not place, so a diamond moved by whole pixels reuses it and a sub-pixel move masks anew. Clip layers are kept across frames, one per group in a frame, so two groups need two layers.

The test about a run moved by a fraction of a pixel shows the phase snapping: a move of 0.1 shares a layer, 0.3 adds at most one more, and 0.35 shares that phase. Another checks the snapped placement stays within an eighth of a pixel of the true edge coverage.

```mermaid
flowchart LR
A[Clip path] --> B{On whole pixels}
B -->|rect| C[No mask]
B -->|other| D[Mask by shape]
D --> E[Cached mask]
```

## Fades, glows and z order
Lines: 1018-1146
Helpers faded and glow build a Faded command and a Shadow command. A blurred path fading over five frames rasterizes its layer once, because opacity is not part of the cache key, and the test also checks the centre alpha follows the opacity. A control shows an unfaded layer is opaque, the fade shares the plain layer, and different content makes a new layer. A faded run keeps z order between quads in both orders.

## Matching the CPU blur
Lines: 1147-1278
The constant GLOW_PX and helpers premultiplied and max_channel_diff compare the GPU glow with the CPU rasterizer, since the two disagree on alpha premultiplication. The function assert_gpu_glow_matches_cpu is shared by two tests, one for a Shadow and one for a Blurred command. It checks that exactly one blurred layer exists, that sample points are within a tolerance, and that a second frame does not blur again. A control test shows a plain path uses no blur pass and a faded shadow shares the blurred layer and halves its alpha.

## Scaled layers and emoji
Lines: 1279-1456
A shadow keeps its z order between paths in one run, because the blur splitting in vector_layers.rs flushes it separately. Scaled layers are rasterized once per scale step: scales from 1.05 to 1.4 share one layer and 1.5 starts the next. A scaled layer lands where its scale puts it, with edges at 3 and 13 for a 1.25 scale about the centre. A layer larger than the target is still rasterized once per step, using what the step's lowest scale shows.

The last test sends text with an emoji to the CPU layer, since no glyph of a text with a colour glyph enters the atlas, and checks several distinct colours are painted. Plain text still goes through the atlas as a control. These tests lean on the cache observers in vector_layers.rs and on helpers in svg_sprite_tests, defined elsewhere.
