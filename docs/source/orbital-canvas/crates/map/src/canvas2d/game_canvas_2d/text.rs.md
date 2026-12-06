## What this file is for
Lines: 1-21
This module handles the draw-text node of the game canvas scene: its font, colour runs, reveal effect and paint. It is a child module of game_canvas_2d, and the line use super::star pulls in the parent's names, such as Value, CanvasSceneError, DrawCommand, Projector and Gathered, which are defined elsewhere.

The first function, animated_text, resolves a keyframe animation at the paint clock. It returns an Option: None when the node has no animation, or the animation is not playing. The question mark operator returns None early. Otherwise it clones the node, takes a mutable object view and copies the tracks opacity, offsetX and offsetY into it. Cloning means the original scene node is never changed.

```mermaid
flowchart LR
A[animated_text] --> B[paint_text]
C[read_halo] --> B
D[read_color_runs] --> B
E[parse_text_font] --> B
```

## Halo and colour runs
Lines: 22-128
read_halo reads the halo spec, a color and a width, and returns a Result holding an Option of Halo. A let else returns Ok(None) when there is no halo. Failures use ok_or_else to turn a missing Option into a CanvasSceneError built by invalid, and the question mark passes errors up. The colour alpha is multiplied by opacity.

read_color_runs reads a list of from, to, color ranges. It checks each run in turn: both indices must be whole numbers, from must be below to, to must stay within the text length counted in chars, and runs must be sorted and must not overlap. It uses a closure named index that captures the current item. Each check returns an Err with a message naming the run.

runs_on_line then clips the runs to one wrapped line. It uses filter_map with then_some to keep only runs that still have a width, and shifts the indices to be relative to the line start.

```mermaid
sequenceDiagram
participant P as paint_text
participant H as read_halo
participant R as read_color_runs
P->>H: node and opacity
H->>P: Option of Halo
P->>R: node and text
R->>P: Vec of ColorRun
```

## paint_text: reading and validating the node
Lines: 130-237
paint_text is the main function. It takes the node, a Projector, a to_screen closure passed as a trait object reference, the zoom, the clock, a mutable Gathered collector and a mutable output vector. Taking mutable references lets it append results to buffers owned by the caller.

It first applies the animation, then parses the reveal, position, text, colour, font and alignment. A missing or unsupported value calls gap_once and returns Ok, so the scene skips that text with one logged note, while malformed values such as lineHeight return an error. Optional numbers use the match on None, Null or Some pattern. It also rejects combinations that cannot work, such as a reveal with colour runs, or maxWidth together with width.

When maxWidth is given, the font size is shrunk by the ratio of the limit to the natural shaped width, like fillText in a browser canvas.

## Paragraph painting
Lines: 238-414
When a width is present the text is a paragraph. The code reads maxLines, wrap and truncate, builds a ParagraphBox, and either calls fit_paragraph or layout_paragraph. It then paints a reveal or one DrawCommand::Text per line, placing x by a match on the TextAlign enum, with colour runs clipped by runs_on_line.

Editing carets are painted through caret_positions, EditLine and paint_editing, all defined elsewhere. If the node has an id and a hit id, a Region and a TextHit with per-line edges are pushed to Gathered, so pointer events can find the text. If measure is set, a Measured entry records width, height and line count. The branch ends with an early return Ok.

## Single line painting
Lines: 415-555
The other path is a single line. The anchor is resolved to a point, offsets are added, and to_screen maps it. The baseline value, alphabetic, middle, top or bottom, shifts y by the font ascent and descent from text_font_metrics. The code again records hit regions and measurements for an id, then paints either the reveal or one Text command. If editing is active it lays out the caret for the one line and calls paint_editing. The function ends with Ok of unit.

## Fit, font and family parsing
Lines: 556-683
Fit is a small Copy struct with a height and a minimum size. read_fit parses the fit, height and minSize fields. A closure named positive is shared by both numbers, and a shrink fit requires both a width and a height.

fit_paragraph finds the largest font size whose layout fits by bisection. It checks the full size first, then the floor, then runs 24 halving steps, keeping the best fitting size. Two closures, laid and fits, hold the layout and the test.

parse_text_font reads a CSS font string like bold 16px sans-serif by splitting on whitespace. The question mark operator on Option returns None for a bad string. named_family maps family names to TextFamily variants with a match, falling back to face_named in the base crate.

The rest of the game_canvas_2d module calls these functions when it walks scene nodes. parse_text_font is pub(crate), so other modules in the crate can use it.
