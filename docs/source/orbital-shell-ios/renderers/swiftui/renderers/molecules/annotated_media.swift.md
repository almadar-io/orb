## What this file is for
Lines: 1-50
This file draws annotated media on iOS: an image or a block of content with numbered pins on top that a user can place and select. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only.

AnnotatedMediaMoleculeView is a struct that conforms to View with the props as an AnyCodable value, defined elsewhere, and an onEvent closure. A private nested struct Pin holds an id, a number, percent coordinates, a label and a resolved flag. The computed pins property reads the pins array, uses enumerated to get an index for numbering, and compactMap to drop pins that lack an x or a y. A closure that returns nil from compactMap removes that element.

The body branches on the mediaType prop. For content it draws a BoxRenderer with the children and puts the pin overlay on top, using GeometryReader to learn the size. For video it hands over to FallbackRendererView, defined elsewhere. Otherwise it draws an ImageRenderer with the overlay on top.

```mermaid
flowchart LR
A[mediaType] -->|content| B[BoxRenderer]
A -->|video| C[Fallback view]
A -->|image| D[ImageRenderer]
B --> E[overlay]
D --> E
```

## Overlay and pins
Lines: 52-101
The overlay method returns a ZStack. When capturing, it holds a clear rectangle with a SpatialTapGesture that calls place with the tap location. Then it draws a badge for each pin, positioned with percent coordinates multiplied by the size. The badge method draws a circle filled with muted or primary color depending on resolved, a ring that is thicker when the pin is the active one, and the pin number in bold. It sets a tap handler, hides its children from accessibility, and labels the element with the pin label or its number, with the button and selected traits.

percent converts a point to a percent of an extent, clamps it between 0 and 100 and rounds to one decimal. place sends the place event with x, y and a time of zero when placing is allowed, the event name is set and the size is positive. select sends the pin select event with the pin id. The guard statement exits early when a condition fails. Events carry envelopes from eventEnvelope, a helper defined elsewhere.

```mermaid
sequenceDiagram
participant U as User
participant O as Overlay
participant K as onEvent
U->>O: tap at point
O->>O: percent of size
O->>K: place event with x and y
```

## The renderer entry point
Lines: 104-111
AnnotatedMediaRenderer is a ViewBuilder function with the shared signature of renderers in this folder. It wraps the molecule in AnyView so a registry elsewhere can call it by pattern name.
