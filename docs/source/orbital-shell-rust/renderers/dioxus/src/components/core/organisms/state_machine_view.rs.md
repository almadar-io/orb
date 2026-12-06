## What this file is for
Lines: 1-19
This is a generated Dioxus renderer for the state-machine-view pattern, as its header says. It was produced by a pattern-sync generator from a native template, so edits belong in the template. It sits among the organisms of the Dioxus renderer in the Rust shell, and it draws a state machine as an svg diagram.

The imports bring in merge_class_name, the Dioxus prelude, Value, the helper and recurse modules and the renderer trait and registry. StateMachineViewRenderer is a unit struct with an associated NAME constant of state-machine-view.

```mermaid
flowchart LR
A[layoutData] --> B[nodes and edges]
B --> C[positions]
C --> D[svg]
```

## Rendering the diagram
Lines: 21-35
The render method is one very long line produced by the generator. It starts with early returns. A loading flag returns a spinner block, and an error string returns an alert. Each return uses the rsx macro, and the return keyword ends the function early.

It then reads the title and the layoutData object, and takes the nodes and edges arrays from it. When there are no nodes it returns a block with a No layout data note. Otherwise it fixes a canvas of 520 by 220 and computes a centre and a radius. For every node a position is chosen: when the node has x and y between zero and one they are scaled to the canvas, and otherwise the nodes are placed on a circle by angle, using TAU and a quarter turn offset from the standard library constants.

The svg draws a dark background rectangle, one line per edge between the positions of the source and target found with find, an optional label at the midpoint, and one rounded rectangle and text per node. An active node is filled green, and other nodes use palette_hex by index, a function defined elsewhere. The view and registry arguments are not used beyond the signature. The crate registry mounts this renderer wherever a state-machine-view pattern appears.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error set
Loading --> Empty : no nodes
Loading --> Drawn : nodes present
```
