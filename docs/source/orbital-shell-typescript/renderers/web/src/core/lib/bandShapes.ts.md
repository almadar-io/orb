## What this file is for
Lines: 1-28
This module computes the CSS for the decorative edges of a page band, the curved or wavy cut where one section of a page meets the next. It returns plain strings and style objects; it renders nothing itself. The shape outlines come from a JSON file, band-shapes.json, imported as shapePaths, which keeps the path data out of the code.

BandEdge and BandEdgeColor are string literal unions, a TypeScript way to model a closed set of choices. The helper shape wraps a path string into a data URL of an SVG with a 1440 by 100 viewBox and preserveAspectRatio none, so it stretches to any width. BAND_SHAPES is a Record keyed by the BandEdge values left after Exclude removes none and curve, so the type itself forbids a missing or extra key. BAND_EDGE_HEIGHT is a clamp expression, and BAND_ACCENT_FALLBACK is a gradient using color-mix. BAND_EDGE_FILL maps each BandEdgeColor to a CSS background built from theme variables.

```mermaid
flowchart LR
A[shapePaths] --> B[BAND_SHAPES]
B --> C[bandEdgeMask]
C --> D[bandEdgeLayerStyle]
E[BAND_EDGE_FILL] --> D
```

## Mask, height and layer style
Lines: 30-63
bandEdgeMask and bandEdgeHeight both take an edge that is not none and branch on curve. The curve edge reads a theme variable, so a theme can supply its own mask and height; the other edges use the built in shapes and the shared height.

BandEdgeLayerStyle is an interface of CSS properties for the layer, with optional transform and background fields. bandEdgeLayerStyle takes the edge, a top or bottom side, a flip flag and a fill color. It computes a transform with nested conditional expressions: the top side rotates or flips vertically, the bottom side flips horizontally or leaves it undefined. It sets both maskImage and the WebkitMaskImage prefixed name. For the background color it adds a fixed attachment so the cut shows the page ground aligned to the viewport.

## Padding and use
Lines: 65-67
bandPadding returns undefined for none and otherwise a calc string adding the edge height to a base padding, so content does not slide under the decorative edge. The union return with undefined lets callers skip the style. Band components elsewhere in the renderer call these functions, and the core index re-exports the module.
