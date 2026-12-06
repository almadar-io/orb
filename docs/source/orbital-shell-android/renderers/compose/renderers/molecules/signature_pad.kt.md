## What this file is for
Lines: 1-33
This file defines SignaturePadRenderer, a drawing area where the user signs with a finger, with Clear and Confirm buttons. It is a molecule in the Android shell. The signature is the usual props, modifier and onEvent. A long list of imports brings in the Android Bitmap, Base64 and Canvas classes together with Compose gesture and drawing classes.

## Exporting the signature
Lines: 34-56
signatureDataUrl is a private function that turns a list of strokes into a PNG data URL. Each stroke is a list of Offset points. It returns null if the size is zero, which keeps the failure in the type. It creates an ARGB Bitmap and an Android Canvas, and a Paint built with apply, which runs a block with the paint as receiver. The paint is a round, anti-aliased stroke. For each non-empty stroke it builds an Android Path, with a single point drawn as a dot by a zero length line, and draws it. Finally it compresses the bitmap to PNG bytes and returns a data URL made with Base64 in NO_WRAP mode.

```mermaid
flowchart LR
A[strokes] --> B[Bitmap and Canvas]
B --> C[PNG bytes]
C --> D[data URL]
```

## State and the three modes
Lines: 57-86
The renderer reads many props: readOnly, an existing value, labels, three event names, ink color and width and height. The ink color is converted with almadarCssColor when set. State holds the finished strokes in a mutableStateListOf, an observable list, the stroke being drawn, and the measured pad size. signed is true when there is any ink or an existing value. snapshot is a local function that exports the strokes and returns JsonNull if no image can be made.

A chain chooses a loading renderer, an error renderer or the pad itself.

## Drawing area and gestures
Lines: 87-136
A Column draws a card around the label, the pad and the buttons. The pad Box is clipped and bordered, dimmed when read only, and measures itself with onSizeChanged. pointerInput keyed on readOnly installs detectDragGestures only when editing is allowed. The start callback begins a stroke with the touch point, drag appends the new position to current, and the end of the drag adds the stroke to the list, clears current and, if a change event exists, sends the exported image. A cancel clears the stroke in progress.

Inside, an existing value is shown as an image until the user draws. A Canvas then draws all strokes, including the one in progress, with round caps and joins.

```mermaid
stateDiagram-v2
[*] --> Empty
Empty --> Drawing : drag start
Drawing --> Signed : drag end
Signed --> Empty : Clear
```

## Buttons
Lines: 137-161
A helper caption sits under the pad. When not read only, a Clear button empties the strokes and sends the change event with null and the clear event. A Confirm button, shown when a sign event exists, sends it with the exported signature. Both are disabled until something is signed. The renderer registry of the shell maps the signature pad pattern to this function.
