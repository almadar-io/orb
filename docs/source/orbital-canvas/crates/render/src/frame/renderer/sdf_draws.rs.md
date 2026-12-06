## What this file is for
Lines: 1-11

This child module of the frame renderer handles SDF shapes and materials, batched per pipeline, along with the render targets their materials read. It imports the parent's names with use super::star. PendingSdf is a struct visible to the parent that represents a run of SDF shapes of one pipeline and one target waiting to be cut into batches: a key, optional WGSL, the instances and an optional TargetTexture.

## Merging runs
Lines: 13-63

finalize_sdf takes the draw list by value and returns a new list, consuming and rebuilding it. It keeps a pending Option of PendingSdf. For each Draw it matches the SdfRun variant and takes the pending run out with take. A match arm with a guard compares the key and the target serials, and when equal appends the instances; because nothing is drawn between two such runs, merging keeps z-order. Otherwise it binds the old run with bind_sdf and starts a new pending one. Any other draw flushes the pending run first and is passed through.

## Binding batches
Lines: 65-97

bind_sdf gets or creates the SdfPass, ensures its pipeline for the key, and logs and returns on an Err. It makes one aux bind group for the target view and then loops over crate::sdf::batches, a function defined elsewhere that cuts instances into chunks of at most the maximum instance count. Each chunk gets a bind group and a Draw::Sdf. The aux group is cloned per draw, which is cheap for a wgpu handle.

```mermaid
flowchart LR
A[SdfRun] --> B[finalize_sdf]
B --> C[bind_sdf]
C --> D[Draw Sdf]
```

## Material targets
Lines: 99-108

material_target returns the first render target a material names, as a reader resolving now would see it. It chains Option and_then calls: first of the targets list, then a read from the TargetStore. The parent calls finalize_sdf after resolving commands and material_target when it creates SdfRun draws.
