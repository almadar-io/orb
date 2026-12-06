## What this file is for
Lines: 1-19
This file names the CSS classes that the svg atoms use for motion. The keyframes and timing live in the theme's base stylesheet, so these class names are the only link between the components and the animation. It imports isMotionEnabled from the Presence atom, defined elsewhere.

SVG_MOTION_CLASSES is an object with three entries, flowDash, pulseRing and pulseExpand, declared with as const so each value is a string literal type and the object is readonly. SvgMotion is a type made with keyof typeof on that object, which yields the union of its keys without writing them twice. svgMotionClass returns the class for a motion name when the element is animated and theme motion is on, and undefined otherwise, so the caller can pass the result straight into a className.

```mermaid
flowchart LR
A[SVG_MOTION_CLASSES] --> B[SvgMotion]
A --> C[svgMotionClass]
D[isMotionEnabled] --> C
```

The svg atoms such as SvgFlow and SvgPulse call svgMotionClass, and the core index re-exports the file.
