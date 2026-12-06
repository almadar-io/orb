## What this file is for
Lines: 1-21
SvgPulse draws concentric rings around a center point that can pulse outward, like a radar or a signal. It is part of the svg atom family and imports svgMotionClass. SvgPulseProps extends A11yProps with cx, cy, the number of rings, maxRadius, color, animated, opacity, className, asRoot, width and height.

## Drawing the rings
Lines: 23-63
SvgPulse is a React.FC with a center of seventy and three rings by default, animated by default. It computes the accessibility attributes once and asks svgMotionClass, defined elsewhere, for the pulseExpand class. The helper returns an empty value when animation is off, which this code treats as false.

Array.from with a length object builds one circle per ring. Each ring's radius is its share of the maximum radius, so the rings are evenly spaced. Its opacity falls with the index. The delay is 0.6 seconds per ring, so the rings expand one after another.

The circle is unfilled with a thin stroke. When the animation class exists, the static opacity is left undefined, so the CSS animation controls opacity, and the delay is set through an inline style. When no class exists, the ring keeps a fixed faded opacity. Using undefined for a prop makes React omit it. A small solid circle marks the center.

```mermaid
flowchart LR
A[animated] --> B[svgMotionClass]
B --> C[ring class and delay]
D[rings count] --> E[circles]
C --> E
```

## Wrapping
Lines: 65-77
With asRoot the group is wrapped in an svg with a viewBox from the width and height, and the attributes go on that svg. Otherwise the bare group is returned. Landing sections elsewhere in the crate use the pulse as a background accent.
