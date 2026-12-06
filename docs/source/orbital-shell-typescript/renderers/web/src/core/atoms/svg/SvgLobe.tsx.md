## What this file is for
Lines: 1-21
SvgLobe draws a lobe: a pair of stacked ellipses, with optional smaller shells inside, rotated around its center. It is a member of the svg atom family, so it has the same asRoot, width and height props as its siblings. SvgLobeProps extends A11yProps with cx, cy, rx, ry, rotation, shells, color, opacity and className.

## Shells
Lines: 23-69
SvgLobe is a React.FC with a center of fifty and radii of fourteen and twenty. The shells count is clamped between one and three using Math.max and Math.min, so a caller cannot ask for none or many.

renderShell is a closure defined inside the component, so it can read cx, cy and the colors without parameters. For shell zero the scale is one and the opacity is one. For later shells the scale shrinks by thirty percent per level and the opacity is one half. It computes scaled radii and returns a group with two unfilled ellipses, one centered above the center and one below, each offset by its own scaled vertical radius. Together they make a shape pinched at the middle.

```mermaid
flowchart LR
A[shells clamp] --> B[renderShell]
B --> C[upper ellipse]
B --> D[lower ellipse]
```

## Rotation and wrapping
Lines: 71-93
The outer group applies a rotate transform around the center point. Array.from with a length object and a mapping function builds one shell per index, and each shell is keyed by its index. The accessibility attributes go on the group only when asRoot is false. With asRoot the group is wrapped in a standalone svg with a viewBox. Decorative illustrations elsewhere in the crate can place several lobes at different rotations.
