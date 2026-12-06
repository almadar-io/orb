## What this file is for
Lines: 1-28
This file holds the atoms that draw images packed into atlas sheets: AtlasImage, AtlasPanel and a hook that extracts one slice as a data URL. A sprite atlas is one big picture with many small images, plus a JSON file that names each rectangle. The header of AtlasImage calls it the one chrome-side renderer for Asset images.

It imports getAtlas, subRectFor, isAtlasAsset and the SpriteRef type from the sibling lib/atlasSlice module, which is defined elsewhere, plus cn and domPassthrough. AtlasImageAsset extends SpriteRef with an optional name and category. AtlasImageProps extends A11yProps without aria-hidden, which it declares again as a plain boolean. Its fields are asset, size, width, height, fill (cover the nearest positioned ancestor), fit, alt, className and style. The doc tag accessibleName alt names the prop that labels the element.

```mermaid
flowchart LR
A[getAtlas] --> B[useAtlasSliceDataUrl]
C[getSheetImage] --> B
B --> D[AtlasPanel]
A --> E[AtlasImage]
C --> E
```

## Extracting a slice for CSS
Lines: 30-59
sliceDataUrlCache is a Map from a key to a data URL, held at module level so every instance shares it. useAtlasSliceDataUrl is a hook that returns a string or undefined. It uses useReducer with an increment function only as a way to force a re-render, named bump, a common idiom. It returns undefined unless the asset is an atlas asset, builds a key from the atlas and sprite names, and returns a cached URL if there is one.

Otherwise it asks for the atlas and the sheet image, passing bump so the hook re-runs when they load. If either is missing, or the sprite name has no rectangle, it returns undefined. It then creates a canvas the size of the rectangle, turns off image smoothing to keep pixel art crisp, draws the sub-rectangle, converts it with toDataURL, caches and returns it. The result lets CSS border-image or background-repeat work, because CSS cannot crop a packed sheet by itself. The non-null assertions after asset, written with an exclamation mark, rely on the guard that came before.

## AtlasPanel
Lines: 61-100
AtlasPanelProps has the asset, a borderSlice, a border width, a mode of nineSlice or repeat, className, style, children and aria-hidden. AtlasPanel is a function component. It gets the data URL from the hook and builds a skin style. Without a URL the skin is empty, so a plain container shows while loading. In repeat mode it sets a repeating background image. Otherwise it sets the CSS border-image properties: the source, the slice with a fill keyword, the width and a stretch repeat, plus pixelated rendering. A nine-slice scales the corners crisp and stretches the edges. It renders a span with the skin merged under the caller's style.

## The image cache
Lines: 102-122
imageCache maps a URL to a loaded image or null, and imageWaiters maps a URL to a Set of callbacks. getSheetImage returns the cached image, or registers the callback, starts loading once with crossOrigin anonymous, and returns null. When the image loads it stores it, calls every waiting callback and clears the set. The expression that gets the set or creates it uses the nullish operator and a non-null assertion. This is a small publish and subscribe cache shared across all instances.

```mermaid
sequenceDiagram
AtlasImage->>ImageCache: request atlas image
ImageCache-->>AtlasImage: loaded image
AtlasImage->>AtlasImage: extract slice
```

## AtlasImage
Lines: 124-207
AtlasImage defaults fill to false and fit to contain. It uses the same bump trick, a canvas ref and the guards. sliced is true for an atlas asset. The atlas, the sheet image and the rectangle are looked up only for sliced assets.

An effect draws the sub-rectangle into the canvas whenever the image or the rectangle numbers change, with smoothing off. The width and height are the fill percentage or the width and height or the size, and the box style adds absolute positioning when filling, object-fit and pixelated rendering, and the caller's style.

It returns null without a URL. For a sliced asset still loading, it returns an empty span that reserves the box, so the whole sheet never flashes. When ready it renders a canvas with role img and a label from alt, name or category, unless hidden. For a plain asset it renders an img element with the label and numeric width and height attributes.

## How the crate uses it
Lines: 207-207
The file ends with a displayName for AtlasImage. Other atoms import it, for example Badge, in this folder, uses it for an icon asset, and the GameShell template uses AtlasPanel, both defined elsewhere.
