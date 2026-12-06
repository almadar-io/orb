## What this file is for
Lines: 1-25
This module routes each drawable descriptor to its 2D painter and defines the DrawableNode union. The header notes that the drawable designation is not recorded here: it is derived from the core ScenePos type that each descriptor's position uses and stamped into a patterns registry by the pattern-sync tool, then read by the Rust validator. This file is pure paint routing.

It imports the Painter2D type, DrawContext, isValidScenePos, and paint functions and prop types from the game atoms and molecules: sprite, shape, text, group, skinned mesh, mesh and the layer molecules, plus the logger.

## The union and the unsupported warning
Lines: 26-47
DrawableNode is a union of ten prop types, each carrying a literal type field. This is a discriminated union: switching on type narrows the node to the matching member. A module Set remembers which unsupported kinds have been warned about, and warnUnsupported2d logs once per kind, since a warning per frame would flood the log.

## The dispatch
Lines: 48-91
paintDrawable switches on node.type. Sprite, shape and text delegate to their painters. The draw-group case is the longest. It breaks out when the position is invalid or items is not an array, because items can be briefly undefined on first paint, and the contract is that painting never throws. It projects the position, optionally applies a mesh animation when time is positive, then saves the painter state, translates, scales, rotates and sets alpha only when values differ from the defaults, and applies a clip scoped by scaling to world units and back. It builds a child context that multiplies a group scale, and recursively paints each item, then restores. The save and restore pair keeps the transform change local.

```mermaid
flowchart LR
A[paintDrawable] --> B[paintSprite]
A --> C[paintShape]
A --> D[draw-group walk]
D -->|items| A
A --> E[6 more kinds]
```

## Meshes and layers
Lines: 92-118
draw-mesh is volumetric with no faithful 2D form, so it only warns. Skinned mesh and the three layer types call their painters. The draw-fx-layer case computes an epoch time from performance.timeOrigin plus the paint clock and expands the layer into plain descriptors with expandFxLayer, which the comment says is pure descriptors to descriptors, then paints each child by recursion.

The hit-test file in the same folder reuses DrawableNode, and the 2D canvas host, defined elsewhere, walks its children through paintDrawable.
