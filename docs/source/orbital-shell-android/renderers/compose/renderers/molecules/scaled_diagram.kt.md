## What this file is for
Lines: 1-26
This file defines ScaledDiagramRenderer, a container that lays out its children at their natural size and shrinks them to fit the screen width, never enlarging. It is a molecule in the Android shell and ports a web component of the same name, as the comments say. The imports bring in the low level Layout composable and TransformOrigin for scaling.

A private const val, MIN_DIAGRAM_WIDTH, is 200. A diagram narrower than that is not worth scaling. Constants declared at the top level with const are inlined at compile time.

```mermaid
flowchart LR
A[children] --> B[measure natural size]
B --> C[scale to column]
C --> D[layout]
```

## Measuring and scaling
Lines: 27-54
The function checks the layout direction from LocalLayoutDirection, and converts the minimum width to pixels with with(LocalDensity.current). It wraps its content in CompositionLocalProvider with LocalAlmadarCanvasNaturalSize set to true, which tells child canvases to use their natural size instead of filling the parent.

Layout is the custom layout API. It takes a content lambda, here a Column of children drawn through RenderChild, a modifier that fills the width and clips, and a measure policy lambda that receives measurables and constraints. The policy measures the first measurable with only the height constraint, so the width is unbounded and the diagram takes its natural width. The scale is the smaller of 1 and the available width divided by the diagram width, applied only when the diagram is at least the minimum width and the width is bounded. The box takes the available width, with its height set to the scaled height, rounded and constrained.

Inside layout, placeRelativeWithLayer places the diagram at the origin and applies scaleX and scaleY through a graphics layer. The transform origin is the leading top corner, which becomes the right top corner when the direction is right to left. Scaling through a layer does not change the measured size, which is why the policy computes the scaled height itself.

```mermaid
sequenceDiagram
participant Layout
participant Child
Layout->>Child: measure with free width
Child->>Layout: natural size
Layout->>Layout: compute scale
Layout->>Child: place with scale layer
```

The renderer registry of the shell maps the scaled diagram pattern to this function.
