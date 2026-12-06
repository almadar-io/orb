## What this module is for
Lines: 1-27
This file is the root of the diagram module inside the patterns crate of orbital-canvas. It maps the SVG-drawn diagram patterns of the UI package onto the Rust 2D renderer: graph and state-machine diagrams, the decorative svg atoms, the orbital visualization, the positioned floor-plan canvas, atlas sprites and the scaled container. Learning canvases are explicitly left to another module.

The file is almost entirely wiring. A crate-wide allow attribute silences the clippy lint about too many arguments, because the pen primitives mirror the attribute lists of SVG. Then thirteen pub mod lines declare the child modules, each in its own file. The pub keyword makes each submodule visible to other crates, which is how Rust modules and visibility work: a module is private to its parent unless marked pub. The use lines bring in MappedScene, the error type CanvasSceneError, a float getter and serde_json Value, all defined elsewhere.

```mermaid
flowchart LR
A[diagram mod] --> B[state_machine]
A --> C[mermaid]
A --> D[pattern_tile]
A --> E[scaled_diagram]
A --> F[orbital_viz]
A --> G[8 more modules]
```

## The pattern tables
Lines: 28-50
PATTERNS is a pub(crate) constant slice of static string slices naming every diagram pattern that is not an svg atom. A constant of type reference to slice of &str lives for the whole program, which is the static lifetime elided in a const. SCENE_ONLY lists two scenes that no registry pattern names, because a host composes them inside its own pattern, such as a mermaid code fence in markdown.

The function handles answers whether this module owns a pattern name. It combines three membership checks with the short-circuit or operator: the atoms list from svg_atoms, then PATTERNS, then SCENE_ONLY. The contains method on a slice does a linear scan with equality.

## Dispatch in map
Lines: 52-75
The function map takes the pattern name, the props as a serde_json Value borrowed by reference, and an optional viewport tuple of two f32 values. It returns Result of MappedScene or CanvasSceneError, so every mapper reports failure through the same error type and the caller propagates with the question mark operator.

It first sends svg atoms to their own mapper, then uses a match on the string to call the right module: graph_view, state_views, mermaid, orbital_viz, pattern_tile, positioned_canvas, scaled_diagram and atlas_sprites. Match on a string slice compares against literals. The final arm binds the leftover name to other and calls unreachable with a message. That makes the contract explicit: handles must have admitted a name before map runs, so any miss is a programming bug that panics rather than a recoverable error.

```mermaid
sequenceDiagram
participant Caller
participant Diagram
participant Mapper
Caller->>Diagram: handles name
Diagram->>Caller: true
Caller->>Diagram: map name props viewport
Diagram->>Mapper: map props viewport
Mapper->>Caller: MappedScene
```

## Shared prop helpers
Lines: 77-83
Two small pub(crate) helpers read props for the sibling modules. props_f32 forwards to get_f32 from orbital_canvas_map with a default. props_str returns Option of a borrowed str: it calls get, then and_then with Value::as_str. The lifetime parameter a ties the returned slice to the props borrow, so the string cannot outlive the JSON it points into.

## How the crate uses it
Lines: 1-83
The scene layer of the crate asks handles whether a pattern belongs to diagrams and then calls map. Each child module such as pattern_tile and scaled_diagram imports props_f32 and props_str from here through super. Where the registry of scene patterns is defined is elsewhere in the crate and is not shown in this file.
