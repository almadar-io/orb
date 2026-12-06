## What this file is for
Lines: 1-23
This file is a hand-written terminal renderer for the code-block pattern, which is why it is much longer than the generated neighbors. Its header describes two modes. When the cursor prop is missing, the block is a bordered paragraph showing code. When cursor is an object, the file paints an editor surface and turns raw key and pointer input into events. The program owns the text, the cursor and the meaning of every key; this file only paints and reports.

The imports include crossterm key event types, core client helpers, Value, and ratatui's Buffer, Position, Rect, Style, Color, Modifier, Block, Borders, Clear, Widget and Frame. CodeBlockRenderer is a unit struct with an associated constant NAME.

## The renderer and its model types
Lines: 24-98
The PatternRenderer impl, a trait defined elsewhere in the crate, returns NAME and implements render. In buffer mode, it calls paint_buffer on the frame's raw buffer and, if the program asks for a bar caret and the caret is visible, sets the terminal cursor position, then returns early. Otherwise it draws a bordered Paragraph titled code from the code prop or the content prop.

Then come the private data types. Caret is an enum with Block, Bar and Underline variants and derives Clone, Copy, PartialEq, Eq and Debug. A derive macro writes the trait impls for you. Pos is a type alias for a pair of row and column. Range, Selection, Decoration and Popover are plain structs built from Pos. Model gathers lines of chars, the cursor, caret, optional selection, decorations, optional popover and two line number flags. Geometry holds the gutter width, the scroll offsets and the text rectangle.

```mermaid
classDiagram
Model --> Selection : selection
Model --> Decoration : decorations
Model --> Popover : popover
Selection --> Range : range
Decoration --> Range : range
```

## Reading props into a Model
Lines: 100-211
is_buffer_mode is public and checks that the cursor prop is an object. caret_kind matches on get_string(props, "caret") viewed with as_deref, which turns an Option of String into an Option of str so literal patterns can match. index reads a number key as usize using the question mark operator, which returns None early from a function that returns Option. range_of builds a Range from four such reads.

The model function converts props to JSON with to_json and then reads code, cursor, selection, decorations and popover. The selection endpoints are normalized with min and max on tuples, which compare lexicographically. Decorations use filter_map with the question mark inside a closure that returns an Option, so malformed entries are dropped. The popover collects a title line, then section headings and lines flattened with into_iter and flatten over an Option, plus an ellipsis when busy. Finally the code is split on newlines into Vec of Vec of char.

## Geometry and styling
Lines: 213-295
geometry computes the gutter width from the digits of the line count plus one, capped at the area width, and a text Rect shifted right of it. The scroll offsets top and left use saturating_sub so the cursor stays visible, with no underflow.

tone_style matches a tone name to a Style. Syntax tones such as keyword, string and comment set a foreground color, and search, review, error and info set a background and foreground. within tests a half open range using tuple comparison. cell_style starts with the default style, layers each decoration with Style::patch, adds a dark gray background for selected cells, and reverses or underlines the cursor cell depending on the caret. gutter_label returns a relative distance for non-cursor rows when relative numbers are on, and a one-based row otherwise.

## Painting the buffer
Lines: 297-408
paint_buffer takes a mutable Buffer, an area and the props, and returns the Option of Position where the caret sits. It builds the model and geometry, then loops over screen rows. let-else breaks when a row does not exist. If there is a gutter, the label is formatted right aligned with a width taken from a named format argument and drawn with set_stringn, with the cursor row in bold white.

An inner loop goes over screen columns. It computes the text column, reads the char with get and copied, and breaks when past the line end unless the selection is linewise. Each cell is indexed in the buffer by an x, y tuple, gets its char, with tabs and missing chars turned into spaces, and its style, and the caret position is remembered when the cell is the cursor. Indexing into a Buffer with a tuple borrows it mutably for just that statement.

paint_popover sizes the box from the longest line, clamps it to the area, and places it below the anchor if it fits, above if not, and at the bottom otherwise. It clears the rectangle with Clear, draws a bordered Block, and writes each line, bold for headings.

```mermaid
flowchart LR
A[props] --> B[model]
B --> C[geometry]
C --> D[paint rows]
D --> E[paint popover]
D --> F[caret position]
```

## Pointer and key input
Lines: 410-519
pointer_cell maps a screen position to a text cell. It returns None outside the area, clamps the row to the last line and the column to the line length, so pressing past the end gives the end of the line.

key_payload converts a crossterm KeyEvent into a Value shaped like a web keyboard event. It ignores releases, matches on the KeyCode enum to produce a key and a code string pair, maps BackTab to Tab with shift set, handles function keys with format!, and returns None from the wildcard arm for keys with no web name. The payload carries the editor id, key, code, modifier flags and repeat flag, built with the serde_json json! macro and from_json.

key_event returns the event name and payload for a buffer-mode block that declares onKey. emit_key does the same but queues the event on the RenderContext and returns whether it did. emit_pointer queues the event named by a prop, such as onPointerDown or onHover, with the row and column. All three use let-else to bail out with false when something is missing.

```mermaid
sequenceDiagram
Terminal->>key_payload: KeyEvent
key_payload-->>emit_key: Value payload
emit_key->>Context: queue_event onKey
Terminal->>emit_pointer: x and y
emit_pointer->>Context: queue_event row and col
```

## How the crate uses it
Lines: 519-519
The public functions are meant for the shell's event loop, which is defined elsewhere in the crate. It checks is_buffer_mode, forwards key and pointer input through key_event, emit_key and emit_pointer, and the registry looks the renderer up by its pattern name.
