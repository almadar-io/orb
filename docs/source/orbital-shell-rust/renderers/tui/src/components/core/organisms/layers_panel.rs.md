## What this file is for
Lines: 1-17
This file is a generated terminal renderer for the layers-panel pattern, written by the generator script named in the header comments. It is an organism renderer in the TUI renderer's core components in the Rust shell.

LayersPanelRenderer is a unit struct with an associated constant NAME of layers-panel. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## Finding the orbitals
Lines: 19-41
The PatternRenderer impl returns NAME from pattern_name. In render, an Option chain walks props to the schema object and then its orbitals array. Each and_then continues only on Some. The map call clones the borrowed slice into an owned Vec with to_vec, and unwrap_or_default gives an empty Vec when anything is missing.

```mermaid
flowchart LR
A[props] --> B[schema]
B --> C[orbitals]
C --> D[owned Vec]
```

## Nested lines
Lines: 42-56
A mutable Vec of Line collects output. A for loop borrows the orbitals and pushes each orbital name, defaulting to orbital. An inner loop over the traits array pushes a line indented by two spaces with the trait name. The name is found with get_string, and or_else lazily tries the ref key when name is missing, and unwrap_or_default gives an empty string if both are absent. A second inner loop over pages pushes each path, indented the same way, with an empty default. The result is a two level tree drawn as indented text. The loop variables t and pg are owned values because get_array returns a Vec, and they are borrowed with an ampersand when passed to helpers.

```mermaid
stateDiagram-v2
[*] --> Orbital
Orbital --> Traits : each trait
Traits --> Pages : each page
Pages --> Orbital : next orbital
Pages --> [*]
```

## Drawing and use
Lines: 57-63
The lines go into a bordered Paragraph titled layers. The renderer registry finds this renderer by pattern name and calls render; that registration is defined elsewhere in the crate.
