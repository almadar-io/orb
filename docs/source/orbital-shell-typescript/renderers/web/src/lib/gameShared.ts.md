## What this file is for
Lines: 1-11
This file is a barrel module for dimension-agnostic game code. The header says it gathers render data types, pure projection and animation utilities, and the shared image cache hook. A barrel re-exports names from several files so that consumers import from one path. The file defines nothing of its own; it only forwards names that other files define.

## Type re-exports
Lines: 12-42
It uses export type with the brace-from form for the isometric types IsometricTile, IsometricUnit, IsometricFeature and CameraState, the sprite animation types, and the game state types. The type keyword makes the re-export erased at compile time, so no runtime import is created. Value re-exports, such as createInitialGameState and the two calculation functions, use plain export. The sources are the isometricTypes, spriteAnimationTypes and game files in this folder, whose contents are defined there.

```mermaid
flowchart LR
A[gameShared] --> B[isometricTypes]
A --> C[game]
A --> D[spriteAnimationTypes]
A --> E[isometric]
A --> F[3 more modules]
```

## Wildcard and hook re-exports
Lines: 43-61
export star from boardEntity and makeAsset forwards every public name of those files. A wildcard re-export is convenient but hides which names are forwarded, so the reader must open those files. The useImageCache hook comes from the hooks folder. Two empty comment banners, one labeled Effects DTO types, mark places where nothing is exported.

## Utility re-exports
Lines: 62-85
The last part re-exports pure projection helpers from the isometric file: isoToScreen, screenToIso, the TILE_WIDTH, TILE_HEIGHT, FLOOR_HEIGHT and DIAMOND_TOP_Y constants and FEATURE_COLORS, plus the TileLayout type. It also forwards sprite animation functions such as inferDirection, getCurrentFrame, transitionAnimation and tickAnimationState, and the sprite sheet constants.

Game components and the drawable folder's projector, defined elsewhere or in sibling files, import from this module or from the underlying files directly.
