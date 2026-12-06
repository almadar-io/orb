## What this file is for
Lines: 1-22
This file renders the svg-connection pattern, a straight line between two points used in diagrams. It can be solid, dashed or animated. Like the other svg atoms, it can be a complete svg or a line to place inside a larger svg. SvgConnectionRenderer is a unit struct with an associated NAME constant, and the trait implementation returns it as the pattern name.

## Reading props
Lines: 23-47
render reads the variant, with a default of solid. When the variant is animated, the base class is almadar-svg-flow-dash, defined in a stylesheet elsewhere, which animates the dash pattern. The class is merged with the className prop. The two end points have defaults of ten, fifty and ninety, fifty. The colour comes from get_color_or with a default of a CSS variable, and the stroke width, opacity, asRoot flag, width and height have defaults too. The dash pattern is none for solid and eight on six off for the other variants, as a plain if expression returning a string slice.

## Root or line
Lines: 48-60
inner_attrs is empty when the line is the root and the shared root attributes otherwise, which puts the common attributes on whichever element is outermost. The line element is built with the end points, the colour, rounded caps, the dash array and the opacity. If as_root is true, the line is wrapped in an svg with a view box from the width and height and the shared root attributes. Otherwise the line itself is returned. The braces around line inside rsx insert an existing Element value.

```mermaid
flowchart LR
A[variant] --> B[dash and class]
B --> C[line element]
C --> D{asRoot}
D -->|true| E[svg wrapper]
D -->|false| F[line only]
```

The registry, defined elsewhere, registers this renderer under the name svg-connection.
