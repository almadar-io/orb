## What this file is for
Lines: 1-17
This file holds the type definitions for the frame-based sprite sheet animation system, which supports standard eight-column, five-row character sheets. Its header explains that AnimationName, AnimationDef and SpriteDirection are owned by core, since they travel with the resolved atlas contract of a spriteSheet asset, and are re-exported here so existing call sites keep their import path. It imports the AnimationName type and re-exports three types with the export type form, which exists only at compile time.

## Facing, frames and unit state
Lines: 19-56
FacingDirection is a union of the four isometric directions se, sw, ne and nw. ResolvedFrame is a frame ready to draw: the sheet url, a source rectangle of sx, sy, sw and sh, a flipX flag for the northeast and northwest directions, and an optional applyBreathing flag for a frozen idle frame. UnitAnimationState tracks a unit id, the current animation, the facing, the frame index, elapsed milliseconds, a queued animation that may be null, and a finished flag for a one-shot.

```mermaid
classDiagram
UnitAnimationState --> FacingDirection : direction
UnitAnimationState --> AnimationName : animation
ResolvedFrame --> SpriteSheetUrls : from
```

## Frame size and sheet urls
Lines: 58-80
SpriteFrameDims holds the width and height of a single frame in pixels. SpriteSheetUrls has required se and sw urls and optional ne and nw urls. The comment explains that legacy hand-drawn packs ship only the first two and the others are mirror-flipped, while three-dimensional baked sheets also ship real back views, which resolveFrame prefers when present. An optional field with a question mark models that choice.

## Atlas alias and how the crate uses it
Lines: 82-88
The last line re-exports SpriteSheetAtlas from core under the name SpriteAtlas, using an as clause to rename it. The atlas is parsed JSON that sits next to the sheet images and drives the frame rectangle deterministically. spriteAnimation.ts and the sprite components import these types, and the definitions that core owns are not shown in this file.

```mermaid
flowchart LR
A[core types] --> B[spriteAnimationTypes]
B --> C[spriteAnimation]
B --> D[spriteSheetConstants]
```
