## What this file is for
Lines: 1-33

This is the module root for the learning canvases in the patterns crate. The doc comment says seven web patterns derive lists of shapes and hand them to the LearningCanvas atom. In this Rust renderer each pattern has a mapper that derives the same shapes, and the canvas module is the atom they share.

The file declares submodules with pub mod. Visibility here is public, so the rest of the crate and outside users can reach canvas, quadtree, shape and theme, and the eight mapper modules. PATTERNS is a pub(crate) constant slice of static string slices, which means it is visible only inside this crate. It lists eight names, including the atom learning-canvas.

```mermaid
flowchart LR
A[learning mod] --> B[canvas]
A --> C[shape]
A --> D[theme]
A --> E[8 mappers]
```

## Card patterns and dispatch
Lines: 35-66

CARD_PATTERNS is a public constant naming the molecules the web wraps in a card with a title above the canvas. The learning atom and the graph canvas are the two that draw without one.

handles checks whether a pattern name is in PATTERNS using the contains method on a slice. map takes the pattern name, props and an optional viewport and returns Result of MappedScene with CanvasSceneError. It is a match on the name string that forwards to each mapper's own map function. The final arm binds the unmatched name and calls unreachable!, a macro that panics with a message, since handles should have refused it first. This couples handles and map by contract, not by the type system.

```mermaid
sequenceDiagram
participant H as Host
participant L as learning map
participant M as Mapper
H->>L: pattern and props
L->>M: forward by name
M->>H: MappedScene or error
```

## How the crate uses it
Lines: 66-66
Callers outside this file call handles to decide whether the learning family owns a pattern, then call map to get a MappedScene. Each mapper module is defined in its own file or folder, and the shared pieces live in canvas, shape, theme and quadtree, none of which are shown here.
