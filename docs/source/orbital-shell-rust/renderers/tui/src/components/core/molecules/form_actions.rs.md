## What this file is for
Lines: 1-11
This is a generated terminal renderer for the form-actions pattern, part of the TUI renderer in the Rust shell. A TypeScript generator in tools/almadar-pattern-sync wrote it, so changes go through that generator.

The imports bring in the PatternRenderer trait from the crate root, the orbital_core client helpers with their glob import, the Value type, and the ratatui Rect and Frame types.

## The renderer type
Lines: 12-22
The struct is named ButtonGroupRenderer even though the pattern is form-actions. The generator maps the pattern to a shared renderer name, so several patterns can reuse one renderer shape. It is a unit struct with no fields. Its inherent impl gives it an associated constant NAME holding form-actions, and the PatternRenderer impl returns that constant from pattern_name as a borrowed string slice.

```mermaid
flowchart LR
A[ButtonGroupRenderer] -->|has const| B[NAME]
A -->|implements| C[PatternRenderer]
C --> D[pattern_name]
C --> E[render]
```

## Drawing the buttons
Lines: 24-44
The render method takes the frame, the area, the props and an unused entity and context, marked with leading underscores. It calls get_actions on the props to read the actions list, which is a helper from orbital_core and returns structs with a label field. into_iter consumes that vector, map formats every label with square brackets, and collect builds a Vec of String. Consuming iterators move their items, so no copies are made.

The labels are joined with a space and drawn as a Paragraph inside a bordered Block. render_widget draws a widget into the given area of the frame.

```mermaid
flowchart LR
A[get_actions] --> B[format label]
B --> C[join with space]
C --> D[Paragraph]
```

## How the crate uses it
Lines: 44-44
The molecules module next to this file declares and registers each generated renderer, so the shell can find this one by its pattern name. That module is not in this file.
