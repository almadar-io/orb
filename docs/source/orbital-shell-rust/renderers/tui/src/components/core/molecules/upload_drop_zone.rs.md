## What this file is for
Lines: 1-17
This file is a generated terminal renderer for the upload-drop-zone pattern. The generator script named in the header comments writes it. It lives among the molecule renderers of the TUI renderer's core components in the Rust shell.

UploadDropZoneRenderer is a unit struct with an associated constant NAME of upload-drop-zone. The imports are the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-41
The PatternRenderer impl returns NAME from pattern_name. In render, a Paragraph is built from get_string_or on the label key, with the default text Drop files here. The paragraph is centered using the Alignment enum and wrapped in a bordered Block. Calls are chained because each builder method takes the widget by value and returns it, which is the builder pattern: ownership moves along the chain until the finished widget goes to render_widget. A terminal cannot receive a file drop through this renderer, so it only draws the zone.

```mermaid
flowchart LR
A[label prop] --> B[Paragraph]
B --> C[Center alignment]
C --> D[Bordered Block]
D --> E[Frame]
```

## How the crate uses it
Lines: 41-41
The renderer registry matches the pattern name and calls render with the frame and area. Registration code is in other files and is not shown here.

```mermaid
sequenceDiagram
participant R as Registry
participant U as UploadDropZoneRenderer
R->>U: pattern_name
U->>R: upload-drop-zone
R->>U: render
```
