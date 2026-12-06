## What this file is for
Lines: 1-23
This file defines useUnitSpriteAtlas, a hook for isometric game rendering that loads sprite-sheet atlases and offers a pure function to pick one frame rectangle for a unit. The header says there is no clock and no animation loop here: the state machine in the language drives the unit's animation and frame props, and this hook only does the loading.

It imports React hooks, the IsometricUnit type, the ResolvedFrame and SpriteAtlas types, and frameRect and resolveSheetDirection from lib/spriteAnimation, whose math is defined elsewhere.

## Locating the atlas
Lines: 24-42
unitAtlasUrl takes a Pick of IsometricUnit, only its spriteSheet field, and returns the sheet's url or null, using optional chaining and the nullish operator. The comment says explicit metadata wins and there is no filename matching.

resolveSheetUrl turns a relative sheet path and the atlas URL into an absolute URL. It tries new URL(relative, base) in a try block. If that throws, for example for a base that is not absolute, the catch cuts the base at its last slash and appends the path after removing a leading dot-slash with a regular expression.

## Result type
Lines: 44-51
UseUnitSpriteAtlasResult holds sheetUrls, a resolveUnitFrame function returning a frame or null, and a pendingCount of atlases still loading.

## State and loading the JSON
Lines: 59-105
The hook keeps a Map cache and a Set of loading URLs in refs and a pending count in state. A forceTick state setter makes a render when a load finishes, since cache writes happen in a ref. A memo collects the distinct atlas URLs of the current units into a Set and spreads it into an array.

The effect picks the URLs not cached or loading. It sets a cancelled flag, adds to the pending count and, for each URL, runs fetch with a promise chain. The first then turns a non-ok response into a rejected promise, the next stores the atlas unless cancelled, a catch deliberately leaves it unloaded so the unit keeps its static drawing, and finally clears the loading entry, lowers the count and forces a render. The cleanup sets cancelled.

```mermaid
stateDiagram-v2
[*] --> Requested
Requested --> Cached : fetch ok
Requested --> Static : fetch failed
Cached --> [*]
```

## Sheet URLs and frame resolution
Lines: 107-157
sheetUrls collects, for each unit whose atlas is cached, the absolute URL of every sheet in atlas.sheets, so a canvas image cache can preload them. It depends on units and pendingCount.

resolveUnitFrame finds the unit and its cached atlas, returning null at any missing step. It reads animation, default idle, and frame, default 0, from the unit, looks up the animation definition with a fallback to idle, and always faces south-east, as a comment says direction is a language concern for now. resolveSheetDirection gives a sheet direction and a flip flag; the sheet is looked up with fallbacks to se and sw. frameRect computes the crop from the frame, row, columns and frame size. The function returns the sheet URL, the rectangle, flipX and an applyBreathing flag true only for idle. Canvas renderers elsewhere call it each frame.
