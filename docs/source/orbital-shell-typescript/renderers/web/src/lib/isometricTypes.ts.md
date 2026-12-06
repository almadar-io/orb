## What this file is for
Lines: 1-25
This is a types-only file for isometric grid rendering: tiles, units, features and the camera. The header says it is used by the isometric canvas and game hooks. It imports the Asset type from core and two types from sibling files: AnimationName from spriteAnimationTypes and UnitTrait from game.

ActiveEffect is an interface for a visual effect on the board. It has a key matched against an asset manifest's effects, grid x and y, and a ttl of remaining ticks used as a fade or scale hint.

## Tiles
Lines: 26-61
IsometricTile is an interface with required x and y and many optional fields. The comments say which are used in 2D, which in 3D, and what they override. Optional fields include a z coordinate as the 3D alternative to y, a terrain key, a type for 3D rendering, a terrainSprite typed Asset, a color override computed in .lolo, passable and movementCost for pathfinding, an elevation, a modelUrl and a rotation in degrees. Optional properties, marked with a question mark, may be absent, so consumers must handle undefined.

## Units
Lines: 62-116
IsometricUnit is declared with the type keyword, an object type, in place of an interface, and has the same practical shape. It carries an id, a position in the 2D format or separate x, y and z in the 3D format, sprite and spriteSheet Assets, a model URL, unit type and hero id keys for sprite lookup, a name, team and faction as unions of player, enemy and neutral, a tint override, health, traits, a previous position for the movement trail, elevation, an animation name and frame driven by the .lolo state machine, and a heading in radians for the chase camera.

## Features and the camera
Lines: 117-158
IsometricFeature is an object type with an optional id, grid coordinates, a required type key such as goldMine or castle, sprite and assetUrl Assets, a color override, elevation and rotation in radians. CameraState is an interface with x and y pixel offsets and a zoom where one means one hundred percent.

```mermaid
classDiagram
IsometricUnit --> UnitTrait : traits
IsometricUnit --> AnimationName : animation
IsometricTile --> Asset : terrainSprite
IsometricFeature --> Asset : sprite
```

The gameShared barrel re-exports these types, and the canvas components and game hooks, defined elsewhere, consume them.
