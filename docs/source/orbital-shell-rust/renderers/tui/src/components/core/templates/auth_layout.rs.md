## What this file is for
Lines: 1-17
This is a generated terminal renderer for the auth-layout pattern. The generator script named in the header comments writes it. It is a template renderer in the TUI renderer's core components in the Rust shell.

AuthLayoutRenderer is a unit struct with no fields and an associated constant NAME of auth-layout. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-41
The PatternRenderer impl returns NAME from pattern_name. In render, a Paragraph is built from get_string_or on the brandName key, with the default Sign in. It is centered with the Alignment enum and wrapped in a bordered Block. Builder methods take the widget by value and return it, so ownership moves down the chain until render_widget receives the finished widget. The renderer shows only the brand name and does not draw the form that the pattern would hold in a richer host.

```mermaid
flowchart LR
A[brandName prop] --> B[Paragraph]
B --> C[Center alignment]
C --> D[Bordered Block]
D --> E[Frame]
```

## How the crate uses it
Lines: 41-41
The registry file boxes an instance and registers it by pattern name. That file is a sibling, and the trait it relies on is defined elsewhere in the crate.

```mermaid
sequenceDiagram
participant R as Registry
participant A as AuthLayoutRenderer
R->>A: pattern_name
A->>R: auth-layout
R->>A: render
```
