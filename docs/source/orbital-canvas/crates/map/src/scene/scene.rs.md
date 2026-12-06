## What this file is for
Lines: 1-27
This module defines what a mapped scene is: the display-list packet plus the records a host needs to turn a tap, drag or key into an event. It is declared at the crate root as the public scene module of orbital-canvas-map. The imports bring in GameRenderPacket and Rect from orbital_canvas_base, serde_json's Value, and HashMap. The file holds data types and a few small methods, with no drawing.

ViewCommand is a Copy enum with ZoomIn, ZoomOut and Reset, matching the web graph header's view buttons. Its parse function takes a string slice and returns an Option of Self, using a match on string literals with a wildcard arm that gives None. Option is the language's way of saying a value may be absent without using null.

## Scene memory and events
Lines: 28-100
SceneMemory is what a renderer keeps between re-maps. It derives Default, so a fresh memory is built with all fields empty. It holds the pattern it belongs to, settled graph positions in a HashMap keyed by name, a laid_out flag, the view as an optional tuple of zoom and offsets, pending pan, zoom and press gestures, and two caches typed from crate::game_canvas_2d, defined elsewhere. Gestures queue raw deltas here and the mapper later turns them into view changes.

Emit is a struct with an event name, an argument name and a payload Value. Its delivered method shows borrowing: it takes self by shared reference and returns an owned Value, cloning the payload when arg is empty and otherwise wrapping it in an object with the json macro keyed by the argument name. Hit pairs a Rect with a Vec of Emit. Drag describes a draggable region with its scale, origin, maximum position, id, event names per move, and a pin flag.

```mermaid
classDiagram
SceneMemory --> ViewCommand : pending_view
Hit --> Emit : emits
Drag --> Rect : rect
Hit --> Rect : rect
```

## Pointer, semantic and text records
Lines: 102-211
PointerEvents holds five optional event names for down, up, enter, leave and move. PointerRegion adds an id, a rect, a rotation, flags for wheel, zoom wheel, fixed and drag, and an optional origin offset. SemanticNode is one node of a canvas's accessibility tree with a role, name, value, checked and disabled state, focus, caret and selection, heading level, link address, expanded flag, owner id, order and rect. Most of these are Option fields, so a node carries only what applies.

TextHitLine and TextHit describe laid-out text lines. TextHit's index_at method returns the caret index nearest a point. It uses a closure named dist to measure how far y is from a line band, picks the line with iterator min_by, and total_cmp, which orders floats totally, then picks the nearest edge with enumerate and another min_by. The question mark after each returns None when there are no lines or edges. The result adds the line's start to the edge index. Measured records the size of text asked to be measured.

## MappedScene and hit testing
Lines: 213-261
MappedScene is the result of mapping: the packet, then hits, drags, double hits, a pannable flag, pointer regions, measured text, text hits, semantic nodes, live 3D scenes and an optional prepared document, the last two typed from game_canvas_2d. It derives Default so the constructor drawn can fill only the packet with struct update syntax, the double dot followed by Self::default.

The emits_at method returns a borrowed slice of Emit and delegates to the free function emits_in. That function walks the hits in reverse, so the topmost in paint order wins, finds the first whose rectangle contains the point, and returns its emits as a slice, or an empty slice through map_or. The return type carries an elided lifetime tying the result to the hits slice.

Hosts hold a MappedScene and call emits_at on each tap. Other modules in the crate, such as the 2D canvas mapper, construct these values and fill them.
