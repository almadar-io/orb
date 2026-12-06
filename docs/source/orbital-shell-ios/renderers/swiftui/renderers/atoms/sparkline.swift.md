## What this file is for
Lines: 1-5
This file renders the sparkline pattern, a tiny line chart without axes. It is in the atoms tier of the iOS SwiftUI renderers and defines a Shape, SparklineShape, and a view, SparklineAtomView.

## The shape
Lines: 6-33
SparklineShape conforms to Shape and stores the values, a closed flag and an inset. Its path(in:) method returns an empty path unless there are at least two values, with the minimum and maximum read in one guard let. The span is the difference between high and low, or 1 when the values are all equal, to avoid dividing by zero.

For each value it computes a point: x spreads the index evenly across the width, and y maps the value into the height, flipped so higher values are higher on screen. When closed, the path starts at the bottom left, runs through the points and returns along the bottom to close an area. Otherwise it starts at the first point and draws a line through the rest. The same shape therefore draws both the stroke and the optional filled area.

```mermaid
flowchart LR
A[values] --> B[min and max]
B --> C[points]
C --> D[Path]
```

## The view
Lines: 35-59
SparklineAtomView reads the data array and keeps only the numbers with compactMap. Width and height default to 80 and 32, and strokeWidth to 2. The tint is chosen by the color prop: auto picks the success color when the last value is at least the first and the error color otherwise, and any other name goes through AtomKit.tone.

When there are at least two values, a ZStack draws the closed area at 0.15 opacity if fill is true, then the line stroked with round caps and joins. The frame is fixed, and the view is hidden from accessibility unless aria-hidden is set to false.

```mermaid
stateDiagram-v2
[*] --> Empty
Empty --> Drawn : two or more values
```

## The renderer
Lines: 61-68
SparklineRenderer wraps the view in AnyView and CorePatternRegistry stores it under sparkline.
