## What this file is for
Lines: 1-28
This file checks theme overrides for contrast and offers colour helpers. The header ties it to gap G-RABIT-037: an override paints only the colour tokens it carries over the app's theme, so it must be self-contained, with real tokens, both sides of every contrast pair it touches and WCAG AA on each pair.

It imports the ThemeDefinition type and THEME_PRESETS from the themes index. MIN_TEXT_CONTRAST is 4.5, the AA threshold for normal text. ThemeOverrideIssue is an interface with token, mode and message. colorVocabulary builds a Set of every colour key found in any preset's base colours or any variant's colours, using nested for-of loops and the nullish operator to treat missing maps as empty.

## Pairs and colour maths
Lines: 30-67
contrastPairs starts with background with foreground and surface with foreground, then adds every key whose name plus the suffix foreground also exists in the vocabulary. Template literals build the key names.

opaqueRgb parses a colour with regular expressions: three or six digit hex, or an rgb function, returning a tuple of three numbers or null. Tuple types fix the length and element types. luminance applies the WCAG linearisation to each channel through a local arrow function lin. contrastRatio parses both colours, sorts their luminances so the lighter one comes first, and returns the WCAG ratio, or null if either colour is not opaque.

```mermaid
flowchart LR
A[opaqueRgb] --> B[luminance]
B --> C[contrastRatio]
C --> D[themeOverrideIssues]
```

## Checking an override
Lines: 69-99
themeOverrideIssues takes a partial ThemeDefinition and returns a list of issues. It builds layers: the base colours, plus one layer for each variant whose effective colours are the base with the variant's colours spread over it. For each layer it flags tokens not in the vocabulary. For each pair it skips pairs the layer does not touch, flags a pair when one side is missing, flags colours that are not opaque hex or rgb, and flags ratios below the minimum, formatting the ratio with toFixed. The function collects issues and never throws.

## Making colours legible
Lines: 101-152
toHsl and hslHex convert between RGB and HSL, with hslHex returning an uppercase hex string through padStart. legibleColor returns a colour unchanged if it already reaches the minimum on every surface. Otherwise it decides from the average surface luminance whether to lighten or darken, then moves the lightness in 0.5 percent steps up to 200 times, keeping the hue and saturation, and returns the first candidate that reads. A type predicate in the filter narrows surface colours to non-null tuples.

compositedOver blends a translucent rgba colour onto an opaque ground and returns hex, and returns any other value unchanged. The non-null assertion operator, written with an exclamation mark, appears where the regular expression guarantees a capture group.

## How the crate uses it
Lines: 152-152
The themes index re-exports MIN_TEXT_CONTRAST, compositedOver, contrastRatio, legibleColor and themeOverrideIssues. The code that applies theme overrides is defined elsewhere.
