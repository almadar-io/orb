## What this file is for
Lines: 1-18
This is the barrel for the jazari folder, the Al-Jazari state machine diagram code, named after the medieval engineer whose gear-driven automata inspire the picture. It holds only re-exports, so consumers can import everything from one path. Each source path ends with a js extension, as ECMAScript module resolution requires for relative imports even though the files are TypeScript.

## What it forwards
Lines: 1-18
The first line forwards the function computeJazariLayout from layout, and the second forwards its three types, LayoutState, LayoutTransition and LayoutInput, using export type so that they are erased at compile time. The next group forwards six path generator functions from svg-paths: gearTeethPath, lockIconPath, brainIconPath, pipeIconPath, eightPointedStarPath and arrowheadPath. A third group forwards types from a types file, JazariLayout, JazariGearLayout, JazariArmLayout, JazariGuardInfo and JazariEffectInfo, and the value JAZARI_COLORS. That types file is not part of this batch and is defined elsewhere.

```mermaid
flowchart LR
A[jazari index] --> B[layout]
A --> C[svg-paths]
A --> D[types]
```

The lib index re-exports this barrel with export star. The comment there says the layout code is framework free so server-side SVG renderers can use it.
