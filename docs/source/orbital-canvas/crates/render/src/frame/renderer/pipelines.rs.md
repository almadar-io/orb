## What this file is for
Lines: 1-52

This child module of the frame renderer holds the painter's pipelines and their WGSL: coloured quads, sprites, tinted sprites, render target sprites and masked sprites. Everything here is visible to the parent through pub(super) or pub(crate).

Vertex is a repr C struct of a position and a colour that derives Copy, Clone, Debug, Pod and Zeroable from bytemuck. repr C fixes layout and Pod lets a slice of vertices be cast to bytes. Its associated constant LAYOUT is a wgpu VertexBufferLayout with a static lifetime, built entirely from constants: the stride from size_of and two attributes with offsets. An associated const in an impl block belongs to the type and is evaluated at compile time. SHADER_SOURCE is the WGSL for a coloured quad.

```mermaid
flowchart LR
A[Vertex] --> B[SHADER_SOURCE]
B --> C[build_pipeline]
```

## The quad pipeline
Lines: 54-105

build_pipeline compiles the shader, makes an empty pipeline layout with no bind groups, and creates a render pipeline with the vertex layout, alpha blending and triangle list topology. It is shared by the own device canvas and the shared device renderer, as the doc comment says.

## Sprite vertices and shaders
Lines: 107-262

SpriteVertex adds a UV to the position and colour and has its own LAYOUT constant. Four WGSL constants follow. The plain sprite shader multiplies the sampled texel by the colour. The tinted shader keeps the colour's rgb and uses the texture only for alpha. The target sprite shader multiplies by the colour's alpha only, because a render target is premultiplied. The masked shader takes mask coordinates from the vertex colour, samples a content texture and a mask texture, un-premultiplies the content and multiplies alpha by the mask coverage.

## Pipeline builders
Lines: 264-383

textured_pipeline takes a layout, WGSL source and a blend state and builds a render pipeline over SpriteVertex. Passing the source and the blend state as parameters is what lets one function serve all four textured variants. build_sprite_pipeline creates the texture and sampler bind group layout and returns the pipeline with the layout as a tuple. build_masked_sprite_pipeline does the same for two textures and a sampler, using a local closure texture_entry to avoid repeating the entry literal.

```mermaid
flowchart LR
A[textured_pipeline] --> B[build_sprite_pipeline]
A --> C[build_masked_sprite_pipeline]
A --> D[SharedDeviceRenderer new]
```

The parent module, defined elsewhere, calls these builders in SharedDeviceRenderer::new and uses the vertex types when it resolves commands.
