## What this file is for
Lines: 1-52

This file defines DesignSelectionOverlay, a Figma style editor drawn over the element selected on a paused canvas card. Its edits are written as Tailwind classes on that element, using the design-classes module of the renderer so every class compiles. The header lists the controls: resize handles that set a fixed size, hug or fill; gap and padding handles on a layout container; and a bar that sets the direction, the alignment grid, space between and wrap.

The imports bring in React hooks, Box, Icon, Input and useTranslate, geometry helpers and types from lib/selection-geometry, and many helpers from lib/design-classes: layoutOf, sizingOf, snapToSpacingStep, spacingOf, withLayout, withSizing, withSpacing and defaultSpacingStepPx, with several types. Those helpers are defined elsewhere.

Three types describe interaction state. ResizeEdge is a union of e, s and se. Drag is a discriminated union: each member has a kind field with a literal value, resize, gap or padding, and fields that depend on it. A check on kind lets TypeScript narrow the type in each branch. Typing is a smaller union for a value typed after a click. CLICK_SLOP_PX is three pixels, below which a press is a click, not a drag. OPPOSITE is a Record that maps each padding side to its opposite.

## Props and small helpers
Lines: 53-87

DesignSelectionOverlayProps documents the inputs: the selected rect in card coordinates, the child rects, an axis that is null when the element is not a layout container, an optional alignment, its classes or null when className is a binding and cannot be edited, the zoom, a layoutBar flag, a pxOfStep function, the rendered spacing and an onChange callback receiving the next class list.

sizeLabel returns Hug or Fill or the rounded pixel size for an axis, using sizingOf. GRID is a readonly list of start, center and end, and ROW_LABEL and COLUMN_LABEL are translation keys written as const, which makes them tuples of literal strings.

## State and drag handling
Lines: 88-182

The component keeps a drag and a typing state with useState. The scale is the zoom or one. The spacing in steps is computed through nested conditionals: null when there are no editable classes, the rendered spacing snapped to steps when known, or else read from the classes. pxOf returns the pixel value an edit starts from.

begin is a function that returns a pointer down handler, a curried function, built with useCallback. The handler stops the event, captures the pointer so moves continue outside the element, and stores the start position in the drag. move updates the drag as the pointer moves, dividing the distance by the zoom. For a resize it changes width or height depending on the edge, clamped at zero. For a gap or padding it marks the drag as moved once the distance passes the slop, using Math.hypot, and updates the pixel value, with padding sides signed to make dragging inward reduce the value.

end finishes a drag. If it never moved and is a spacing handle, it opens the typing field with the starting value. Otherwise it builds the next class list: a resize sets fixed sizing for each affected axis snapped to a spacing step, a gap sets the gap, and a padding sets its side, and with the mirror flag also the opposite side. commitTyping parses the typed text, rejects empty, non finite or negative values and applies the snapped step. toMode handles a double click on an edge: hug, or fill when the alt key is held.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Dragging : pointer down
Dragging --> Idle : pointer up after move
Dragging --> Typing : pointer up no move
Typing --> Idle : Enter or Escape
```

## Handles and the layout bar
Lines: 184-309

Current width and height come from the drag while resizing. handleProps is an object of shared class name and pointer handlers. resizeHandle returns a small Box with a cursor that depends on the edge, a pointer down handler built by begin and a double click handler. spacingBand returns a translucent Box placed over a gap or padding area, relative to the selection and at least four pixels thick. The bands for padding come from paddingHandleRects, but only when there is an axis and spacing.

The layout controls are a value built with and operators: it is false unless the bar is enabled, the element is editable, it has an axis and classes. When present it is a floating bar. Two direction buttons use as const to map over vertical and horizontal. A three by three grid maps rows and columns through cellOf, which swaps the meaning of rows and columns depending on the axis. A cell is active when its alignment matches and, unless space between is on, its justify too. Two toggle buttons set space between and wrap through withLayout. Each button stops propagation so a click does not reach the card.

## The rendered overlay
Lines: 311-401

The root is an absolutely positioned Box that outlines the selected rect, with pointer events off so the card below still works; handles turn pointer events on for themselves. It renders gap bands from gapHandleRects, padding bands for each side, the layout bar, a small input for typed spacing, three resize handles and a size label. The input is a number field that commits on Enter, cancels on Escape or blur and stops key events from reaching the canvas. The label shows the live size during a drag, the gap or padding value while dragging those, or the sizes with Hug or Fill otherwise. The last line sets displayName.

## How the crate uses it
Lines: 400-400

The file exports the props type and the function. The card editor that renders it and supplies the class list is defined elsewhere, probably the preview node in the same folder.
