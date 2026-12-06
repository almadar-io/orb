## What this file is for
Lines: 1-18

This file is the instanced particle pass of the render crate. Each particle is one packed 32 bit word read as a per-instance vertex attribute, so a GPU buffer filled by the program's compute work draws as it lies, and a CPU copy of bytes is uploaded once per frame.

MAX_PALETTE is a public constant of 256 colours. ParticleUniform is a repr C struct deriving Clone, Copy, Pod and Zeroable from bytemuck. repr C fixes the field order and layout so the struct matches the WGSL Params struct byte for byte, and Pod lets it be viewed as bytes with no unsafe code in this file.

## The shader
Lines: 20-55

The SHADER constant holds WGSL. The vertex function receives the vertex index as the corner of a quad made from six corners, and the word as a location attribute. It unpacks the scene position from two twelve bit fields and a palette index from the top eight bits, clamped to the palette length. It scales around the origin, adds the corner times the half size, and converts to clip space. The fragment function returns the colour.

## Types and errors
Lines: 57-87

ParticlePass holds a HashMap of pipelines by stride, the shader module, layouts and the target format. ParticleDraw is one resolved draw: stride, vertex buffer, instance count, bind group and a transient list of buffers destroyed after submit.

ParticleError derives thiserror::Error, Debug and PartialEq. Each variant carries an error attribute with a message template, for example the stride must be a multiple of four between 4 and 2048. thiserror generates Display and the Error trait, which is the usual way to define a library error enum.

```mermaid
classDiagram
ParticleError <|-- Stride
ParticleError <|-- Palette
ParticleError <|-- Gpu
ParticleError <|-- NotVertex
```

## Pipelines and prepare
Lines: 89-250

new builds the shader module, a uniform bind group layout with a minimum binding size taken from size_of, and the pipeline layout. pipeline uses the HashMap entry API with or_insert_with, so a pipeline is built only the first time a stride appears, because the stride is part of the vertex buffer layout. The method destructures self fields into locals first so the closure borrows fields rather than all of self.

prepare validates stride and palette and returns early with Err. It matches the ParticleSource enum: Bytes creates a VERTEX buffer from the data, using four zero bytes when empty, while Gpu resolves a handle through crate::gpu::drawable::resolve and checks that its usage contains VERTEX, and a texture handle is refused. The count is a ceiling style division of bytes by stride. It fills the uniform, copies the palette slice, uploads it, builds the bind group and warms the pipeline.

```mermaid
sequenceDiagram
participant C as caller
participant P as ParticlePass
participant G as gpu drawable
C->>P: prepare
P->>G: resolve handle
G->>P: buffer and usage
P->>C: ParticleDraw
```

How the crate uses it: the renderer, defined elsewhere, calls prepare for each Particles command, draws with the returned pipeline and bind group, and destroys the transient buffers after submit.
