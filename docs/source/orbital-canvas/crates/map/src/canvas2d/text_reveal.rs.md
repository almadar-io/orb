## What this file is for
Lines: 1-15

This module implements the reveal option of a draw-text node: glyphs that appear one after another, where each glyph's opacity and offset are a pure function of the paint clock. Nothing is stored between frames, so the same time always gives the same picture.

It imports DrawCommand, TextAlign, TextFamily and Vec2 from orbital_canvas_base::packet and works on serde_json values. A constant, DEFAULT_OFFSET_Y of 6.0, is how far a glyph starts below its final place. Reveal is a small struct with the start time, the delay per glyph, the fade duration and the vertical offset. It derives Debug, Clone, Copy and PartialEq, and is pub(crate), visible only inside the crate.

## Parsing and timing
Lines: 16-68

parse reads the reveal object of a node and returns Result of Option of Reveal with a String error. No reveal, or null, is Ok(None); a reveal that is not an object is an error. Inside it, a closure called number reads a key, with flags for whether it is required and whether it must be non-negative, and checks that the number is finite. Closures capture their surroundings, here the object, so one rule serves every key. startMs, perGlyphMs and durationMs are required, and offsetY is optional with the default.

Reveal has two methods. end_ms gives the time the last glyph finishes: the start, plus the gap for the glyphs before the last, plus the duration. saturating_sub keeps zero glyphs from underflowing an unsigned number. progress takes a glyph index and the clock and returns an opacity factor and a downward offset. Before its start time the factor is zero. Afterwards a value t goes from zero to one and an ease-out cubic, one minus the cube of one minus t, shapes it.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Fading : clock reaches glyph start
Fading --> Shown : duration elapsed
Shown --> [*]
```

## Finding live reveals
Lines: 69-111

reveals walks a JSON tree recursively and calls a callback, passed as a mutable dyn FnMut reference, for each node whose type is draw-text. It descends through the keys props, drawables, children and items, whether the value is an array or an object.

has_reveal uses it to answer whether any text has a valid reveal. live_until finds the latest end time among all revealing texts with at least one character, counting characters with chars().count(), since a text has at most as many glyphs as characters. any_live compares a clock value against that end with is_some_and. A host can use these to decide whether it must keep redrawing.

## Alignment and reveal units
Lines: 112-181

Line is a small struct that borrows its text with a lifetime parameter and holds the left edge and vertical middle of one line. left_edge is a match over TextAlign that gives the left edge for left, centre and right alignment from the anchor, box width and shaped width.

Unit describes one revealable piece of a line: a byte range, a start x, the reading order index and two flags. The function units builds them from a shaped line from orbital_canvas_paint::vector. It sorts clusters by their byte position to get reading order, then makes each cluster its own unit when it shapes identically alone. A cluster that does not, such as a joined Arabic run, merges into the previous unit so the letters stay joined. The code stores ranks in a vector indexed by cluster, a plain way to invert a permutation.

```mermaid
flowchart LR
A[Shaped line] --> B[Sort by bytes]
B --> C[Shape alone]
C --> D[Separate or merge]
D --> E[Units]
```

## Painting and how the crate uses it
Lines: 182-237

paint returns an Option of Vec of DrawCommand. It returns None when the clock is not running, or when every glyph is done, so the caller paints the text normally in those cases. Otherwise it shapes every line, counts clusters, and for each unit computes progress. Units with zero opacity or only whitespace are skipped. Each other unit becomes a DrawCommand::Text with the colour's alpha multiplied by the factor and a y raised by the lift. The base index carries on across lines so the reveal flows in reading order. The attribute allow clippy too_many_arguments silences a lint for the long parameter list.

The rest of the crate calls parse and paint from the draw-text mapper, and a host calls has_reveal, any_live and live_until to keep animating. Those callers are defined elsewhere.
