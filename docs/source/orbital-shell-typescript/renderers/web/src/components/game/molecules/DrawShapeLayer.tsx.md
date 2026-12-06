## What this file is for
Lines: 1-16
This file declares draw-shape-layer, a molecule that batches many shapes into one descriptor, so the cost grows with the number of layers and not with the number of shapes. The header says it composes the draw-shape atom: its items are draw-shape descriptors, each grounded in the core ScenePos type. The component renders null.

It imports DrawableBase and PaintFn types from the drawable contract, and both the type DrawShapeProps and the function paintShape from the sibling atom. The inline type modifier in the import, type DrawShapeProps, mixes a type and a value in one statement. DrawShapeLayerProps extends DrawableBase with the literal type draw-shape-layer and an items array.

```mermaid
flowchart LR
A[DrawShapeLayerProps] --> B[paintShapeLayer]
C[paintShape] --> B
A --> D[DrawShapeLayer]
```

## Painting
Lines: 18-23
paintShapeLayer is a PaintFn. It loops over the items with for of and calls paintShape for each one with the same painter and draw context. There is no state and no transform, so the layer adds nothing beyond iteration. Each shape saves and restores painter state on its own.

## The stub and how it is used
Lines: 25-30
DrawShapeLayer is a stub that returns null, with a default export. The paint dispatch, defined elsewhere, routes nodes of this type to paintShapeLayer, and Canvas2D, in the same folder, imports the props type to recognise layer nodes.
