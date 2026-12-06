## What this file is for
Lines: 1-62

This file defines SignaturePad, a canvas on which a person draws a signature with a mouse or finger. The header says the canvas is the only low-level element, necessary for drawing, and everything around it is built from atoms and molecules. It follows the component interface: events through the event bus, plus isLoading, error and className props. It sits in the web renderer's molecules folder and uses Card, Typography, Button, Box, VStack, HStack, the LoadingState and ErrorState molecules, and two lucide-react icons.

SignaturePadProps extends A11yProps. It has a label and helper text, strokeColor and strokeWidth, height, readOnly, an existing signature value as an image url, an onChange that receives a data url or null, a signEvent typed EventEmit with a signature string and a clearEvent with an empty payload. The capabilities tag lists phrases that tooling uses to describe the component.

## State and loading an existing value
Lines: 63-102

The component destructures defaults, such as a stroke width of two and a height of 200. Labels fall back to translations with the nullish operator. It keeps a ref to the canvas, a flag for whether the pointer is drawing, and whether a signature exists, initialized with a double negation of value.

An effect runs when value changes. It gets the 2D context from the canvas, bails if there is none, creates an Image, and on load clears the canvas, draws the image at the origin and marks the signature present. The image src is set last. The non-null assertion on canvasRef.current inside the load callback is used because the callback runs later, after the earlier check.

## Drawing
Lines: 103-185

getCoords takes a union event type: a mouse event or a touch event. The expression "touches" in e is a type guard using the in operator, which narrows the union to the touch event. It subtracts the canvas rectangle's left and top to get canvas-relative coordinates, and returns zero when no canvas exists.

startDrawing, for a non-read-only pad, begins a path at the pointer and sets isDrawing. draw does nothing unless drawing, and otherwise sets the stroke color, with a CSS variable as the default, the width, round caps and joins, then adds a line to the new point and strokes it. stopDrawing ends the stroke, marks a signature present and calls onChange with canvas.toDataURL for a PNG data url, using nullish coalescing to produce null when there is no canvas. clearSignature clears the rectangle, resets the flag, reports null and emits the clear event. confirmSignature reads the data url and emits the sign event with it.

Each handler is a useCallback with its dependency list, so the canvas handlers are stable between renders.

```mermaid
stateDiagram-v2
[*] --> isDrawing : startDrawing
isDrawing --> hasSignature : stopDrawing
hasSignature --> isDrawing : startDrawing
hasSignature --> [*] : clearSignature
```

## Rendering and the crate
Lines: 186-272

Early returns show the LoadingState while loading and the ErrorState with the error message when there is an error, which keeps the main markup free of those cases.

The main result is a Card with a VStack. The canvas has a fixed internal width of 600 pixels and the given height, and CSS stretches it to the container width. touch-none stops the browser from scrolling during a touch draw. It has role img and an aria-label, and the passthrough attributes are spread before the mouse and touch handlers so the handlers win. The mouse leave handler also stops drawing so a stroke ends when the pointer leaves.

Below, helper text and, when not read-only, a Clear button and, if a sign event exists, a Confirm button, both disabled until a signature is present.

One caveat visible in the file: the stroke is drawn in canvas pixels while the canvas is scaled by CSS, and getCoords uses client coordinates without scaling, so the stroke position depends on the displayed size matching the canvas size. The component is exported by name with a displayName, and its callers are defined elsewhere.

```mermaid
flowchart TD
A[SignaturePad] --> B[LoadingState]
A --> C[ErrorState]
A --> D[Card]
D --> E[canvas]
D --> F[confirmSignature]
```
