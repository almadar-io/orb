## What this file is for
Lines: 1-29
This file defines LearningCanvas, the foundational atom of the learning behavior family. The header describes it as a declarative canvas atom for math and science visualizations: a list of primitive shapes (line, arrow, circle, rectangle, polygon, path, text, axis and grid), plus readout chips and trace insets, all mapped and drawn by orbital-canvas. Optional interactivity emits click events.

It does no drawing itself. It builds a configuration object and hands it to OrbitalSceneCanvas, from lib/drawable/orbital, which is defined elsewhere. Imports include React hooks useId and useMemo, core types such as A11yProps, EventKey, GpuBuffer and PatternConfig, and helpers gpuBufferConfig and shapeClickPayload from the orbital sceneConfig module.

```mermaid
flowchart LR
A[LearningCanvas] --> B[PatternConfig learning-canvas]
B --> C[OrbitalSceneCanvas]
D[LearningCanvasState] --> A
E[shapeClickCallbacks] --> A
```

## Shape data types
Lines: 30-95
LearningShapeType is a union of eleven literals including venn-region. LearningPoint is an x and y pair. LearningShape extends DiagramMarkRoles, a core interface that carries style roles such as tone, stroke, text, font and fillStyle, so style comes from the theme by role while a literal field on the same mark, such as color or lineWidth, overrides the role.

The shape has a type and an optional id for interaction payloads, then many optional geometry fields used by different shape types: positions, endpoints, radius, size, points, an SVG path, text, label, font, alignment, axis range and step, colours, opacity, arc angles in degrees using the screen convention, dash style and, for venn regions only, lists of sibling circle ids that are intersected and subtracted. One flat interface with many optional fields stands in for a tagged union here.

## Particles, readouts and traces
Lines: 97-159
LearningParticles describes particles packed as data: one little-endian 32-bit word per particle with x in 12 bits, y in 12 bits and a palette index in 8 bits, drawn in one pass without a shape per particle. It has data as base64 text or buffer as a GpuBuffer, where the comment says exactly one is given, a stride, a radius and a palette. LearningReadout is a status chip with a label, a value and a colour. LearningTraceSeries has samples, a colour and a label. LearningTracePanel is a small sparkline inset with optional position and size, a list of series, axis labels and frame colours. The comment says real axes belong to a MathCanvas instead.

## The props
Lines: 161-223
LearningCanvasProps extends A11yProps. Fields include size, background, a series palette override, font, shapes, particles, drawables with a projector (ignored without one), readouts and traces, keyMap and keyUpMap for semantic keyboard events, interactive, animate, two shape callbacks and description, isLoading and error. JSDoc tags such as synonyms and notification help the pattern tools. The two callbacks are plain functions, and the notification tag marks hover as not an event that changes state.

## Helpers
Lines: 225-263
particlesConfig takes optional particles and returns undefined for it, or else a plain copy with the palette array copied and the GPU buffer converted by gpuBufferConfig. The expression particles and an object relies on the and operator returning the first falsy value. The return type is inferred.

shapeClickCallbacks takes an optional function and returns undefined or an object with onShapeClick. The inner function takes the delivered value whose type is taken from the parameter of shapeClickPayload with Parameters of typeof, a utility type that extracts parameter types. It converts the delivered value and calls the user function only when a payload came back.

LearningCanvasStateProps and LearningCanvasState render a placeholder for loading or error. The function returns null when neither is set, otherwise a Box with the aspect ratio of the canvas and a Typography showing the error message or a translated loading text. Sibling learning molecules import this helper too.

## The component
Lines: 265-329
LearningCanvas is a React.FC with many defaults: 600 by 400, empty shapes, and false for interactive and animate. The config is built with useMemo, typed as PatternConfig of learning-canvas, listing every input in the dependency array. The callbacks are memoised on the click function.

While loading or on error it returns the placeholder. Otherwise it renders a Box with role img and a translated label, containing OrbitalSceneCanvas given the pattern name, config, size, callbacks and key maps. A visually hidden description Box follows and is linked by aria-describedby.

```mermaid
sequenceDiagram
Program->>LearningCanvas: shapes and readouts
LearningCanvas->>OrbitalSceneCanvas: pattern config and callbacks
OrbitalSceneCanvas-->>LearningCanvas: shape click delivered
LearningCanvas-->>Program: onShapeClick payload
```

## How the crate uses it
Lines: 241-263
The sibling molecules, AlgoGraphCanvas, AlgorithmCanvas and the science canvases, import LearningCanvasState, shapeClickCallbacks and the shape types from this file, so they share placeholder and click handling. The scene drawing is defined elsewhere in orbital-canvas.
