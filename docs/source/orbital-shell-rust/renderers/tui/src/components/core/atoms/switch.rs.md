## What this file is for
Lines: 1-11
This file is the terminal renderer for the switch pattern in the Rust shell's ratatui backend. A TypeScript generator wrote it, so edits belong in the generator or the pattern source. The imports bring in the PatternRenderer trait, the client helpers, Value, and ratatui's Rect and Frame.

## The renderer type and its trait
Lines: 12-23
SwitchRenderer is a unit struct with no fields. Its inherent impl declares the associated constant NAME as switch, and the PatternRenderer impl returns it from pattern_name as a borrowed static str. The trait is defined elsewhere.

```mermaid
classDiagram
PatternRenderer <|-- SwitchRenderer
SwitchRenderer --> NAME : constant
```

## The render method
Lines: 24-42
render reads the label with get_string_or and the checked flag with get_bool_or, default false. An if expression picks the text ON or OFF in brackets, both string slices. The state and label are joined by format! into a Line and a Paragraph draws it at the area. The switch is shown, not operated: toggling would be handled elsewhere.

```mermaid
flowchart LR
A[checked prop] --> B[ON or OFF]
C[label prop] --> D[Line]
B --> D
D --> E[Paragraph]
```

## How the crate uses it
Lines: 43-43
The file ends with the impl's closing brace. The atoms module declares this file and the crate's registry resolves the pattern name switch to it. The registry is defined elsewhere.
