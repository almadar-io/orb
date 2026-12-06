## What this file is for
Lines: 1-17
This is a generated terminal renderer for the orb-inspector pattern, written by the generator script named in the header comments. It is an organism renderer in the TUI renderer's core components in the Rust shell.

OrbInspectorRenderer is a unit struct with an associated constant NAME of orb-inspector. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## Reading the node
Lines: 19-43
The PatternRenderer impl returns NAME from pattern_name. In render, the node prop is read through as_object and get, cloned with cloned to get an owned Value, and unwrap_or gives the Value::Null variant when it is missing. Value is an enum from orbital_core, and Null is one of its variants. Cloning turns a borrowed Option of a reference into an Option of an owned value.

The first line of output is the orbitalName string from that node, with the default Nothing selected. The helpers accept the null node, so a missing selection still draws something.

```mermaid
flowchart LR
A[props] --> B[node]
B --> C[orbitalName]
B --> D[three more keys]
```

## Optional detail lines
Lines: 44-55
A for loop iterates a fixed array of three key names: traitName, stateName and transitionEvent. Arrays implement IntoIterator by value, so the loop gets each string slice directly. For each key, get_string_or reads the value with an empty default, and the line is pushed only when the value is not empty. The format macro writes the key, a colon and the value. The lines go into a bordered Paragraph titled inspector.

```mermaid
sequenceDiagram
participant R as Registry
participant O as OrbInspectorRenderer
participant F as Frame
R->>O: render with node
O->>F: render_widget Paragraph
```

## How the crate uses it
Lines: 55-55
The registry looks renderers up by pattern name and calls render with a frame and area. That wiring is defined elsewhere in the crate.
