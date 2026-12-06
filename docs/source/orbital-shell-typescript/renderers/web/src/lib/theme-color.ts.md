## What this file is for
Lines: 1-33
This module resolves a theme color expression such as var of a color token or color-mix to a concrete sRGB value. It is for surfaces that cannot evaluate CSS themselves, namely canvas 2D fillStyle and three.js materials. SVG and DOM take the expression unchanged. It imports createLogger and makes a logger. ResolvedColor has r, g, b and a numbers and a css string for the opaque rgb form, with alpha carried separately. THEME_SERIES is a readonly array of eight var expressions for the categorical series colors that every chart and diagram shares.

## Number and color-space helpers
Lines: 35-65
channel scales a string to a number, clamps it to the range zero to 255 with Math.min and Math.max and rounds it. make builds a ResolvedColor. gamma clamps a linear value and applies the sRGB transfer curve, a linear segment near zero and a power curve above it. fromOklab converts OKLab to sRGB using Björn Ottosson's matrices: it cubes three linear combinations to get the cone responses, then multiplies by a second matrix and applies gamma to each channel. component reads a CSS number or percentage, treating none as zero and scaling a percentage by the value that one hundred percent stands for.

```mermaid
flowchart LR
A[oklch or oklab] --> B[fromOklab]
B --> C[gamma]
C --> D[ResolvedColor]
```

## parseComputedColor
Lines: 67-98
NUM is a string pattern for a CSS number, percentage or none. OKLCH and OKLAB are regular expressions built from it with the RegExp constructor. parseComputedColor trims the input and tries each serialization in turn. For oklch it converts hue from degrees to radians and chroma times cosine and sine into the a and b axes. For oklab it reads the three components directly. It then handles three or six digit hex, expanding the short form by doubling each character, rgb and rgba with an optional alpha, and color of srgb. Anything else returns null, so the return type is a ResolvedColor or null.

## Probing the browser
Lines: 100-132
SENTINEL is the string rgb of one, two, three. getComputedSentinel creates a hidden span with that color, appends it to the body, reads its computed color and removes it. resolveThemeColor takes a value and a scope element. It places a wrapper with the sentinel color in the scope and a probe inside it with the value. The comment explains why: an undefined var is invalid at computed-value time and silently inherits, so the sentinel parent makes that inheritance detectable. If the computed result equals the sentinel the function returns null, and otherwise it parses the computed color. A null result logs an error with the value and the computed text. Using the scope element means its data-theme applies.

```mermaid
sequenceDiagram
participant Caller
participant Resolve as resolveThemeColor
participant DOM
Caller->>Resolve: value and scope
Resolve->>DOM: probe inside sentinel wrapper
DOM-->>Resolve: computed color
Resolve->>Resolve: parseComputedColor
Resolve-->>Caller: ResolvedColor or null
```

## How the crate uses it
Lines: 130-132
Canvas painters and three.js scene code in the renderer call resolveThemeColor with the current theme scope. Those callers are defined elsewhere, as is mermaidTheme.ts, which maps the same theme through a different route.
