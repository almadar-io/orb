## What this file is for
Lines: 1-51
Sparkline is a tiny inline trend chart drawn as an SVG polyline from a list of numbers. The header says it was extracted from the StatCard sparkline path so that any row can use it.

SparklineColor is a union that includes auto. SparklineProps extends A11yProps. The data field is typed readonly number[], which promises the component will not change the array. Other fields are color, width, height, strokeWidth, fill and className, each documented with defaults.

COLOR_VAR is a Record keyed by Exclude of SparklineColor and auto, mapping each color to a CSS variable string. Auto is resolved separately by the component.

## Computing the points
Lines: 53-76
Sparkline is a React.FC with defaults of 80 by 32 pixels. A series shorter than two points returns null, since no line can be drawn.

The code pads the drawing area by two pixels, then finds the minimum and maximum using Math.min and Math.max with spread. The range falls back to 1 when max equals min, using the or operator, to avoid division by zero. Each value is mapped to a point: x is spread evenly over the width, and y is flipped, because SVG's y axis points down, so higher values sit higher. The strings are joined with spaces, which is the format the points attribute expects.

```mermaid
flowchart LR
A[data array] --> B[min and max]
B --> C[points string]
C --> D[polyline]
```

## Color, area and markup
Lines: 78-112
With auto, the color is success when the last value is at least the first and error otherwise. Any other value is looked up in COLOR_VAR. When fill is on, areaPath is built as a closed path from the bottom left, along the points, to the bottom right. Otherwise it is null.

The svg is aria-hidden unless the caller says otherwise, using nullish coalescing, since it is decorative. It draws the optional area at low opacity and the polyline with round caps and joins. KPI cards and list rows elsewhere in the crate use this atom.
