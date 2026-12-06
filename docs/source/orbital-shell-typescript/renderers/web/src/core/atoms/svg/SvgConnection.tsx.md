## What this file is for
Lines: 1-22
SvgConnection draws a single straight line between two points, as a solid, dashed or animated connection. It belongs to the svg family of atoms and shares the asRoot idea: a standalone svg when true, or just the line when false so it fits inside a parent SVG. The props extend A11yProps with x1, y1, x2, y2, variant, color, strokeWidth, opacity, className, asRoot, width and height. It imports svgMotionClass from the lib folder.

## The component
Lines: 24-80
SvgConnection is a React.FC with defaults that draw a horizontal line across a hundred-unit box. The accessibility attributes are computed once with domPassthrough.

dashProps is typed React.SVGAttributes of SVGLineElement and is an empty object for solid and a dash array of eight and six otherwise. Typing it as the SVG attribute type lets it be spread onto a line.

The line's class is built by hand: an array of the motion class and the caller class, filtered with Boolean to drop empties, joined by spaces, and turned into undefined when empty with the or operator. svgMotionClass, defined elsewhere, returns the animation class named flowDash when its second argument is true, here when the variant is animated. The line has round caps and spreads dashProps last.

With asRoot the component returns an svg wrapping the line, else the bare line.

```mermaid
flowchart LR
A[variant] --> B[dashProps]
A --> C[svgMotionClass]
B --> D[line]
C --> D
D -->|asRoot| E[svg wrapper]
```

Other drawing atoms and diagram sections elsewhere in the crate use it to link nodes.
