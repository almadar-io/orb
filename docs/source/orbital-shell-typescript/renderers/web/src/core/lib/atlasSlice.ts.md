## What this file is for
Lines: 1-30
This module is the only place a packed sprite sheet is cut at runtime. An asset may carry a sheet image URL, an atlas JSON URL and a sprite name or index. The module fetches and caches the atlas and resolves the source rectangle so a canvas can draw exactly that sub-region of the sheet. Assets without an atlas still draw the whole image.

The imports are type only, from @almadar/core: SpriteSheetAtlas, TextureAtlas and Tilesheet. SpriteRef is a minimal interface of three optional strings, and a full core Asset is structurally assignable to it, which is how TypeScript's structural typing lets a larger type satisfy a smaller one. ParsedAtlas is a union of the three atlas shapes. atlasCache is a module level Map from url to a parsed atlas, null or undefined, so the three states are in flight, failed and loaded.

```mermaid
flowchart LR
A[getAtlas] --> B[atlasCache]
A --> C[subRectFor]
D[resolveAssetSource] --> A
D --> C
E[blit] --> D
```

## Atlas fetching and type guards
Lines: 31-59
isTilesheet and isSpriteSheetAtlas are type guards that test a field's runtime type to narrow the union. getAtlas returns the cached value if the url is present, otherwise it marks the url in flight with undefined, starts a fetch promise chain and returns undefined. When the fetch succeeds it stores the JSON and calls onReady so the caller re-renders. On failure it stores null and also calls onReady so fallback art shows. atlasFailed tells the null case apart from in flight, since getAtlas collapses both to undefined.

## Resolving a sub-rectangle
Lines: 61-106
SubRect holds a source x, y, width and height. subRectFor has three branches. For a Tilesheet the sprite is either a col,row pair or a flat index; the code splits, parses with Number, checks finiteness and bounds, and computes the position from the margin and spacing, using the optional chaining plus nullish defaults. For an animated manifest it returns null, since frames are cut elsewhere. Otherwise it looks the name up in subTextures. atlasUrlOf returns the atlas URL or undefined for an empty string, and isAtlasAsset requires both atlas and sprite.

## Drawing
Lines: 108-142
AssetSource bundles the image, an optional rect and an aspect ratio. resolveAssetSource returns null while the atlas is loading or the name misses, and otherwise either the slice with its own aspect or the whole image with natural dimensions. blit calls drawImage in its nine argument form for a slice and its five argument form for a whole image.

Canvas painters elsewhere in the renderer call these functions, and the core index re-exports the module.
