## What this file is for
Lines: 1-44
This file defines MiniMap, a small canvas that draws a whole game map as coloured dots, a viewport outline and a blinking player marker. It uses a real HTML canvas through a ref, and DOM only for the border and the player dot.

The file has three exported interfaces. MiniMapTile and MiniMapUnit each have x, y and color, and the unit adds an optional isPlayer. MiniMapProps extends A11yProps and lists tiles, units, width, height, mapWidth, mapHeight, viewportRect of the Rect type, className, and two Record maps from key to Asset, tileAssets and unitAssets, which replace flat colours with sprites.

```mermaid
flowchart LR
A[MiniMapProps] --> B[MiniMap]
C[DEFAULT_TILES] --> B
D[loadImg] --> E[effect]
B --> E
E --> F[canvas]
```

## Defaults
Lines: 46-59
DEFAULT_TILES, DEFAULT_UNITS and DEFAULT_VIEWPORT are module constants used as default parameter values. Because they are defined once at module level, their identity is stable between renders, which matters since they are in an effect dependency list.

## Component setup and image cache
Lines: 61-95
MiniMap destructures props with defaults: a 150 by 150 display and a 100 by 100 logical map. It gets a translation function and a canvas ref typed as HTMLCanvasElement or null. A second ref holds a Map from URL to HTMLImageElement, a cache that survives renders.

loadImg returns a loaded image or null. If cached it returns the image only when complete. Otherwise it creates an Image, sets crossOrigin to anonymous so the canvas stays untainted for capture, sets the source and an onload callback, caches it and returns null. The onload callback only clears a zero-size rectangle, which draws nothing; the comment says it forces a repaint but that code has no visible effect, so a newly loaded image appears on the next effect run.

## Drawing effect
Lines: 97-149
A useEffect runs after render. It gets the canvas and 2D context, returning early if either is missing. It computes scale factors from display size over map size, clears and fills the background dark. Tiles are drawn first: for each, an asset is looked up by the tile colour, then the key default, using optional chaining. The pixel rectangle is the floored position with a size of at least 1. A loaded image is drawn, otherwise a coloured rectangle.

Units follow. Player units are skipped because the player marker is a DOM overlay. Other units draw a 5 pixel sprite or a 3 pixel square. Finally the viewport rectangle is stroked in white. The dependency list has every input, so a change in any redraws the whole map.

```mermaid
sequenceDiagram
MiniMap->>canvas: clear and fill background
MiniMap->>canvas: draw tiles
MiniMap->>canvas: draw units except player
MiniMap->>canvas: stroke viewport
```

## Rendering
Lines: 151-198
Outside the effect it recomputes the scales, finds the player unit with find and derives left and top positions, or null. The component returns a fragment holding a style element with a keyframes rule named minimap-blink, then a relative Box that contains the canvas. The canvas has role img and a translated aria-label, and receives the passthrough props. When a player exists, an absolutely positioned three pixel white Box blinks with a CSS animation and ignores pointer events. The file ends with a displayName. Users of MiniMap, such as a game HUD, are defined elsewhere.
