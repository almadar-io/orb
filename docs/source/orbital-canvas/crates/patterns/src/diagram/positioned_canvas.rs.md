## What this file is for
Lines: 1-12
This module is the Rust twin of PositionedCanvas.tsx. It draws a floor plan: items with a status-coloured border, round, square or rectangular, each placed at its own x and y. When the canvas is editable, a tap toggles selection, a drag moves an item and the move is reported through event names given in the props, and a tap on the plan clears the selection. It lives in the diagram module of the patterns crate and imports Pen, Ink, frame and tint from draw, the Drag, Emit, Hit and MappedScene scene types and the packet Rect and TextAlign.

## Status and Shape enums
Lines: 14-79
Status is a Copy enum with five variants: Empty, Seated, Ordered, AwaitingBill and Cleaning. Its impl block has parse, which maps an optional string to a variant with a match and a default arm, label, which returns static text, and tone, which maps a status to a theme tone name. An or-pattern such as Empty or Cleaning shares one arm. Shape has Round, Square and Rectangle and a size method returning a width and height tuple.

Both enums derive Clone and Copy, so methods can take self by value. Because the matches are exhaustive, adding a status forces every method to be updated by the compiler.

```mermaid
classDiagram
Item --> Status : status
Item --> Shape : shape
Status --> Tone : tone
Shape --> Size : size
```

## Icons and item parsing
Lines: 81-176
icon draws a small glyph for Seated, Ordered and AwaitingBill using lines, circles and polylines in a 24 unit grid scaled by the icon size. A closure named p maps grid points to canvas points. Arrays of tuples are mapped to points with the array map method, which consumes the array and returns another of the same length. The last arm does nothing for other statuses.

Item is a struct of owned fields. parse_items reads the items array from the props with a chain of get and and_then calls. filter_map with a question mark inside a closure that returns Some of an Item skips any row without a string id. Option helpers supply defaults and filter out empty server names. count_text prints whole numbers without a decimal.

## The map function
Lines: 178-390
map builds a frame and Pen, clears the ground and draws the plan border. It reads editable and the selected id, and a closure named tap reads an event name prop as Option of String, ignoring empty strings. The closure select_emits builds the list of Emit values for a selection, with one old-style argument form and one payload form, using json! for the payload. Capturing variables by reference in closures is how it shares select_event and on_select without cloning them.

If the plan has select wiring, a full-plan hit region is pushed first so item regions, pushed later, win on top. For every item it draws an optional selection ring, then a circle or rounded rectangle with the status border. A match on the pair of status and party picks the caption, either party over capacity or Cap with the number. The expression with then and flatten shows a server name only when seated. Content height is computed from the number of rows to centre the text vertically.

Each item gets a Hit region in scene coordinates computed from the transform, and when editable with a move event it also gets a Drag record with bounds, scale, origin and the list of events built by flattening two options. The finished scene has the drags field assigned afterwards.

```mermaid
flowchart LR
A[parse_items] --> B[map]
B --> C[icon]
B --> D[badge]
B --> E[Hit regions]
B --> F[Drag records]
```

## Wash and badge
Lines: 392-427
mix_wash blends the ink tone into the ground at 6 percent for a cleaning table. badge draws a pill with the status label at the top right of a selected item: it measures the text, paints an opaque ground pill first so translucent fill does not show through, then the tinted pill with a border and centred text.

## Tests and crate use
Lines: 429-592
The tests use a restaurant floor sample. They check the caption text, that only the selected item shows the badge, tap toggling and clearing, a read-only plan, drag limits using the 144 by 80 rectangle size, border tones by status, and that rows without an id are skipped. The diagram module dispatch calls map for the name positioned-canvas. Drag, Hit and Emit are defined in the scene module elsewhere in the crate.
