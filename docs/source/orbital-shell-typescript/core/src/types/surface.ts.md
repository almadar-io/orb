## The surface modes
Lines: 1-9
This file is nine lines and defines the surface mode of a content block. SURFACE_MODES is an array of two strings, auto and none, written as const so TypeScript keeps the exact literals in a readonly tuple. SurfaceMode is derived from the array with typeof and an index type, which gives the union of auto and none. One list thus serves as the run-time array and the compile-time type.

The comment explains the meaning. With auto, the theme-owned content surface is painted behind the block unless the block already sits on one, such as a card, a dialog or another block. With none, the block goes directly on the page. The file imports nothing.

```mermaid
flowchart LR
A[SURFACE_MODES] --> B[SurfaceMode]
B --> C[auto]
B --> D[none]
```

The barrel file index.ts re-exports SURFACE_MODES and SurfaceMode. Shells that paint content blocks read the mode to decide whether to draw the theme surface.
