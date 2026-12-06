## What this file is for
Lines: 1-7
This is a types-only file for the 3D scene data that a pattern declares: a light rig and a post-processing stack. The header says it is shared by the canvas and the learning patterns and is drawn by orbital-canvas. Because it holds only type aliases, it produces no runtime code.

## Light configuration types
Lines: 8-45
CanvasLightConfig has optional intensity, color and a position tuple of three numbers. The tuple type is a fixed-length array. CanvasHemisphereConfig adds a ground color. CanvasPointLightConfig makes position required, because a point light has no meaningful default placement, and adds distance and decay. CanvasLighting gathers the rig: ambient, directional, hemisphere, a list of point lights, an environment of room or none, and a tone mapping of aces or none. Every field is optional, and the comments give the defaults a renderer applies when one is omitted. Optional fields model data that falls back to a standard rig.

```mermaid
classDiagram
CanvasLighting --> CanvasLightConfig : ambient
CanvasLighting --> CanvasHemisphereConfig : hemisphere
CanvasLighting --> CanvasPointLightConfig : points
```

## Post-processing
Lines: 46-51
CanvasPost has optional bloom and vignette records, each with optional numeric knobs. A missing field means that pass is not run. Pattern component props, defined elsewhere, use these types, and the JSON sent to orbital-canvas carries them.
