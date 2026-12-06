## What this file is for
Lines: 1-41
This file renders the graph-canvas pattern for the Dioxus renderer. The header comment explains the split: this file draws the card shell, header, canvas host and legend, while the canvas itself is drawn elsewhere, in the orbital-canvas crate. GraphCanvasRenderer is a unit struct with an associated constant NAME.

Two constants name a transparent box class and the number of series colors. Helpers typography and icon_button build Value specs for a text and a ghost icon button. typography takes an optional color and pushes it only when given.

## Early states
Lines: 43-105
render builds a closure with_class that appends the className prop to a Vec of key and value pairs. A closure can capture the class name by reference, so it need not be passed each time.

The method returns a loading-state spec while loading, an error-state spec when an error is present, and an empty-state spec when there are no nodes. Each is rendered through the registry. Checking the cases in order, with early returns, keeps the main path flat.

```mermaid
flowchart LR
A[props] --> B{isLoading}
B -->|yes| C[loading-state]
B -->|no| D{error}
D -->|yes| E[error-state]
D -->|no| F[nodes check]
```

## Reading nodes and groups
Lines: 107-149
The code reads the title, actions, interactive flag, height and description. The selected node label is found by looking through the nodes for the one whose id equals selectedNodeId, with a label that falls back to the id, using find, map and unwrap_or on Options.

Groups are collected in first-seen order from the node group fields, with contains to avoid duplicates. A description id is made by hashing the description text with DefaultHasher, which keeps the id stable for the same text.

## Header, actions and legend
Lines: 150-201
The title becomes an h6 typography. Zoom out, zoom in and reset become icon buttons with translated labels. Each action becomes a badge spec with an onClick event name. The legend is a Vec of pairs: a style string with a series color variable chosen by the group index modulo the series count, and a caption element.

All pieces are rendered into Element values before the final rsx, so the markup stays short.

## The card and use
Lines: 203-250
The output is a card with an optional header row holding the title, the zoom buttons when interactive, and the action badges. The body is a canvas element with an img role and an aria-label from the title or a translated default, an aria-describedby when a description exists, a hidden description and a hidden status line naming the selected node. A legend row appears when there is more than one group.

The canvas element carries no drawing code. A host that supports canvas paints into it, which is the job of orbital-canvas. The registry module registers GraphCanvasRenderer under graph-canvas.

```mermaid
sequenceDiagram
participant R as Registry
participant G as GraphCanvasRenderer
participant C as canvas element
R->>G: render props
G->>C: height and aria labels
```
