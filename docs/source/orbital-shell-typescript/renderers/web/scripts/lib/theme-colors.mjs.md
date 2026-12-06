## What this file is for
Lines: 1-8
This library holds the shared theme color math for the contrast audits. Per its header it parses the theme blocks of the theme CSS, resolves variable aliases, and measures WCAG contrast with translucent colors composited correctly. It imports readFileSync, readdirSync and resolve. Every function except luminance is exported.

## Parsing colors
Lines: 9-25
parseColor takes raw CSS text, trims it, and tries two regular expressions. The first accepts a hex color with 3, 6 or 8 digits, case-insensitive. A three-digit value is expanded by doubling each character with split, map and join. The channels are read with parseInt in base 16, and an eight-digit value gives an alpha from the last byte divided by 255. The second pattern accepts rgb or rgba with comma-separated numbers read by parseFloat. Anything else returns null. The result is an object with r, g, b and a fields.

## Compositing and contrast
Lines: 26-49
compositeOver blends a foreground over a background using the standard alpha compositing formula: the combined alpha, then each channel weighted by alpha. A zero combined alpha returns opaque black to avoid dividing by zero. The result has alpha 1.

luminance converts each channel from sRGB to linear light with the piecewise formula, using a small inner arrow function f, and weights them by 0.2126, 0.7152 and 0.0722. contrast takes two colors and returns the WCAG ratio: the lighter luminance plus 0.05 over the darker plus 0.05, using Math.max and Math.min.

```mermaid
flowchart LR
A[parseColor] --> B[compositeOver]
B --> C[luminance]
C --> D[contrast]
```

## Loading theme modes
Lines: 50-74
loadThemeModes reads a themes folder and keeps CSS files that do not start with an underscore, are not the index, and match an optional filter. For each file, sorted for stable order, it reads the text and uses matchAll with a pattern for data-theme blocks, with the s flag so the dot-like classes cross lines, destructuring each match into a name and body. A second matchAll collects each custom property declaration into a plain object.

It defines a recursive raw function that looks up a variable and follows var references up to five levels deep, returning undefined when something is missing or the chain is too long. The depth limit guards against cycles. The color function parses the resolved text. Each mode object holds its file, name, raw and color, closures over its own variable map.

## Pair contrast
Lines: 75-88
pairContrast measures a text color on a background color for one mode. It reads the page background, returns null if either color is missing, composites a translucent fill over the page, then composites translucent text over that fill, and returns the contrast. This order matches how the browser paints layers.

## How the crate uses it
Lines: 88-88
The component contrast audit and the theme contrast audit import loadThemeModes and pairContrast. The theme CSS files it reads are defined outside this file.
