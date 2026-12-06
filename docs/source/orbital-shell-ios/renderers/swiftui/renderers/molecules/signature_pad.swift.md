## What this file is for
Lines: 1-22
This file renders the signature pad molecule, a drawing area where the user signs with a finger, with clear and confirm buttons. It is part of the iOS shell's SwiftUI renderers in the molecules tier.

SignatureStrokes is a small View that holds an array of strokes, each an array of CGPoint, plus a color and a line width. Its body uses Canvas, SwiftUI's immediate mode drawing view. For each non empty stroke it builds a Path, moves to the first point, adds a line to the same point if there is only one so a tap draws a dot, adds lines to the others with dropFirst, and strokes the path with a round cap and join.

## State and exports
Lines: 24-67
SignaturePadMoleculeView is a struct conforming to View. State properties hold the strokes, a drawing flag and the pad size. The signed property is true if there are strokes or a saved value. The ink color comes from strokeColor or the theme foreground, and the width from strokeWidth, default two.

The dataURL function turns the strokes into a PNG. It builds a SignatureStrokes view at the pad size and gives it to SwiftUI.ImageRenderer at scale two, reads the uiImage and its PNG data, and returns a data URL string with base64 text, or nil on failure. The announce function sends onChange with that value, or null. The clear function empties the strokes and sends a null value and the clearEvent. The confirm function sends signEvent with the signature data.

```mermaid
flowchart LR
A[Strokes] --> B[SwiftUI ImageRenderer]
B --> C[PNG data]
C --> D[Data URL]
D --> E[onChange or signEvent]
```

## Drawing gesture and pad
Lines: 69-109
The drag function returns a DragGesture with zero minimum distance. While changing, it ignores input if readOnly. On the first change it starts a new stroke, and on later changes it appends the location to the last stroke. On end it clears drawing and calls announce, so the value is sent once per stroke.

The pad property shows the saved image when a value exists and no new strokes were drawn, and draws the strokes above it. A GeometryReader in the background records the pad size on appear and on change, a clip and border shape it, and the drag gesture is attached. Accessibility treats it as an image with a label.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Drawing : touch down
Drawing --> Drawing : move
Drawing --> Idle : touch up
```

## The body and renderer
Lines: 111-154
The body shows LoadingStateRenderer when loading and ErrorStateRenderer when an error exists, both shared molecules. Otherwise it shows a label, the pad, helper text, and, unless read only, a Clear button and a Confirm button when a signEvent exists. Both are disabled until something is signed. The clear button works locally and the confirm button sends the sign event.

SignaturePadRenderer at the end is the ViewBuilder entry returning AnyView, called by the registry defined elsewhere.
