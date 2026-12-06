## What this file is for
Lines: 1-28
GameIcon is an atom that draws an icon at a fixed pixel size, either from an image asset or from the active icon family. It is used by game-style interfaces. The file imports React as a namespace, the Asset and A11yProps types from the core package, cn, the IconInput type from Icon, the family resolver helpers, and AtlasImage.

A constant sizeMap turns the names sm, md and lg into 16, 24 and 32 pixels. GameIconProps extends A11yProps and has assetUrl, a required icon, size as a number or a named size, alt and className. A doc tag, accessibleName alt, tells tools which prop names the control.

## Choosing what to render
Lines: 30-51
GameIcon is a function component. The pixel size is a number as given or looked up in sizeMap, using typeof to narrow a union. useIconFamily is a hook that reads the current icon family from the theme.

If assetUrl has a url, the component returns an AtlasImage with the asset, the pixel size, and alt text taken from the alt prop, then the asset category, then an empty string, chained with nullish coalescing. Otherwise the icon is resolved: a string goes through resolveIconForFamily with the family, and a component is used directly. The result is stored in a capitalized variable I so JSX treats it as a component, and rendered with width and height. A flex-shrink-0 class stops it shrinking in flex layouts.

```mermaid
flowchart LR
A[assetUrl] -->|has url| B[AtlasImage]
C[icon] -->|string| D[resolveIconForFamily]
C -->|component| E[direct render]
```

AtlasImage and the resolver live in other files.
