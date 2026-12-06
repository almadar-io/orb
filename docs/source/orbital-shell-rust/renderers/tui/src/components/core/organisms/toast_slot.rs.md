## What this file is for
Lines: 1-17
This file is a generated terminal renderer for the toast-slot pattern. The header comments name the generator script that writes it. It is an organism renderer in the TUI renderer's core components in the Rust shell.

ToastSlotRenderer is a unit struct with no fields and an associated constant NAME of toast-slot. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-45
The PatternRenderer impl returns NAME from pattern_name. In render, get_array reads the toasts list. The iterator uses filter_map, which runs a closure that returns an Option and keeps only the Some results, unwrapping them. Here each toast is treated as an object, its message key is read as a string, and map turns a present string into an owned Line. Toasts without a message are silently dropped. The lines are collected into a Vec and drawn in a Paragraph with no border.

One detail about ownership: get_array returns an owned Vec, and calling iter on that temporary is fine because the temporary lives until the end of the statement, and the collected lines own their text.

```mermaid
flowchart LR
A[toasts] --> B[message string]
B --> C[Line]
C --> D[Paragraph]
```

## How the crate uses it
Lines: 45-45
The renderer registry matches by pattern name and calls render with a frame and area. That code is defined elsewhere in the crate.

```mermaid
sequenceDiagram
participant R as Registry
participant T as ToastSlotRenderer
R->>T: pattern_name
T->>R: toast-slot
R->>T: render
```
