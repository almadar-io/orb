## What this file is for
Lines: 1-17
This is a generated terminal renderer for the wizard-navigation pattern. The generator script named in the header comments writes it. It is a molecule renderer in the TUI renderer's core components in the Rust shell.

WizardNavigationRenderer is a unit struct with an associated constant NAME of wizard-navigation. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-38
The PatternRenderer impl returns NAME from pattern_name. The render method ignores its props, entity and context, and draws a fixed bordered Paragraph with the text Back and Next in brackets. A string literal has the static lifetime, so Paragraph::new can take it without allocating. Because the text is fixed, the terminal view draws no real buttons and wires no events here.

```mermaid
flowchart LR
A[Fixed text] --> B[Paragraph]
B --> C[Bordered Block]
C --> D[Frame]
```

## How the crate uses it
Lines: 38-38
The renderer registry matches by pattern name and calls render with a frame and area. Registration lives in other files and is not shown here.

```mermaid
sequenceDiagram
participant R as Registry
participant W as WizardNavigationRenderer
R->>W: pattern_name
W->>R: wizard-navigation
R->>W: render
```
