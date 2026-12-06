## What this file is for
Lines: 1-13
This file is a curated list of the neutral drawable render-ui pattern components, the dimension-agnostic primitives that a canvas draw host paints under its children. The header explains how it is used. These components carry no painter of their own, since orbital-canvas draws them in 3D, so they are safe on the public pattern surface.

A tool named pattern-sync finds patterns.ts files by walking the tree and admits exactly the names listed in them, taking each name's tier from its source path, atoms or molecules. That way the dispatch and painter code stored under lib never leaks into the pattern list by accident. The header adds that the file can be moved anywhere under components and the scanner still finds it.

```mermaid
flowchart LR
A[patterns.ts] --> B[7 atoms]
A --> C[4 molecules]
D[pattern-sync] --> A
```

## The exports
Lines: 15-25
Eleven lines each re-export one name with the export of a name from a path form. Seven come from the atoms folder: DrawSprite, DrawShape, DrawText, DrawGroup, DrawEmitter, DrawMesh and DrawSkinnedMesh. Four come from the molecules folder: DrawSpriteLayer, DrawShapeLayer, DrawTextLayer and DrawFxLayer. Only the React component stub is exported for each, not the props types or the paint functions, so painters stay internal.

Because the list is explicit, adding a drawable to the public surface means adding a line here. The scanner reads names and paths and not the code, so the file needs no logic.

## How the crate uses it
Lines: 25-25
The components index, defined in the parent folder, re-exports this file with an export star, as its own comment says, to make the drawables part of the pattern import surface. The pattern-sync tool itself is defined elsewhere.
