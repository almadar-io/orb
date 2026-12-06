## What this file is for
Lines: 1-34

This module resolves drawing tones to a theme preset's colors and measures how far apart two colors look. Its header says the purpose is to let a test prove that the tones a simulation tells apart stay distinguishable in every theme. It imports DIAGRAM_TONE_COLOR_KEYS and the DiagramTone type from the canvas-theme types, and the ThemeDefinition type.

INDISTINCT_DELTA_E is an exported constant of ten: two marks closer than that, measured by CIEDE2000, read as the same color. ThemeMode is an interface of an id and a readonly record of color names to values. The id is the theme name for the base tokens, or the name and a variant joined by a colon.

themeModes returns the base mode plus every variant. The comment says a variant block carries only its own colors, and a key it omits falls back to the CSS defaults, not to the base. A base that declares no colors is left out, since it is not a designed mode. The function builds a list with a conditional expression, loops over Object.entries of the variants, and pushes a mode for each. toneColor looks up a tone's color key in a mode and returns the value or undefined when the theme leaves it to the CSS defaults.

## Hex to Lab conversion
Lines: 35-52

Lab is a readonly tuple of three numbers, which is a fixed-length array type. hexToLab converts an sRGB hex color to CIE L-star a-star b-star under the D65 white point. A regular expression accepts three, six or eight hex digits case-insensitively and ignores alpha, and any other form returns undefined. A three-digit form is expanded by doubling each digit. A local function lin parses a two-digit pair and applies the sRGB inverse gamma curve, and f is the Lab nonlinear function with its cube root branch. The tristimulus values come from the standard matrix multiplication, divided by the white point, and the result is the standard Lab formulas.

```mermaid
flowchart LR
A[hex color] --> B[hexToLab]
B --> C[Lab]
C --> D[ciede2000]
D --> E[colorDifference]
```

## Color difference
Lines: 53-111

ciede2000 implements the CIEDE2000 formula from the cited paper by Sharma, Wu and Dalal. It destructures both Lab values, computes chroma with Math.hypot, adjusts the a values using the G factor, computes hue angles with Math.atan2 in a small helper, and then the differences in lightness, chroma and hue. It builds the weighting terms for lightness, chroma and hue, the T term from four cosines, the rotation term and the final square root combination. The code uses the exponent operator and trigonometric helpers, working in radians through a conversion constant.

colorDifference takes two hex strings, converts both, and returns the difference, or undefined when either is not a hex color. It uses the pattern of returning undefined for invalid input, as hexToLab does.

The tests of the themes call these functions to check that the tones used by a simulation stay distinguishable. The tone key table and theme definition type live in other files.
