## What this file is for
Lines: 1-31

This file defines AvlOrbitalUnit, an SVG picture of one orbital, the unit made of an entity, traits and pages. It lives in the avl molecules folder of the web renderer and composes four atoms: AvlEntity, AvlTrait, AvlPage and AvlOrbital.

Two small interfaces describe the inputs: AvlOrbitalUnitTrait has a name and an optional color, and AvlOrbitalUnitPage has a name. AvlOrbitalUnitProps has the entity name, an optional field count, an optional persistence of type EntityPersistence from the core package, the trait and page lists, and optional className, color and animated. A module counter avlOuId makes ids unique.

## Setup
Lines: 32-64

The component is a React.FC with defaults: four fields, persistent, the primary color variable and animated false. A one time useMemo makes the ids for a glow filter and a gradient.

Constants fix the geometry: center at 300 by 200, entity radius 24, orbital radius 130. The trait ellipses start at 55 by 24 and grow by 20 and 8 per index. The angle step spreads traits over 120 degrees when there is more than one, starting at minus 60 degrees, and a lone trait has zero rotation, which also avoids a division by zero. Pages are spread over eighty percent of a half turn, starting at minus sixty degrees in radians, along the right side of the boundary.

## The drawing
Lines: 65-141

The svg uses a 600 by 400 view box with defs for a blur filter and a radial gradient. When animated is true it adds a spin keyframes rule, although no element in the file uses it. Then the layers are drawn in order from back to front: a glow circle filled with the gradient, the AvlOrbital boundary labeled with the entity name, one AvlTrait per trait, the AvlEntity nucleus and one AvlPage per page.

Traits are mapped with an index, which gives each a growing ellipse and a rotation; the trait color falls back to the main color through the nullish operator. Pages are placed on the boundary using the sine and cosine of their angle, so they sit on the circle. Each list item has a key from its name, which tells React how to match items between renders.

```mermaid
flowchart LR
A[AvlOrbital] --> B[AvlTrait rings]
B --> C[AvlEntity]
A --> D[AvlPage squares]
```

## How the crate uses it
Lines: 142-142

The last line sets displayName. The file exports the two helper types, the props and the component; which scenes use it is defined elsewhere.
