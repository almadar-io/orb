## What this file is for
Lines: 1-11
This is a generated terminal renderer for the icon-button pattern in the TUI renderer of the Rust shell. A TypeScript generator wrote it, as the header says. The imports bring in the PatternRenderer trait, the orbital_core client helpers, Value, and the ratatui Rect and Frame types.

## The renderer and its render method
Lines: 12-40
IconButtonRenderer is a unit struct with an associated constant NAME set to icon-button, returned by pattern_name.

The render method reads icon and label with get_string_or, both defaulting to empty strings. It calls icon_name_to_glyph on the icon, passing icon.as_str() to borrow the String as a string slice, which avoids a copy. The result is formatted as a bracketed glyph followed by the label and drawn as a Paragraph with no border.

```mermaid
flowchart LR
A[icon prop] --> B[icon_name_to_glyph]
B --> C[format glyph and label]
D[label prop] --> C
C --> E[Paragraph]
```

## How the crate uses it
Lines: 40-40
The molecules module beside this file registers the renderer under its pattern name, and the shell calls render for each icon-button node.
