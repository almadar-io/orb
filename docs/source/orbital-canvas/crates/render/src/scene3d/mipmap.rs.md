## What this file is for
Lines: 1-31
This module builds mipmap chains on the GPU, copying how three r160 does it under WebGL2: each level is a render pass that box-filters the level above it. The header gives the recipe for callers: create the texture with a full level count and the right usages, upload level 0, call generate on the same encoder, and sample with a linear mipmap filter.

The function mip_level_count computes floor of log2 of the larger side plus one, using leading_zeros on an unsigned integer, which counts zero bits at the top of the number. The max with one avoids a zero size.

MipmapError is an enum deriving thiserror::Error with two variants, one for missing usage flags and one for a wrong texture shape. MipmapGenerator holds an Arc of the device, a shader module, layouts, a sampler and a HashMap of pipelines keyed by texture format. Arc is a reference-counted pointer that lets the generator share the device with other owners.

## Building the generator and pipelines
Lines: 32-110
The constructor takes an Arc of the device by value. It compiles mipmap.wgsl, included at compile time, and creates a layout with a filterable texture at binding 0 and a filtering sampler at binding 1, a pipeline layout, and a linear sampler.

The private method pipeline takes a mutable borrow and a format and uses the entry API of HashMap. The call or_insert_with runs its closure only when the key is missing, so each format compiles its pipeline once and is cached. It destructures references to fields before the closure so the closure borrows the fields instead of the whole self, which avoids a borrow conflict with the mutable map borrow.

```mermaid
flowchart LR
A[MipmapGenerator] --> B[Shader module]
A --> C[Layout and sampler]
A --> D[Pipelines map]
D --> E[One per format]
```

## Generating the levels
Lines: 111-176
The method generate returns a Result of unit or MipmapError. It checks that the texture has both TEXTURE_BINDING and RENDER_ATTACHMENT usage, using the contains method on bitflags and returning the missing flags through set subtraction. It also requires a two-dimensional, single-layer, single-sample texture and returns the Shape error otherwise.

It looks up the pipeline for the format, then defines a closure level_view that creates a view of one mip level. A loop from level one up to the count takes the previous level as the source and the current one as the destination, creates a bind group, begins a render pass that clears and stores, and draws three vertices, a fullscreen triangle. Each level reads the one above, so the order matters.

Because the format decides the pipeline, an sRGB texture is sampled and written in linear light by the hardware, which a test below checks.

```mermaid
sequenceDiagram
participant C as Caller
participant M as MipmapGenerator
participant G as GPU
C->>M: generate texture
M->>M: check usage and shape
M->>G: one pass per level
M-->>C: Ok or MipmapError
```

## Test support helpers
Lines: 177-292
The module test_support is compiled only for tests and is visible to the parent scene3d module through pub(super), a visibility that exposes items to one level up only. Other test files such as the environment tests import from here.

read_level copies a texture level into a buffer. Row bytes must be padded to the copy alignment, so it computes a padded row with div_ceil, submits the encoder, maps the buffer asynchronously with a callback that sends over an mpsc channel, polls the device to wait, receives the result, and strips the padding row by row. Using a channel turns a callback into a blocking result.

f16_to_f32 decodes half floats with bit masks and a match on the exponent covering zero, infinity, NaN and normal numbers. f32_to_f16 encodes values that fit exactly and asserts otherwise. read_rgba16f decodes whole levels with chunks_exact over eight bytes per texel.

## Tests and how the crate uses them
Lines: 293-439
The tests module checks the chain length against known sizes including zero. A helper builds a four by four texture with one white quarter, returning an Option so tests skip when no GPU is present, using let-else.

One test confirms level one collapses the white quarter to one white texel and level two averages to about 64. Another confirms an sRGB texture averages in linear light, giving about 137. A third confirms that a texture lacking render usage is refused with a Usage error naming RENDER_ATTACHMENT. Elsewhere in the crate the renderer uses MipmapGenerator for every sampled texture, and mip_level_count sets the level count at texture creation. The shader file and the shared device type live outside this file.
