## What this file is for
Lines: 1-21
BufferCodeBlock is the buffer mode of CodeBlock, the code viewer of the web renderer. In this mode the program that drives the UI owns the text, the cursor, the modes and the meaning of every key. This component only paints those and emits raw input events. The header says nothing here edits text, moves the caret or interprets a key, and it cites the EXEC-BOUND rule, which keeps hosts from evaluating program logic.

The event contract lists what it emits on the event bus: every keydown with the key, code and modifier flags, pointer down and hover with a row and column, and editor focus and blur. Types such as CodeBlockProps, CodeCursor, CodeDecoration, CodeSelection and EditorCaret are imported from CodeBlock, and the focus context from a providers module.

## Tones and caret styles
Lines: 18-52
FONT, LINE_PX and PROBE are constants. LINE_PX is 19.5, which is 13 pixels times 1.5, the line box that the editable surface also uses. SYNTAX_TONES and ANNOTATION_TONES are Record objects from a tone name to a CSS colour. The tint helper builds a CSS color-mix string from a theme variable and a percentage. caretStyle takes an EditorCaret and returns a React.CSSProperties object: a bar and an underline use an inset box shadow, and a block swaps the colours.

## Cells and runs
Lines: 54-134
Cell and Run are interfaces: a cell is one character with its colours, tones, label, selected flag and optional caret; a run is a stretch of text that shares one cell style. The helper before compares two row and column positions.

runsOf builds the runs for one row. It makes a cell per character plus a virtual end-of-line cell, so the caret can sit after the last character. It applies decorations by walking the columns they cover, then marks selected cells. A selection may be written backwards, so the code works out the minimum and maximum corners first. A linewise selection marks the whole row. The cursor puts its caret on a cell. Finally the cells are merged into runs: neighbouring cells join when neither has a caret and their style keys match, which keeps the DOM small. Returning an object with two fields is how the function gives back both results.

```mermaid
flowchart LR
A[chars] --> B[cells]
B --> C[decorations]
C --> D[selection and caret]
D --> E[runs]
```

## Component setup and scroll effects
Lines: 136-217
BufferCodeBlockProps is CodeBlockProps intersected with a required cursor, so the cursor is mandatory here. The function takes many props with defaults, such as the 60vh maxHeight and a block caret, and returns React.ReactElement.

Several useRef calls hold DOM elements and the last hovered cell. useMemo splits the text into lines of characters with Array.from, which keeps characters outside the basic plane whole, and builds a Map from row to the decorations touching it. charWidth uses a hidden probe of ten zeros to measure one character.

Two useLayoutEffect hooks run after layout and before paint. The first scrolls the container so the cursor stays visible, vertically using LINE_PX and horizontally using the measured width. The second decides whether a popover should flip above the line when there is no room below.

## Input handlers
Lines: 219-259
cellOf converts a pointer event into a row and column. It looks for the nearest element with a data-row attribute using closest, otherwise computes the row from the y position, and divides the x offset by the character width. handleKeyDown ignores composition events, calls preventDefault, and emits the key event with the satisfies operator, which checks the object against EditorKeyEvent without widening its type. handlePointerDown focuses the surface and emits the position. handlePointerMove emits a hover event only when the cell changes. gutterNumber gives a relative or absolute line number.

```mermaid
sequenceDiagram
User->>Surface: keydown
Surface->>EventBus: UI onKey
EventBus->>Program: raw key
Program->>Surface: new props
```

## Rendering
Lines: 261-406
The root Box has role textbox, aria-readonly and tabIndex zero, with focus and blur handlers that update the editor focus context and emit events. Inside, a scroller holds an optional sticky gutter with line numbers, then the lines. Each row is a Box with a data-row attribute holding runs as spans. Data attributes such as data-caret, data-selected and data-tone are added with conditional object spreads. An optional popover note is positioned from the row and column, with a title, sections and a busy marker.

## How the crate uses it
Lines: 406-406
The file exports BufferCodeBlock only as a function. The CodeBlock module, which this file imports types from, is where the buffer mode is selected; this file does not show that call.
