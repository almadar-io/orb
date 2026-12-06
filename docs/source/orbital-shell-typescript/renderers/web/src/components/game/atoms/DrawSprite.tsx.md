## What this file is for
Lines: 1-32
This file declares draw-sprite, the image and atlas-frame drawable. One descriptor has two backends: paintSprite in this file for 2D, through the portable Painter2D interface, and the 3D scene of orbital-canvas. The canvas host picks the backend by mode, so canvas-2d and canvas-3d share the same children interface. Tile, unit body, feature, effect, ghost and background uses are all this atom with different anchor, size, frame, flip and shadow, composed in .lolo.

Imports include the atlas helpers from the shared core folder, frame helpers from lib/spriteAnimation, getImageStatus, and the drawable contract helpers spriteAssetState, spriteRect and two fallback colour constants. A logger and a Set of already-reported keys sit at module level, and FALLBACK_WORLD_PX is 32.

```mermaid
flowchart LR
A[spriteAssetState] --> B[paintSprite]
C[getAtlas] --> B
D[spriteRect] --> B
B --> E[paintFallbackSquare]
F[isAnimatedSprite] --> G[host clock]
```

## Missing assets
Lines: 34-57
MissingReason is a union of four reasons. warnMissingOnce takes the asset as Partial of Asset, with an empty object when it is absent, builds a key and logs each distinct problem once.

paintFallbackSquare enforces a design rule stated in its comment: a broken asset must never be an invisible hole. It logs, picks a natural size of 32 for world-pixel-direct boards or the tile width otherwise, asks spriteRect for the rectangle, and paints a flat square and an outline with saved and restored painter state.

## The props
Lines: 59-91
DrawSpriteProps extends DrawableBase with type draw-sprite. It has a position, then asset or texture (exactly one declares the source), anchor, width, height, fit, frame as a Rect, animation, loop, clockMs, flipX, rotation, opacity and shadow, which reuses DrawShapeShadow from the sibling file. The texture comment says the orbital painter can paint a render target and the TS Canvas2D painter skips it. fit is the single literal cover.

## Painting a sprite
Lines: 93-157
paintSprite first asks spriteAssetState. It returns for an invalid position and for a texture sprite, and paints the fallback square when the asset is unset. It resolves the texture through the painter. If there is none it paints the fallback only when the image status is failed, otherwise it returns because the image is still loading.

The source rectangle starts as the frame when it is an object, because a bare number is an animation index with no rectangle. For sheet playback, when animation and an atlas URL exist, it gets the atlas, waits while the JSON loads, and for a sprite-sheet manifest looks up the animation definition. getCurrentFrameFromDef picks the current frame from the clock, using clockMs or the context time, and frameRect makes the source rectangle. A check with every and Number.isFinite fails loudly on a malformed definition, because NaN would make the canvas silently paint nothing.

If there is still no source and the asset is an atlas asset, it looks up the named sprite with subRectFor. Casts such as asset.atlas as string rely on the type guard having run.

## Drawing the result
Lines: 159-196
The destination rectangle comes from spriteRect, using the source size or else the texture size. The painter saves state, applies alpha and shadow, rotates about the centre by translating, rotating and translating back, and mirrors with scale of minus one on x around the centre. It then blits the texture and restores.

isAnimatedSprite says whether the host must run its paint clock: animation is set and the asset's atlas is a string. DrawSprite here is a stub with an unused underscore parameter that returns null and does not use the registry context, unlike DrawShape.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Painted : texture and atlas ready
Loading --> Fallback : fetch failed
Painted --> [*]
Fallback --> [*]
```

## How the crate uses it
Lines: 196-196
paintSprite and isAnimatedSprite are exported for the paint dispatch and the canvas host, which live elsewhere. The default export is the stub component.
