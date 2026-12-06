## What this file is for
Lines: 1-14
This file renders the scaled-diagram pattern. The doc comment says it is the fixed size wrapper of the web version, and that the measured scale only exists in the browser, so the native renderer does not scale anything. ScaledDiagramRenderer is a unit struct with a NAME constant, and glob imports bring in the recursion helpers from orbital_core.

## The render method
Lines: 15-37
The impl of DioxusPatternRenderer returns the name from Self::NAME. In render the outer class is merged from transparent box classes and any className. child_patterns returns the nested specs, which the code draws with view.render_child inside an inner div that has width max-content and a transform origin at the top left. The outer div spreads shared_root_attrs with the dot dot syntax. The for loop takes each pair of child and optional source, and as_deref makes the source an Option<&str>.

```mermaid
flowchart LR
A[outer div] --> B[inner div]
B --> C[child patterns]
```

## How the crate uses it
Lines: 38-38
The registry registers this renderer under scaled-diagram, so a program can place any diagram pattern inside it. The helpers come from the renderer module and orbital_core, defined elsewhere.
