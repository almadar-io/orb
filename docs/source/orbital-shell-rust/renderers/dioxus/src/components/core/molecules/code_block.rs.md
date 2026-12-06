## What this file is for
Lines: 1-42
This file renders the code-block pattern. It mirrors the web CodeBlock molecule and has three modes: a plain read-only block, a viewer with tabs, line numbers and diffs, and an editor buffer drawn cell by cell. The header says syntax coloring is not carried for the plain block because no Rust highlighter is a dependency. It sits in the core molecules folder of the Dioxus renderer crate.

CodeBlockRenderer is a unit struct. Constants hold the card class, a monospace font stack and a chunk size of four hundred lines. BlockProps carries the props, an owned view and the registry. DiffRow holds the display parts of one diff line.

## Diffs and plain text
Lines: 43-150
diff_style maps a kind to a background class, a prefix character and a text class. diff_rows returns an Option of rows. If the props contain an authored diff array, it is mapped. If the mode is diff, it reads the old and new values with the question mark operator and calls compute_line_diff, defined elsewhere, then maps its LineDiffKind enum to a style with a match. Otherwise it returns None.

max_height reads a string or a number and falls back to sixty viewport height units. plain_chunks splits the code into chunks of four hundred lines and draws each as its own div with content-visibility auto, so the browser skips painting chunks that are off screen. The width is set with the ch unit from the widest line. numbered_lines draws one span per line with a number cell, and chooses a wrapping style from a flag.

```mermaid
flowchart LR
A[props] --> B[diff rows]
A --> C[plain chunks]
A --> D[numbered lines]
```

## Buffer cells and tones
Lines: 151-342
The editor buffer is a grid of cells. CaretShape is an enum with Block, Bar and Underline, and it derives Copy, so it can be stored in a cell by value. BufferCell holds a column, a character, an optional caret, a selected flag, and an optional syntax and annotation tone as static strings.

Two constant tables of pairs map tone names to CSS color variable names. syntax_tone and annotation_tone look a name up and return the static string from the table, so a cell stores a static reference and never an owned string. tone_token returns the variable instead. mix builds a color-mix CSS value for a translucent color. position reads two numbers and rejects negatives, with the question mark in a tuple, so both values must be present.

buffer_lines builds the grid. It reads the code, the cursor, the selection with its range and linewise flag, and the decorations. Decorations whose tone is neither a syntax tone nor an annotation tone are dropped by filter_map. Each line of code becomes a row of cells, and one extra space cell is chained on the end so the caret can sit after the last character. For each cell it sets the caret, the selection and the decorations in order, so a later decoration wins over an earlier one. cell_style builds the inline style from a cell. caret_name returns a string for a shape. gutter_labels returns line numbers, which can be absolute or relative to the cursor row, using abs_diff for the distance.

```mermaid
stateDiagram-v2
[*] --> Plain
Plain --> Syntax : syntax decoration
Plain --> Annotation : annotation decoration
Plain --> Selected : in selection
Plain --> Caret : at cursor
```

## Popover, events and the buffer surface
Lines: 343-556
PopoverModel holds the start position, a title, sections of a heading and lines, and a busy flag. popover_model reads it from the props and returns None if the popover value is not an object. emit_to sends an event when both a sink and an event name exist. cell_payload builds the payload with the editor id, row and column.

buffer_surface draws the editor as a focusable textbox. It takes the props, the sink and two signals, one for the mounted element and one for the hovered cell. It reads the event names for keys, pointer down, hover, focus and blur, with defaults for focus and blur, and builds the gutter with bool::then.

Callbacks are Dioxus function handles that can be cloned into many closures. focus_surface focuses the mounted element in a spawned task. press focuses it and sends the pointer down event. hover skips repeats for the same cell, using peek to read the signal without subscribing, and otherwise sets it and sends the hover event.

The rsx has an onkeydown handler that ignores composing input, calls prevent_default, and sends a payload with the key, the code and the modifier flags. Mouse handlers on the surface, the row and each cell all call press, with stop_propagation on the inner ones so the innermost target wins. Each cell is a span with data attributes for its caret, selection, syntax and annotation, and the row scrolls into view when it holds the cursor. An optional popover is positioned from the row and column using em and ch units.

```mermaid
sequenceDiagram
participant U as User
participant S as Surface
participant K as EventSink
U->>S: key down
S->>K: onKey with key and modifiers
U->>S: mouse down on a cell
S->>K: onPointerDown with row and col
```

## The Block component
Lines: 557-680
Block is the component for all other modes. It holds signals for word wrap, the active file tab, the mounted surface and the hovered cell. A relay callback handles the two local events, __cb:wrap and __cb:tab, by changing signals, and a derived view routes the toolbar button clicks to it. A closure named render shortens the registry calls.

It returns early for loading, with a loading-state spec, and for an error object, with an error-state spec. If the props contain a cursor object it returns buffer_surface, using the caller's sink so the caller receives the buffer events. Otherwise it reads the language, files, title, mode and flags. It decides it is a viewer if any viewer feature is used, such as a title, files, line numbers, a diff or actions. A viewer with no code and no diff shows an empty-state spec.

## Viewer toolbar and body
Lines: 681-900
For a viewer, the tab strip is built with bool::then only when there is more than one file. The icon, title, language badge, wrap button, copy button and action badges are all specs. Diff rows become elements with line numbers and prefix characters when diff data exists. The code is drawn with numbered_lines or plain_chunks. The final rsx lays out the tabs, the toolbar and a scrolling region, and returns early with return.

The plain block starts after that: it reads the badge and copy flags, builds the copy button with classes that show it on hover, builds the language badge, and starts the rsx for the dark code container.

## The plain block and the renderer
Lines: 901-931
The plain block shows an optional header with the badge and copy button, or just the copy button, then a scrolling region with the code through plain_chunks on a dark background. The DioxusPatternRenderer impl mounts Block with cloned props, an owned view and a registry clone.

## Tests
Lines: 932-1083
The buffer_tests module is compiled only for cargo test. A helper turns a serde_json value into a Value. The tests check the cell grid: the block caret covers the character at its column, the bar and underline shapes follow the caret prop, a caret at the end of a line sits on an extra space cell, linewise and charwise selections paint the right cells, syntax tones set text color and annotations set background, later decorations win, the popover model reads its fields and treats null as none, and relative gutter labels count distance from the cursor row.

## DOM tests
Lines: 1084-1327
The buffer_dom_tests module is compiled only for tests with the native feature on a non-wasm target. It builds a real document with DioxusDocument from the Blitz renderer, using thread_local storage for the events and the props because the app function must be a plain function. The helpers mount a spec, settle layout, find a point on a node and send mouse events.

The tests check that buffer mode appears only with a cursor, that the popover renders its parts, that relative gutter labels show in the DOM, that a key down sends every payload field, that a composing key down sends nothing, and that a press sends the pointer down event and a repeated hover over one cell sends only one hover event.
