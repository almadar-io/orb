## What this file is for
Lines: 1-21
SvgNode draws one circular node, filled, outlined or pulsing, with an optional text label below. It is part of the svg atom family and imports svgMotionClass from the lib folder. SvgNodeProps extends A11yProps with x, y, r, a variant of filled, stroked or pulse, color, opacity, className, label, asRoot, width and height.

## The component
Lines: 23-87
SvgNode is a React.FC with defaults of a center at fifty and a radius of six. The accessibility attributes come from domPassthrough.

The group begins with an optional ring. When variant is pulse, a circle twice the radius is drawn with no fill, a thin stroke, low opacity and the motion class pulseRing. svgMotionClass, defined elsewhere, returns an animation class name when its second argument is true. The condition and element use the and operator, so nothing renders for the other variants.

The main circle uses the variant to choose its paint. A stroked node has no fill and a stroke of width two. Any other variant is filled and has no stroke. These are three ternaries on the same condition.

When a label exists, a text element is placed below the circle, centered with textAnchor middle. It uses the same color, a font size of eleven and an inherited font family, so it matches the page.

```mermaid
stateDiagram-v2
[*] --> filled
filled --> stroked : variant stroked
stroked --> pulse : variant pulse
```

With asRoot the group is wrapped in an svg with a viewBox from width and height, and otherwise it is returned bare so it can be placed inside a parent SVG. SvgMesh and SvgGrid in the same folder draw nodes in a similar way, and diagrams elsewhere in the crate use SvgNode for single points.
