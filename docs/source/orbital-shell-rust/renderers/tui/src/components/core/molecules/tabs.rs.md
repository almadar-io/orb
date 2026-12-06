## What this file is for
Lines: 1-17
This file is a generated terminal renderer for the tabs pattern. The generator script named in the header comments produces it. It is one of the molecule renderers in the TUI renderer's core components in the Rust shell.

TabsRenderer is a unit struct with no fields and an associated constant NAME holding tabs. It imports the PatternRenderer trait from the crate root, orbital_core client helpers and Value, and ratatui Rect and Frame.

## Reading the tab labels
Lines: 19-51
The PatternRenderer impl returns NAME from pattern_name, then render draws. The render body first finds the items. A block expression reads the array under tabs and, when it is empty, reads the array under items instead.

Then labels is built by mapping each item. Each item is treated as an object and its label field read as a string. If that fails, or_else tries the item itself as a plain string, and unwrap_or falls back to empty. These are Option combinators: each one transforms or recovers a value that may be missing without a match statement. The result is converted to an owned String and the iterator is collected into a Vec of String.

```mermaid
flowchart LR
A[tabs key] --> C[items]
B[items key] --> C
C --> D[labels]
```

## Drawing the tab strip
Lines: 52-58
The labels are joined with two spaces, a bar and two spaces, turned into a single Line, and rendered in a bordered Paragraph. The terminal view therefore shows all tab names in one row and does not mark an active tab.

```mermaid
sequenceDiagram
participant R as Registry
participant T as TabsRenderer
participant F as Frame
R->>T: render
T->>F: render_widget Paragraph
```

## How the crate uses it
Lines: 58-58
The registry calls pattern_name to key the renderer and render to draw it. The registration code is defined elsewhere in the crate.
