## What this file is for
Lines: 1-17
This is a generated terminal renderer for the top-nav-item pattern. The header comments name the generator script that writes it. It is a molecule renderer in the TUI renderer's core components in the Rust shell.

TopNavItemRenderer is a unit struct with no fields, and its associated constant NAME holds top-nav-item. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-43
The PatternRenderer impl returns NAME from pattern_name. In render, the label is found by a chain of Option combinators. The props value is treated as an object, the item key is read, that is treated as an object, the label key is read, and it is read as a string. Each and_then runs only when the previous step returned Some, so any missing or wrongly typed step short circuits to None. unwrap_or gives an empty string and to_string makes an owned String. The result is drawn as a plain Paragraph with no border. Unlike its siblings, this renderer does not use the get_string_or helper because the label sits one object deep.

```mermaid
flowchart LR
A[props] --> B[item object]
B --> C[label string]
C --> D[Paragraph]
D --> E[Frame]
```

## How the crate uses it
Lines: 43-43
The registry looks up the renderer by pattern name and calls render with the frame and area. That code is elsewhere in the crate.

```mermaid
sequenceDiagram
participant R as Registry
participant T as TopNavItemRenderer
R->>T: render
T->>R: draws label
```
