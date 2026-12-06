## What this file is for
Lines: 1-19
This module implements the glow pass of the 3D renderer. It imitates the canvas shadowBlur effect for a flat shape. Each glowing mesh gets a tile in a per-frame atlas texture, covering the mesh plus three sigmas of padding in its local XY plane. Coverage is drawn there, blurred along x and then y with its own Gaussian sigma, and the lit pass later draws the tile as a quad in the glow color.

The file begins with constants. FORMAT is an 8-bit RGBA format that stores coverage in alpha. DENSITY is taken from a constant in the base crate's projector module. MAX_TILE_TEXELS, MAX_SIGMA_TEXELS, GUTTER, ATLAS_SIDE and UNIFORM_STRIDE bound the tile size, the blur width, the gap between tiles, the atlas edge that fits the WebGL2 limit, and the spacing of uniform slots.

## Tiles and planning errors
Lines: 20-104
Tile is a Copy struct holding a local rectangle, the texel rectangle in the atlas, and a sigma in texels. Its uv method divides by the atlas size, using the array map method to convert integers to floats.

GlowError is an enum deriving thiserror::Error, so each variant gets a Display message from its error attribute. Invalid carries a glow index and a reason string, and Full carries a count. The message for Full interpolates the ATLAS_SIDE constant directly in the attribute.

The function plan takes a slice of pairs, each a borrowed MeshData and a sigma, and returns a Result of tiles plus the atlas size. For each glow it rejects a sigma that is not finite and positive, scans positions for the minimum and maximum along two axes, and rejects an empty mesh. It pads by three sigmas, picks a density that is the smallest of three limits, rounds the tile to whole texels, and recomputes the rectangle around the same center. It then packs tiles in shelves, moving to a new row when the width is exceeded, using tuple assignment to reset three variables at once.

```mermaid
flowchart LR
A[MeshData and sigma] --> B[plan]
B --> C[Tile list]
B --> D[GlowError]
C --> E[Atlas size]
```

## The GlowPass and its pipelines
Lines: 105-231
TileUniform is a repr(C) struct deriving bytemuck Pod and Zeroable so it can be written as bytes. Atlas holds the size and two textures, the result and an across texture for the intermediate blur.

GlowPass is the long-lived struct. It keeps two render pipelines, two bind group layouts, a uniform buffer, a capacity counter, and an optional Atlas. Using Option for the atlas expresses that nothing exists until the first frame needs one.

GlowPass::new takes the device and a vertex buffer layout with a static lifetime, meaning it owns no borrowed data. It compiles glow.wgsl, included at compile time, creates a tile layout with a dynamic-offset uniform and a source layout for a non-filterable texture, and defines a local closure named pipeline that builds a render pipeline from a label, layouts and entry points. The closure is called twice, once for coverage with a vertex buffer and once for blur without one.

## Encoding a frame
Lines: 232-357
The method encode takes a mutable borrow of self, a device, queue and encoder, the atlas size, the tiles and, for each tile, a triple of vertex buffer, index buffer and index count. It returns a reference to the result texture, with its lifetime tied to the borrow of self.

First it grows the atlas if the existing one is too small, creating two textures through a closure. It then grows the uniform buffer to the next power of two when needed, and fills a byte vector with three uniform slots per tile: one for coverage and one for each blur direction. The expression pass equals two cast to a float flags the second direction.

A coverage pass draws each tile's mesh into its viewport and scissor rectangle with a dynamic offset. Then a loop over an array of from and to view pairs, enumerated, runs two blur passes that ping-pong between the textures. The final result is the first texture, returned as a reference.

```mermaid
sequenceDiagram
participant F as Frame
participant G as GlowPass
participant A as Atlas
F->>G: encode tiles
G->>A: draw coverage
G->>A: blur across
G->>A: blur down
G-->>F: result texture
```

## Helper and accessor
Lines: 358-387
The method atlas_size returns an Option of the current size by mapping over the stored atlas. The private function begin starts a render pass that clears its target, with a lifetime parameter showing the returned pass borrows the encoder and the view.

## Tests and how the crate uses it
Lines: 388-453
The tests module builds a square mesh helper. The first test checks a tile covers the mesh padded by three sigmas at the density limit and that the atlas equals the tile size. The second checks that a wide blur coarsens its tile within the sigma and size caps, and that no two tiles overlap, by comparing rectangles pairwise. The third is a control that an empty mesh or a zero sigma is refused, using the matches macro against the error variants.

The render module in the same folder owns a GlowPass, calls plan to lay out tiles, calls encode before the lit pass, and then samples the returned texture. The shader file glow.wgsl, the MeshData type and MeshInstance glow field come from the base crate or sibling files and are not defined here.
