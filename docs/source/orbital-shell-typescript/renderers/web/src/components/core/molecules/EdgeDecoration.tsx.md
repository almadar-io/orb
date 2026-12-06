## What this file is for
Lines: 1-41

EdgeDecoration is a React molecule in the web renderer of the TypeScript shell. It draws large decorative SVG shapes along the left edge, the right edge, or both edges of a section. The header contrasts it with GeometricPattern, which tiles a small unit, and lists three variants: arch, vine and lattice.

The file imports useId from React, plus cn and resolveColorToken from the renderer core. EdgeVariant and EdgeSide are string literal unions, and EdgeDecorationProps lists the variant, side, opacity, color, stroke width, width as a percentage of the container, and className. The color type is a union of ColorToken and string, so a caller may pass a theme token or a raw CSS color.

## The arch variant
Lines: 42-105

ArchSVG is a function component with an inline object type for its props: the facing side, a width and height, a color and a stroke width. It builds an array of path strings and returns a group of path elements. Building data first and mapping it to elements at the end keeps the geometry code free of JSX.

The nesting is a loop over three arch groups, and inside it a loop over five concentric rings. Each ring shrinks by a scale factor, and the edge and inner x positions flip with the facing side. A pointed arch is two circular arc commands in an SVG path, with a radius computed by the Pythagorean formula using Math.sqrt. The arc direction flag differs between left and right, which mirrors the shape. A horizontal base line closes each group.

## The vine variant
Lines: 106-175

VineSVG has the same props. It computes a direction sign, which is minus one for a right facing vine, so tendrils grow inward. For each of five segments it pushes several paths: an S shaped stem made with a cubic Bezier command, a leaf made of an outward curve and a return curve, a smaller tendril made with a quadratic Bezier, and a small spiral arc at the leaf tip.

The sway alternates by index parity using the remainder operator. All the numbers are fractions of the width and the segment height, so the shape scales with the box it is drawn into.

## The lattice variant and helper
Lines: 176-241

LatticeSVG lays out a grid of five columns, with the row count from the ceiling of the height over the cell size. Each cell adds four quadratic curves: two bulging vertical sides and two horizontal arcs. A fade opacity is computed from the distance to the edge, but the code discards it with a void expression, and the comment says opacity is handled at the group level for now. So the fade is not drawn in this version.

The helper f formats a number with toFixed two, which keeps the path strings short and stable.

```mermaid
flowchart LR
A[ArchSVG] --> D[Path strings]
B[VineSVG] --> D
C[LatticeSVG] --> D
D --> E[SVG group]
```

## The component and how it is used
Lines: 242-299

VARIANT_MAP is an object that maps each variant name to its function, declared as const so the keys stay literal types. EdgeDecoration looks up the component by variant, resolves the color through resolveColorToken, and builds a list of sides. When the side is both, two SVGs are rendered, and a key made from the useId value and the side keeps the list stable.

Each SVG is absolutely positioned at the top, sized by the width percentage, and given the opacity. It uses a fixed viewBox of 200 by 600 with preserveAspectRatio none, so it stretches to the container height, and it is hidden from assistive technology with aria-hidden. The chosen Variant is rendered as a component with a capital name, which JSX requires for a dynamic component.

The parent section must be positioned for the absolute SVGs to land on its edges. How patterns select this component is defined elsewhere in the renderer.
