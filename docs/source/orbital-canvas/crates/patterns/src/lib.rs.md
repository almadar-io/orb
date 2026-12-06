## What the crate root is for
Lines: 1-7
This is the crate root of orbital-canvas-patterns. Its doc comment says the crate maps the scenes of the subject families to the draw-command packet: the learning canvases for algorithms, graphs, maths, physics, chemistry and biology, and the diagrams such as state machines, graphs, mermaid and SVG atoms, plus the dispatcher that sends each render-ui pattern to its mapper. It does no GPU work.

The doc comment also states the layout rule: directories under src are organizational only, and every module is declared here at the crate root with its path attribute, so public paths stay flat and this file is the one map of where each module lives.

## Module declarations with path attributes
Lines: 8-16
The path attribute is the language idea here. Normally the compiler finds the file for a module from the module's name and the folder layout, but the attribute names the file explicitly. So diagram is declared as pub mod with a path to diagram/mod.rs, learning to learning/mod.rs, learning_overlay3d to scene3d/learning_overlay3d.rs, and learning_scene3d to scene3d/learning_scene3d/mod.rs. Each is pub, so other crates can name them, and the path to a module such as learning_overlay3d does not include the scene3d folder.

```mermaid
flowchart LR
A[lib.rs] --> B[diagram]
A --> C[learning]
A --> D[learning_overlay3d]
A --> E[learning_scene3d]
A --> F[scene]
```

## The scene dispatcher and how the crate uses the root
Lines: 17-20
The last declaration, under a comment, is scene, pointing at scene/scene.rs. The comment calls it the dispatcher every host maps through. The other modules are defined in their own files: the scene module imports diagram and learning from the crate root, and reaches the 3D scene module for the 3D canvas modes. A consumer of the crate writes paths against this root, and moving a file on disk only changes a path attribute here.

```mermaid
sequenceDiagram
participant H as Host
participant S as scene
participant L as learning
H->>S: map_scene node
S->>L: map pattern
L-->>S: MappedScene
S-->>H: MappedScene
```
