## What this file is for
Lines: 1-13
This script generates a theme CSS file from an .orb schema. The header says it analyses the schema and derives a client theme from the domain, entity names and style hints. It imports fs and path. The data tables come first, with the interfaces they use declared further down the file, which TypeScript allows because interfaces are types hoisted at compile time.

## The domain theme table
Lines: 11-175
DOMAIN_THEMES is a Record from a domain name to a ThemeConfig. The entries cover garden and agriculture, healthcare and medical, finance and banking, ecommerce and retail, game and gaming, and education and learning. Each entry gives hex colors for primary, primary hover, secondary, accent, muted, background, foreground and border, and three strings: a metaphor and the names of a shadow preset and a radius preset. Synonym domains repeat the same values.

## Presets and shapes
Lines: 176-266
SHADOW_PRESETS maps a shadow name to four CSS shadow strings: main, small, large and hover. RADIUS_PRESETS maps a radius name to four pixel sizes. The names used in the theme table refer to these two tables by string key, so the lookup is by name, not by a typed link.

ThemeConfig, ShadowConfig and RadiusConfig are interfaces of plain string fields. OrbitalSchema here is a local, narrow interface with only the fields the script reads: name, version, description, orbitals with optional entity and fields, and traits. Declaring a local shape means the JSON parse result is described by structure without importing the real schema type.

```mermaid
classDiagram
ThemeConfig --> ShadowConfig : shadows key
ThemeConfig --> RadiusConfig : radius key
OrbitalSchema --> ThemeConfig : detectDomain picks
```

## Detecting the domain
Lines: 267-314
detectDomain returns a string. It lowercases the schema name and description, then checks in turn: whether the name contains any domain key of the table, whether the description does, and finally keyword lists per domain, tested against entity names, the name and the description with includes. Object.keys and Object.entries are used to loop. When nothing matches, it returns the string default. This is plain substring matching, so the result depends on word fragments appearing in the text.

## Building the CSS
Lines: 315-421
generateThemeCSS takes a theme name and config and picks shadows and radius presets, using the or operator to fall back to the minimal shadow set and the gentle radius set when the key is unknown. It returns one large template literal: a comment header with the metaphor and the time, and one CSS rule scoped by a data-design-theme attribute selector. Inside are custom properties for colors, shadows, radii, border widths, typography, transitions, transforms, focus ring, card and button values. Several come from the config and some are fixed text.

adjustBrightness parses a hex color with parseInt in base 16 and shifts each of the red, green and blue channels by a percentage of 255, using bit shifts and masks to split the channels and Math.max and Math.min to clamp them to the byte range. It rebuilds the hex by adding 0x1000000 so that toString gives a leading digit, then slicing it off. A comment calls this a simple implementation.

## The exported function and command line
Lines: 422-481
generateThemeFromSchema reads and parses the schema into the local type, detects the domain and logs it, picks the table entry or a neutral default object, derives a theme name by lowercasing and replacing non-alphanumeric runs with hyphens, builds the CSS, writes it when an output path is given, and returns the CSS text. The optional parameter makes the write optional.

When the file is run directly, as checked with require.main and module, it reads arguments, prints usage and exits with status 1 when the schema path is missing, and defaults the output to a theme file beside the schema.

## How the crate uses it
Lines: 481-481
The design system generator script imports generateThemeFromSchema. The theme names this script writes are used by the web renderer's theme attribute selectors, which are defined in its CSS files elsewhere.
