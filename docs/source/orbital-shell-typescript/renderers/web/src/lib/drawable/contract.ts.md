## What this file is for
Lines: 1-50
This file is the shared vocabulary for neutral drawable primitives such as draw-sprite, draw-shape and draw-text. The header says a drawable is a pure descriptor the canvas host walks and paints through a portable Painter2D seam, with no canvas context and no DOM. Genre, such as a unit or a tile, is a composition in .lolo, never a primitive of its own. Positions are the core ScenePos type, in logical scene space, and the host's projector maps them to pixels.

It imports Asset and ScenePos from core and Painter2D and PainterPoint from the sibling painter module, all as types. DrawableAnchor is a union of top-left, ground and center. Projector is an interface with three methods, project, anchorPoint and cellPath, and readonly members for tile width, floor height, diamond offset, square grid and world pixel direct. It owns all projection geometry, so primitives stay projection-agnostic.

```mermaid
classDiagram
Projector --> DrawableAnchor : anchorPoint
Projector --> ScenePos : project
```

## Validity and the sprite asset state
Lines: 51-72
isValidScenePos is a type predicate returning true when x and y are finite numbers. A drawable with a bad position renders nothing, so one malformed item never blanks a board. SpriteAssetState is a union of invalid-position, asset-unset and ready, and spriteAssetState computes it from a node: a bad position first, then an empty or missing asset url, else ready. Two constants hold the fallback fill and stroke colors shared by the 2D and 3D backends.

## Draw context and placement
Lines: 73-131
DrawContext is handed to each paint function: the projector, an animation time in milliseconds, an invalidate callback for when an async resource loads, an optional group scale that shape painters use to compensate stroke widths, and an optional font family. SpritePlacement and SpriteRect describe a sprite's declared and painted geometry.

spriteRect is the single anchor and size computation. Width and height are fractions of the tile width, with a fallback to a native texture size only on world-pixel-direct layouts. The x and y adjust by anchor: top-left keeps the point, ground puts the bottom center at the point, center centers it. The comment says both the sprite painter and the hit-test use it, so a click always resolves against what was painted.

```mermaid
flowchart LR
A[SpritePlacement] --> B[spriteRect]
C[Projector] --> B
B --> D[SpriteRect]
```

## Semantics, spring and the base shape
Lines: 132-203
DrawableSemantic carries an accessibility node: role, name or labelledBy, value or valueFrom, checked, disabled, order, focus, and textbox fields for caret and selection. DrawableSpring has stiffness and damping.

DrawableBase is the common shape of every descriptor. Its type string keys the host's paint dispatch. An optional id is the hit-test handle, a source-tagged value and not a heuristic. Optional flags hit, wheel, drag and fixed describe pointer regions and scroll behavior, and semantic and spring attach the other records. PaintFn is a generic function type whose parameter T must extend DrawableBase, so each painter receives its own descriptor type.

The paint dispatch, hit-test and projector files in this folder import these types; the painters are defined elsewhere.
