## What this file is for
Lines: 1-17
This is a generated terminal renderer for the chat-bar pattern. The header comments name the generator script that writes it. It sits in the organisms folder of the TUI renderer's core components in the Rust shell.

ChatBarRenderer is a unit struct with no fields. Its associated constant NAME holds chat-bar. It imports the PatternRenderer trait from the crate root, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-40
The PatternRenderer impl returns NAME from pattern_name. In render, get_string_or reads the placeholder prop with the default Message. The format macro wraps it into the text chat-bar followed by the placeholder in square brackets, and that becomes a Line in a Paragraph with no border. The renderer shows a label, not an input field. The entity and context arguments are unused, which the leading underscores signal.

```mermaid
flowchart LR
A[placeholder prop] --> B[format text]
B --> C[Paragraph]
C --> D[Frame]
```

## How the crate uses it
Lines: 40-40
The registry matches renderers by pattern name and calls render with a frame and area. That registration is defined elsewhere in the crate.

```mermaid
sequenceDiagram
participant R as Registry
participant C as ChatBarRenderer
R->>C: pattern_name
C->>R: chat-bar
R->>C: render
```
