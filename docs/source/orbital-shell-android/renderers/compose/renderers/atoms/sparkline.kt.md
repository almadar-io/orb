## What this file is for
Lines: 1-13
sparkline.kt defines SparklineRenderer, the Compose function for the sparkline pattern, a tiny line chart without axes, used inside cards and tables. It draws with Compose's Canvas. It is in generated.patterns.core under atoms, uses the standard imports and the shared renderer signature.

## Reading the data and color
Lines: 14-33
The function reads the palette and the data array. mapNotNull turns each item into a float: a primitive is read with contentOrNull and toFloatOrNull, and when that gives null, the elvis operator tries an object's value field with the same conversion. An item that gives no number is dropped. mapNotNull both maps and filters in one pass.

The color prop defaults to auto. A when without a subject picks the color: auto with more than one point gives success if the last value is at least the first and error otherwise, auto with fewer points gives the muted foreground, and any other name goes through almadarTone. This is a small rule for trend colors, stated in code and not hidden.

strokeWidth defaults to 2 and filled comes from the fill prop. box is the incoming modifier with a width and height in dp, 80 by 32 by default.

```mermaid
flowchart LR
A[data array] --> B[points]
B --> C[auto color]
B --> D[Canvas]
```

## Drawing the line
Lines: 34-58
With fewer than two points the function draws an empty Spacer of the same size, so the layout does not jump. Otherwise it finds the lowest value with min and a range with max minus low, kept above 0.0001 with coerceAtLeast to avoid dividing by zero.

Canvas gets the box with an aria-label, defaulting to Trend. In the DrawScope the step is the width over the number of gaps. A Path is built with forEachIndexed: x is the index times the step, y is the height minus the scaled value, with the first point using moveTo and the rest lineTo. When fill is set, a second Path copies the line, runs down to the bottom corners and closes, and is drawn at fifteen percent opacity. The line is drawn last with a Stroke whose width is multiplied by density so the thickness is the same on any screen.

```mermaid
sequenceDiagram
participant Renderer
participant Canvas
Renderer->>Canvas: points and color
Canvas->>Canvas: build path
Canvas->>Canvas: fill then stroke
```

The registry maps sparkline here.
