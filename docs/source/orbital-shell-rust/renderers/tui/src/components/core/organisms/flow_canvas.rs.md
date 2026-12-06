## What this file is for
Lines: 1-17
This file is a generated terminal renderer for the flow-canvas pattern. The generator script named in the header comments writes it. It is an organism renderer in the TUI renderer's core components in the Rust shell.

FlowCanvasRenderer is a unit struct with an associated constant NAME of flow-canvas. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## Finding the orbitals
Lines: 19-41
The PatternRenderer impl returns NAME from pattern_name. In render, a chain of Option combinators walks props to the schema object, then to its orbitals array. Each and_then continues only on Some, so a missing or mistyped level yields None. The map call turns the borrowed array slice into an owned Vec with to_vec, which clones the values, and unwrap_or_default gives an empty Vec when nothing was found. Cloning here lets the result outlive the borrow of props.

```mermaid
flowchart LR
A[props] --> B[schema]
B --> C[orbitals array]
C --> D[owned Vec]
```

## One line per orbital
Lines: 42-59
The orbitals are iterated by reference. A closure maps each one to a Line formatted with the name, defaulting to orbital, then the count of traits and the count of pages, each found by calling get_array and taking len. The lines are collected into a Vec and drawn in a bordered Paragraph titled flow-canvas. The terminal view therefore lists the orbitals as text and draws no graph.

```mermaid
sequenceDiagram
participant R as Registry
participant C as FlowCanvasRenderer
participant F as Frame
R->>C: render with schema
C->>F: render_widget Paragraph
```

## How the crate uses it
Lines: 59-59
The registry finds the renderer by pattern name and calls render. That registration is defined elsewhere in the crate.
