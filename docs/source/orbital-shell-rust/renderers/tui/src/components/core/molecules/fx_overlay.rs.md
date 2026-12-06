## What this file is for
Lines: 1-11
This is a generated terminal renderer for the fx-overlay pattern, in the TUI renderer of the Rust shell. A TypeScript generator wrote it, as the header notes. The imports bring in the PatternRenderer trait, the orbital_core client helpers, Value, and the ratatui Rect and Frame types.

## The renderer type
Lines: 12-22
FxOverlayRenderer is a unit struct with an associated constant NAME set to fx-overlay. The PatternRenderer impl returns the constant from pattern_name. A unit struct is a type with no data, so the renderer holds no state between frames.

```mermaid
flowchart LR
A[FxOverlayRenderer] -->|has const| B[NAME]
A -->|implements| C[PatternRenderer]
C --> D[render]
```

## Filtering and drawing effects
Lines: 24-48
The render method reads the items array. It runs an iterator chain: filter keeps items whose space prop, defaulting to screen, is not world, because world-space effects belong to a canvas and make no sense in a terminal. Then map turns each item into a Line. The line shows a star glyph, the effect name defaulting to sparkle, and the message. The style call colours the line yellow.

The filter closure takes a reference to a reference of each item, and the code works because of auto-dereferencing. collect gathers the lines into a Vec of Line. The lines are wrapped in Text and drawn as a Paragraph with no border, so the effects float over whatever is beneath.

```mermaid
flowchart LR
A[get_array items] --> B[filter not world]
B --> C[map to Line]
C --> D[Text]
D --> E[Paragraph]
```

## How the crate uses it
Lines: 48-48
The molecules module in the same folder registers this renderer under its pattern name for the shell to call.
