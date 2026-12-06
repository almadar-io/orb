## What this file is for
Lines: 1-17
This file is a generated terminal renderer for the wizard-container pattern, written by the generator script named in the header comments. It is a molecule renderer in the TUI renderer's core components in the Rust shell.

WizardContainerRenderer is a unit struct with no fields. Its associated constant NAME holds wizard-container. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-41
The PatternRenderer impl returns NAME from pattern_name. In render, get_array reads the steps list and get_number_or reads currentStep with a default of 0.0, cast to usize. The text is built with the format macro: Step, the current index plus one, of, and the number of steps. The length uses the max method with 1, so the total never shows as zero. usize arithmetic is unsigned, which is why the cast of a negative float saturates to zero rather than wrapping. The Paragraph sits in a bordered Block titled Wizard. The terminal version shows only the step counter, not the steps' content.

```mermaid
flowchart LR
A[steps] --> C[Step text]
B[currentStep] --> C
C --> D[Paragraph]
D --> E[Frame]
```

## How the crate uses it
Lines: 41-41
The registry finds the renderer by pattern name and calls render. That wiring is defined elsewhere in the crate.

```mermaid
sequenceDiagram
participant R as Registry
participant W as WizardContainerRenderer
R->>W: render
W->>R: Step x of y
```
