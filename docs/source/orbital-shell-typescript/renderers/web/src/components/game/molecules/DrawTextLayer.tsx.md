## What this file is for
Lines: 1-19
This file declares draw-text-layer, a molecule that batches text labels into one descriptor. The header says it composes the draw-text atom and covers the batched world-space text pass: effect messages, damage numbers and unit labels. A board produces such a list from an entity array with a map expression in .lolo, something a literal children array could not express.

It imports DrawableBase and PaintFn types, and the type DrawTextProps with the function paintText from the sibling atom. DrawTextLayerProps extends DrawableBase with type draw-text-layer and an items array of DrawTextProps.

```mermaid
flowchart LR
A[DrawTextLayerProps] --> B[paintTextLayer]
C[paintText] --> B
A --> D[DrawTextLayer]
```

## Painting
Lines: 21-26
paintTextLayer is a PaintFn that loops over node.items with for of and calls paintText on each one. A PaintFn is a function type from the drawable contract, defined elsewhere, taking a painter, a node and a draw context. Typing the constant with it makes the compiler check the parameters.

## The stub and how it is used
Lines: 28-33
DrawTextLayer is a stub that returns null, with a default export. Canvas2D imports the props type to name the three layer kinds. The paint dispatch that calls paintTextLayer is defined elsewhere.
