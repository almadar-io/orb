## What this file is for
Lines: 1-11
This is a generated terminal renderer for the graph-canvas pattern, in the TUI renderer of the Rust shell. A TypeScript generator wrote it, as the header says. The imports bring in the PatternRenderer trait, the orbital_core client helpers, Value, and the ratatui Rect and Frame types.

## The renderer type
Lines: 12-22
GraphCanvasRenderer is a unit struct with an associated constant NAME set to graph-canvas. The PatternRenderer impl returns it from pattern_name.

```mermaid
flowchart LR
A[GraphCanvasRenderer] -->|has const| B[NAME]
A -->|implements| C[PatternRenderer]
C --> D[render]
```

## A text summary of the graph
Lines: 24-52
A node and edge diagram cannot be drawn in a terminal grid, so render shows a summary. It reads the nodes and edges arrays with get_array and builds a mutable vector of Line values. The first line formats the two lengths with the format! macro, which builds a String from a template.

Then it loops over the nodes with iter().take(8), which caps the listing at the first eight nodes. For each node it prints a bullet and the label, falling back to the id, and then to a question mark. The nested get_string_or call shows a default that is itself computed from another lookup. The lines are wrapped in Text and drawn as a Paragraph in a bordered Block.

```mermaid
flowchart LR
A[nodes and edges] --> B[count line]
A --> C[first 8 nodes]
B --> D[Text]
C --> D
D --> E[Paragraph in Block]
```

## How the crate uses it
Lines: 52-52
The molecules module beside this file registers the renderer by its pattern name, and the shell calls render when a graph-canvas node is on screen.
