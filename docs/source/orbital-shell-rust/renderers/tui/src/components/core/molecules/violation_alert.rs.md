## What this file is for
Lines: 1-17
This file is a generated terminal renderer for the violation-alert pattern. The header comments name the generator script, so changes belong there. It is a molecule renderer in the TUI renderer's core components in the Rust shell.

ViolationAlertRenderer is a unit struct with no fields. Its associated constant NAME holds violation-alert. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## Finding the message
Lines: 19-42
The PatternRenderer impl returns NAME from pattern_name, then render draws. The message is read by walking props as an object, then the violation key as an object, then the message key as a string. Each and_then continues only on Some. The map call turns the borrowed str into an owned String. If any step fails, unwrap_or_else runs a closure that calls get_string_or on a top level message key. A closure given to unwrap_or_else runs lazily, only when the value is None, so the fallback costs nothing on the normal path.

```mermaid
flowchart LR
A[violation message] -->|found| C[message]
B[message prop] -->|fallback| C
C --> D[Paragraph]
```

## Drawing the alert
Lines: 43-52
The message becomes a Line inside a Paragraph. The Block has all borders and a border style with a yellow foreground, built from Style::default().fg(Color::Yellow). Color is an enum, and fg takes one of its variants. This is the only styling, so the alert shows as a yellow box.

```mermaid
sequenceDiagram
participant R as Registry
participant V as ViolationAlertRenderer
participant F as Frame
R->>V: render
V->>F: render_widget yellow box
```

## How the crate uses it
Lines: 52-52
The registry matches by pattern name and calls render with a frame and area. That code is defined elsewhere in the crate.
