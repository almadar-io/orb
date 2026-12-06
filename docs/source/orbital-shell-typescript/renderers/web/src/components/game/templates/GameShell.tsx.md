## What this file is for
Lines: 1-21
This file defines GameShell, a thin full-screen game surface. The header says it contributes positioning and the game skin (a font, nine-slice panel chrome and floating overlays) and nothing else: the canvas fills the viewport underneath, and composed atoms and molecules land in overlay slots. It is dumb by design: props in, layout out, with no descriptor resolution and no runtime logic.

It imports AtlasPanel, Box, Card and Typography from the shared core folder, resolveGameFontFamily from lib/gameFonts and GameOverlayContext from the GameMenu molecule.

```mermaid
flowchart LR
A[GameShell] --> B[children canvas]
A --> C[hud]
A --> D[controls]
A --> E[addons]
A --> F[overlay]
```

## The props
Lines: 22-47
GameShellProps extends the aria attributes minus A11yProps and A11yProps. Each slot prop is a React.ReactNode: hud floats along the top, addons floats bottom right, controls floats bottom left and overlay is a centered layer. The comments mark these as legacy chrome surfaces and say new behaviors emit the same chrome through render-ui slots named hud-top, hud-bottom, floating and overlay.

Other props are appName, className, showTopBar, children, backgroundAsset, hudBackgroundAsset and fontFamily. A property named data-theme is quoted because it is not a valid identifier, and it scopes a theme to the shell's subtree.

## The component
Lines: 49-90
GameShell is a constant typed as React.FC of its props, an arrow function component. The destructuring renames appName to appNameProp and the quoted data-theme key to dataTheme. The title falls back to a translated default and the display font comes from resolveGameFontFamily.

The root Box fills the viewport height with hidden overflow, and takes its colours from CSS variables with fallbacks. The comment explains a careful rule: the display font variable is set only when a font is passed, because always setting it inline would shadow the theme's own token for the whole subtree, as inline style beats provider variables. The style object is asserted as React.CSSProperties, since a custom property key is not part of that type.

## Layers
Lines: 91-160
Layers are stacked by z-index. An optional AtlasPanel in repeat mode draws a faint tiled pattern at z-index 0. The content Box, which holds the children, such as the canvas, fills the surface at z-index 1. A top bar at z-index 2 does not take pointer events itself, and its two children re-enable them. It holds a title Card, with an optional nine-slice panel behind the title text, and the hud slot.

This pattern of a container with pointer-events-none and children with pointer-events-auto lets clicks pass through gaps to the canvas below, which is what a game overlay needs.

## Floating clusters and the overlay
Lines: 162-224
Controls sit at the bottom left and addons at the bottom right, each a column with a drop shadow, drawn only when the slot is given. The overlay is a centered layer at z-index 3. Its content is wrapped in GameOverlayContext.Provider with value true, so a GameMenu rendered inside knows it is a banner over the arena and not a full screen. The file ends with a displayName.

```mermaid
sequenceDiagram
GameShell->>GameOverlayContext: Provider true around overlay
GameMenu->>GameOverlayContext: useContext
GameMenu-->>GameShell: renders as banner
```

## How the crate uses it
Lines: 224-224
GameShell is exported from the molecules barrel, defined elsewhere. The programs that fill the slots are .lolo compositions.
