## What this file is for
Lines: 1-52
This file resolves the theme's drawing settings for one scope and offers helpers that every drawing surface uses to turn a mark's roles into canvas state. The header explains why it exists: SVG and DOM surfaces can use CSS variables directly, but canvas 2D and three.js cannot, so the variables must be read and resolved to concrete values. The CanvasTheme type is defined in core.

The imports are many type names and a few constants from core, a logger and the color helpers from theme-color. toneVar builds a CSS variable name from a tone. SERIES_TONES lists the eight series tones. TONE_SET is a Set of the allowed tones, and isDiagramTone is a type guard using it. colorCss turns a resolved color into a string, keeping alpha when below one. oneOf checks a value against allowed keywords and returns a fallback with a logged warning when the value is non-empty and invalid.

## Reading computed values
Lines: 54-139
PLAIN_LENGTH is a regular expression for a number with an optional px. ScopeReader is a class that reads custom properties as they compute inside one element. Its constructor uses a parameter property, private readonly scope, which declares and assigns a field in one step. It gets the computed style and appends a hidden span, a probe, to the scope. dispose removes the probe.

raw reads a trimmed property value. length parses a plain value directly; if the value is derived through calc or var, it sets the probe's width to the variable, reads back the computed width and parses that, or logs a warning and falls back. number does a finite check. durationMs parses milliseconds or seconds, using the probe's transition duration for an alias. color tries to parse the raw value, else resolves it through resolveThemeColor. shadow reads a box shadow through the probe and extracts the color and lengths with regular expressions. family returns the raw value or a fallback.

## Palette, fonts and helpers
Lines: 141-176
paletteOf loops over the theme palette keys and resolves each non-empty color. fontsOf, for each of display, body and mono, splits the font stack on commas, strips quotes, takes the first name as the family, the last generic family in the stack and the font file variable. dashList parses a dash pattern and falls back if any part is not a finite non-negative number. prefersReducedMotion asks the document's window for a media query, guarding for a missing function.

## Resolving the whole theme
Lines: 178-265
resolveCanvasTheme creates a ScopeReader and uses try and finally so the probe is always removed. It resolves each diagram tone, using transparent and recording an unresolved list when one is missing. It reads the ground color, text sizes with fallbacks, and then returns a large object: ground, surfaces, tones, series, stroke weights, line cap and join through oneOf, dash and dot lists, fill style, opacity, roughness, glow, shadow, marker, font faces, label settings, text sizes, corner, motion with durations and an enabled flag that respects reduced motion, scene settings for three.js such as roughness, ambient light and fog, the palette and the fonts.

```mermaid
flowchart LR
A[scope element] --> B[ScopeReader]
B --> C[resolveCanvasTheme]
C --> D[CanvasTheme]
```

## Color, stroke and label helpers
Lines: 267-337
withSeries returns the theme unchanged unless a series override and scope exist, and otherwise replaces the series tones with the resolved colors. markColor resolves a mark's color slot: absent gives the fallback tone, a tone name resolves through the theme, a var or color-mix expression resolves through the scope, and a literal passes through. markStrokeWidth prefers a literal width, then the role, then the normal weight. labelFont builds a canvas font string from the weight, size and family. labelText upper-cases text when the theme says so. fillLabel draws a halo with the ground color before the text, using a Pick type for the context so tests can pass a small object. outlineStroke and outlineCarriesFill decide when an outline mark takes the fill's color.

## Drawing helpers
Lines: 339-481
applyLineCharacter sets cap, join and glow. markDash maps a dash role to a dash list. wobble gives a deterministic value between minus one and one from coordinates using sine and a large multiplier, so a hand-drawn look is stable between frames. tracePolyline traces a path, adding wobble scaled by the theme's roughness and subdividing long segments; with zero roughness the geometry is exact. arcPoints returns points on an ellipse arc. fillMark fills in the theme's style: nothing for outline, a clipped hatch of diagonal lines, or a fill with the tint opacity, with the theme's shadow applied. drawMarker draws an arrowhead using a switch on the marker style: triangle, open or line, or dot.

Every drawing surface of the renderer that draws on a canvas calls these helpers; those surfaces are defined elsewhere.
