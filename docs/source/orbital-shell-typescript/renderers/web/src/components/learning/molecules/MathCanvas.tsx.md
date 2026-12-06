## What this file is for
Lines: 1-23
This file defines MathCanvas, a learning molecule for math. The header lists what it can draw: axes, grid, curves, points, vectors, regions, bars, guides, angles, hops and game drawables, all in plot coordinates, mapped and drawn by orbital-canvas. It is 2D only, unlike the science canvases, and it is a thin wrapper that builds a pattern config for OrbitalSceneCanvas, which is defined elsewhere.

It reuses the LearningCanvas atom for the shared placeholder, click helper and shape types. It also imports DrawableNode from paintDispatch, so game drawables can be plotted in math coordinates.

```mermaid
flowchart LR
A[MathCanvas] --> B[PatternConfig math-canvas]
B --> C[OrbitalSceneCanvas]
D[LearningCanvasState] --> A
```

## Mark data types
Lines: 24-132
MathCurve has samples, a list of LearningPoint values in math coordinates, plus colour, label and dash. MathPoint has a position, label, colour, radius and an open or closed style. MathVector has an origin and components.

MathRegion is a filled area between a curve and a baseline or between two curves, with upper samples, optional lower samples, a baseline defaulting to zero, a colour, opacity and label. MathBar is a Riemann strip or histogram column from y0 to y1 across an x span. MathGuide is a vertical or horizontal reference line at a coordinate, dashed by default. MathAngle is an arc at a vertex between two directions in degrees by the math convention, counter-clockwise from the x axis, which differs from the screen convention used by the learning shapes. MathHop is a jump arc between two x positions on the number line.

Colour fields accept a tone name, a token or a literal, and each comment names its default tone. Some interfaces carry a synonyms JSDoc tag so the pattern tools can match natural words.

## The props
Lines: 134-203
MathCanvasProps extends the aria attributes minus A11yProps and A11yProps. It has the size, title, the visible ranges xMin, xMax, yMin and yMax, showAxes, showGrid, gridStep, colours, the aspect mode of fit or equal (equal keeps circles round), tick label options, label font sizes, a font family, showCurveLabels, then arrays curves, points, vectors, regions, bars, guides, angles, hops, shapes and drawables, then readouts, traces, interactive, animate, a click callback, key maps and loading and error state. The comment on drawables says their scene positions go through the same world to pixel transform as the curves.

## The component
Lines: 206-290
The component's defaults are a 600 by 400 canvas, a range of minus ten to ten on both axes, axes and grid on, a step of one, tone names grid and axis as default colours, and empty arrays. The config is built in a useMemo typed PatternConfig of math-canvas. It lists every prop and the dependency array repeats them. Unlike the science canvases there is no camera, no mode switch and no 3D branch, so it has no translation hook either.

```mermaid
classDiagram
MathCanvasProps --> MathCurve : curves
MathCanvasProps --> MathPoint : points
MathCanvasProps --> MathRegion : regions
MathCanvasProps --> MathGuide : guides
```

## Rendering and use
Lines: 292-311
During loading or error a Card with an optional title and the shared placeholder is shown. Otherwise a Card holds a vertical stack with the optional title and OrbitalSceneCanvas, given the pattern name, config, size, click callbacks and key maps. The file has no displayName and no default export. How the math-canvas pattern is drawn is defined elsewhere in orbital-canvas.
