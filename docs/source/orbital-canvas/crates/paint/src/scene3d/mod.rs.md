## What this file is for
Lines: 1-4

This is the module root of scene3d inside the paint crate. It holds a doc comment saying the module covers what a 3D scene loads on the CPU, namely glTF models and text labels, and nothing else.

The file shows the module system at its smallest. Each pub mod line declares a child module and tells the compiler to look for it in a sibling file or directory, here gltf with its own mod.rs and label.rs. Because the declarations are pub, other crates and modules can reach gltf and label through the scene3d path.

```mermaid
flowchart LR
A[scene3d] --> B[gltf]
A --> C[label]
```

## How the crate uses it
Lines: 1-4

The file contains no logic. Callers elsewhere in the paint crate write paths such as scene3d::label::label or scene3d::gltf::Model, and this root is the single place that makes those paths exist. Anything about what the children do is defined in their own files.
