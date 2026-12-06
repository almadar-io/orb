## What this file is for
Lines: 1-22
This module resolves a drawable tree against the theme before a painter sees it. The header explains that canvas 2D and three.js cannot read CSS var functions or tone names such as ink or series-2, so every color-typed field is resolved here once, for both the 2D painter and the 3D host. It also gives meshes the theme's material response where they leave it unset.

It imports CanvasTheme from core and the shape, text and mesh material types as types. ColorResolver is a function type from string to string, the identity for a literal. The small helper opt applies a resolver to a value that may be undefined.

## Theming one node kind
Lines: 23-57
themeShape returns a new object spread from the node, then conditional spreads that replace fill, stroke, gradient stops, fill pattern color, shadow color and animation keyframe colors, each only when present. Nothing is mutated; the original descriptor stays intact. themeText resolves the color. themeMaterial returns the material unchanged when undefined, and otherwise resolves color and emissive.

## Walking the tree
Lines: 58-109
resolveDrawableColors maps over a readonly array of nodes and returns a new array. A switch on node.type narrows to each member of the DrawableNode union. Shape and text use the helpers; groups recurse into their items; the layer types map their items; the fx layer resolves text color and preset colors; the mesh resolves material, outline and keyframe colors. The default branch returns the node as is, so kinds with no color fields pass through.

```mermaid
flowchart LR
A[DrawableNode list] --> B[resolveDrawableColors]
B --> C[themeShape]
B --> D[themeText]
B --> E[themeMaterial]
```

## Scene materials
Lines: 110-134
applySceneMaterials fills in material fields only when the descriptor leaves them unset, so an explicit value wins. It recurses into groups and passes non-mesh nodes through. For a mesh it decides whether the material is physically based, and then adds roughness, metalness and flat shading from the theme's scene axis, and a toon outline when the theme's outline value is above zero, using the ink tone for the color.

OrbitalCanvas3D in the orbital folder calls resolveDrawableColors, and the 2D host, defined elsewhere, does the same before painting.
