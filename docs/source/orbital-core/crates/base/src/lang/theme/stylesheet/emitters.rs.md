## What this file is for
Lines: 1-41
This file writes the skin axes of a theme as lines of a stylesheet. Its header says it uses the one runtime variable table in css_axes, so the served stylesheet and the runtime variable map cannot disagree. That is a design choice: there is one place that knows which variable names exist.

SkinAxes is a struct of nine optional references to token records: density, type scale, motion, iconography, elevation, geometry, surface, diagram and scene. It has a lifetime parameter a, because it borrows the tokens rather than owning them. It derives Clone, Copy and Default; Copy is possible because every field is an Option of a shared reference, which is itself Copy. The struct is marked pub with crate in parentheses, visible inside this crate only.

emit_axes takes the axes and an indent string. It makes an empty CssVars map, calls each function in css_axes with the matching field and a mutable reference to the map, then turns every entry into a line of the form indent name colon value semicolon and a newline. Collecting an iterator of String into a String is allowed, and it joins them without a separator.

```mermaid
flowchart LR
A[SkinAxes] --> B[emit_axes]
B --> C[css_axes functions]
C --> D[CssVars]
D --> E[stylesheet lines]
```

## The motion test
Lines: 43-97
The test module is compiled only for tests. motion_css builds a SkinAxes holding only motion, using struct update syntax with the default for the other fields. The test parses motion tokens from JSON and checks that the output contains the lines for modal transform, rise, scale and slide shapes, the default entry keyframe, the stagger, the busy delay and the awaiting skeleton display. A second parse shows that none stays none, that false gives display none, and that an undeclared token emits no line, a control. The assertion message prints the css when a line is missing, which makes a failure easy to read.

The tokens file in this module calls emit_axes when it writes each theme block. css_axes and CssVars are defined in sibling files of the theme module.
