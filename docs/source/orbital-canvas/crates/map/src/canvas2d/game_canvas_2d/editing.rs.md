## What this file is for
Lines: 1-17
This file is a small submodule of the game_canvas_2d mapper. It handles the editing decorations of a draw-text drawable: the caret, the selection band and the input method's preedit text. It starts with a use super star line, which pulls in everything the parent module imported, so the helpers here can use Value, DrawCommand, Rect, CanvasSceneError and the invalid helper without repeating the imports. That is how Rust modules share names: a child module sees the parent's items through super.

The struct TextEditing is the data type of the file. Every field is pub(super), a visibility that makes it readable by the parent module and its siblings but not by the rest of the crate. That keeps the editing details inside the mapper.

```mermaid
flowchart LR
A[TextEditing] --> B[caret_positions]
B --> C[EditLine]
C --> D[paint_editing]
```

## Reading the editing fields
Lines: 18-77
TextEditing::read takes a JSON node and returns a Result, so a malformed field becomes a CanvasSceneError rather than a panic. Inside it, two closures are defined: index and color. A closure is an anonymous function that can capture variables from its scope, here the node. The index closure reads a field as a whole number: missing or null gives None, a negative number also gives None, a finite whole number becomes Some of a usize, and anything else is an error built with invalid. The color closure chains and_then calls over Option values to parse a CSS color, yielding None on any failure.

A selection only exists when its start and end differ, and the two ends are ordered with min and max so a backwards drag still works. The question mark operator on the index calls propagates the error to the caller.

The method active says whether there is a caret or selection to paint. The method shown builds the text as painted: when a preedit string is present at a caret, it is spliced in at the character position found with char_indices and nth, so the cut lands on a valid UTF-8 boundary. The comment is explicit that the preedit is shown but is not part of the text. The method shown_index maps an index of the real text to an index of the shown text by adding the preedit length when the index is at or after the caret. Both use match on an Option, the standard way to branch on presence.

## Layout of editable lines
Lines: 78-122
The function caret_positions takes the painted lines, the shown string, a size, a bold flag and a TextFamily from orbital_canvas_base. It first checks that the lines concatenate back to shown exactly, and returns None otherwise. Then it walks the lines with an iterator map, calling layout_line from the edit_layout module of this crate, which is defined elsewhere. A running start index is captured by the closure and mutated with each line, which shows a closure borrowing a variable mutably. The collect call at the end turns an iterator of Option values into one Option of a Vec, so a single missing glyph makes the whole result None.

EditLine is a plain struct that stores one painted line in screen units: its left edge, band top and height, first character index, per-character edges and spans. visual_ranges builds a temporary EditLayout from those spans and asks it for the merged ranges of a character interval. It clones the spans because the temporary value owns its data.

## Painting the caret and selection
Lines: 123-210
paint_editing appends DrawCommand values to the output vector. It takes the editing state, the lines, the text color, the font size, the epoch clock and the index where the text commands start. Two small closures, x_of and holds, locate a character within a line.

For a selection, it converts both ends with shown_index, picks the band color (the given color or the text color at 30 percent alpha), and builds one Quad per visual range per line using flat_map. A bidi line can give several ranges, which is why this is a flat map rather than a map. The bands are inserted with splice at text_start so they paint behind the text, while the caret and preedit underline are pushed after so they paint over it.

The caret then picks the last line that holds its index, falling back to the last line. A preedit gets an underline quad. The caret blinks: it shows when the clock is zero or when the clock divided by 530 milliseconds is even, so a scene with no clock shows it steady. Its width scales with the font size but never goes below one pixel.

```mermaid
sequenceDiagram
participant Text as draw-text
participant Edit as paint_editing
participant Out as DrawCommand list
Text->>Edit: lines and editing state
Edit->>Out: selection bands spliced behind text
Edit->>Out: preedit underline
Edit->>Out: caret quad when blink is on
```

## How the crate uses it
Lines: 211-211
The parent mod.rs declares this module with mod editing and glob imports it with use self::editing star. The draw-text painter, which lives in the sibling text module and is not shown here, reads the node with TextEditing::read, lays out the shown text, builds EditLine values and then calls paint_editing. All items are pub(super), so nothing in this file is part of the crate's public API.
