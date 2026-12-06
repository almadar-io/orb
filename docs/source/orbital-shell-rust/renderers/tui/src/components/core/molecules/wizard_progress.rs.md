## What this file is for
Lines: 1-17
This file is a generated terminal renderer for the wizard-progress pattern. The header comments name the generator script that writes it. It is a molecule renderer in the TUI renderer's core components in the Rust shell.

WizardProgressRenderer is a unit struct with no fields, and its associated constant NAME holds wizard-progress. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-41
The PatternRenderer impl returns NAME from pattern_name. In render, get_number_or reads total with a default of 3.0 and current with a default of 0.0, both cast to usize. The dots string is built from the range 0 to total. A closure maps each index to a filled circle when the index is at most current and an empty circle otherwise, and collect gathers the chars into a String. A closure is an anonymous function, and collect picks its output type from the annotation String. The dots become a Line in a Paragraph with no border.

```mermaid
flowchart LR
A[total] --> C[Range]
B[current] --> C
C --> D[Dot string]
D --> E[Paragraph]
```

## How the crate uses it
Lines: 41-41
The registry keys the renderer by pattern name and calls render. That code is defined elsewhere in the crate.

```mermaid
sequenceDiagram
participant R as Registry
participant W as WizardProgressRenderer
R->>W: render
W->>R: dots drawn
```
