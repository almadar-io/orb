## What this file is for
Lines: 1-18
This file declares draw-sprite-layer, a molecule that batches many sprites into one descriptor for rendering that scales with layers. The header says it composes the draw-sprite atom. The layer carries no position of its own, each item does. Because its items are draw-sprite descriptors grounded in ScenePos, the pattern sync tool stamps the layer as drawable.

It imports the contract types and, from the sibling atom, the type DrawSpriteProps and the function paintSprite. DrawSpriteLayerProps extends DrawableBase with the literal type draw-sprite-layer and an items array, with a comment that the sprites paint in array order and z-ordering is the caller's job.

```mermaid
flowchart LR
A[DrawSpriteLayerProps] --> B[paintSpriteLayer]
C[paintSprite] --> B
A --> D[DrawSpriteLayer]
```

## Painting
Lines: 20-25
paintSpriteLayer is a PaintFn that loops over node.items and calls paintSprite for each with the shared painter and context. Its comment says it never throws, which depends on paintSprite handling a missing asset with a fallback square instead of an error.

## The stub and how it is used
Lines: 27-32
DrawSpriteLayer returns null and has a default export. Canvas2D in the same folder checks the node type draw-sprite-layer to find sprite assets for detecting tile width and to decide whether the clock must run, and the dispatch that calls paintSpriteLayer is defined elsewhere.
