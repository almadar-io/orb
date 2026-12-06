## What this file is for
Lines: 1-39

GeometricPattern is a React molecule in the web renderer of the TypeScript shell. It composes PatternTile, an Islamic geometric tile imported from the renderer core, into reusable layouts for background decoration. The header lists the modes: background, left or right fades, a frame of strips above and below content, and, in the code, dual and around as well. The rendering is pure SVG, which the header says is safe for server rendering because it uses no browser APIs.

GeometricPatternProps has a variant of type PatternVariant, a mode union of six names, an opacity, a color, a scale, a stroke width, children for frame mode and a className. This file does not use A11yProps, and it does not use domPassthrough, so unlike most molecules it forwards no extra DOM attributes.

## Shared pattern definition
Lines: 40-76

PatternDefs is a small function component that returns an SVG defs element holding a pattern. It asks getTileDimensions for the tile width and height for the chosen variant and size, and fills a pattern element with a PatternTile. The pattern uses userSpaceOnUse units, so the tile sizes are in pixels and not fractions of the shape. Every mode below reuses PatternDefs, so there is one place that defines the tile.

## Background and side modes
Lines: 77-179

BackgroundMode renders an absolutely positioned SVG that fills its parent, with pointer events off and aria-hidden on. It draws one rect that fills the whole area with the pattern, referenced as url followed by the hash id, at the given opacity.

SideMode adds a fade. It builds ids for a gradient and a mask by adding suffixes to the pattern id. The linear gradient goes from opaque white to transparent white, and its direction depends on the side: the x values start at the edge and end at sixty or forty percent. The mask uses the gradient as its fill, and an SVG mask shows the content where the mask is bright. The pattern rect then uses the mask, so the tiles fade out away from the chosen side.

Each helper takes an inline object type for its props. The ids are strings built from the one id of the component, which keeps two instances on a page from sharing ids.

```mermaid
flowchart LR
A[PatternDefs] --> B[BackgroundMode]
A --> C[SideMode]
A --> D[DualMode]
A --> E[AroundMode]
A --> F[FrameStrip]
```

## Dual, around and frame
Lines: 180-338

DualMode uses a four stop linear gradient that is opaque at both edges and transparent between thirty five and sixty five percent, so the pattern shows on both sides and leaves the middle clear. AroundMode uses a radial gradient that is clear in the center out to fifty five percent and opaque from eighty five percent, so the pattern frames the content on all edges.

FrameStrip is different. It is not absolutely positioned. It is a full width SVG with a fixed height from a style prop, holding one pattern rect. GeometricPattern places two of them around the children.

## The GeometricPattern component
Lines: 339-442

GeometricPattern destructures its props with defaults: variant star8, mode background, opacity 0.06, the primary color variable, scale one and a stroke width of 0.5. useId gives a unique id, and the colons that React puts in that id are removed with replace and a regular expression, because the id is used inside an SVG url reference. The tile size is sixty times the scale and the strip height is forty times the scale.

The function then chooses a branch with a series of if statements, one per mode, and falls through to background mode as the default. Frame mode returns a relative Box with two strips around the children, each with its own id suffix. The other modes pass the shared props down.

The file ends by setting displayName. Section layouts and marketing pages in the renderer use this component for backgrounds. PatternTile, getTileDimensions and PatternVariant are defined in the renderer core, and EdgeDecoration is the sibling for large single shapes.

```mermaid
stateDiagram-v2
Mode --> Frame : frame
Mode --> Around : around
Mode --> Dual : dual
Mode --> Side : left or right
Mode --> Background : default
```
