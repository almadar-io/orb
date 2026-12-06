## What this file is for
Lines: 1-17
This file renders the scaled diagram molecule, a container whose content keeps its natural size but shrinks to fit a narrow column. The doc comment says it mirrors the web component ScaledDiagram.tsx: content scales down, never up, once its width reaches a minimum, anchored at the leading top, and the box is as tall as the scaled content. It lives in the iOS shell's SwiftUI renderers in the molecules tier.

ScaledDiagramView is a struct conforming to View. It reads the layoutDirection and theme from the environment and keeps two State values: natural, the content's own size, and available, the column width. A static constant minDiagramWidth is 200 points.

## The body
Lines: 18-36
The scale is computed only when the natural width reaches the minimum and the available width is positive. It is the smaller of one and available divided by natural width, so the content never grows. The anchor is the top trailing corner in a right to left layout and the top leading corner otherwise.

The trick is in the structure. A clear view takes the full width and a height of the natural height times the scale, and reports its width through onGeometryChange into available. The real content sits in an overlay, so it can be wider than the box without widening the layout. Inside the overlay, the children are fixedSize so they take their natural size, an environment flag tells children to use natural canvas size, and a second onGeometryChange stores their size into natural. The scaleEffect then shrinks the content around the anchor, and clipped hides any overflow.

```mermaid
flowchart LR
A[Clear box] --> B[available width]
C[Overlay content] --> D[natural size]
B --> E[scale]
D --> E
E --> F[scaleEffect]
```

## The public renderer
Lines: 39-46
ScaledDiagramRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The shell's renderer registry, defined elsewhere, calls it for the scaled diagram pattern.

```mermaid
sequenceDiagram
participant B as Clear box
participant C as Content overlay
B->>C: width available
C->>B: natural size
B->>B: height equals natural times scale
```
