## What this file is for
Lines: 1-98
This module resolves the drawing axes of a learning canvas into concrete values. It is the Rust twin of the CanvasTheme type in @almadar/core, which exists for surfaces that cannot evaluate CSS, such as native painters. Tones and weights come from a built-in heritage theme in light and dark. A host that has resolved its own theme passes it in as the scene's canvasTheme JSON, and it overlays the defaults field by field.

The file begins with a type alias Rgba for an array of four f32, and css_of, which turns a color back into a CSS rgba string with a closure that clamps and rounds to a byte. Three small enums follow: FillStyle with solid, tint, outline and hatch, Marker with triangle, open, line and dot, and Weight with thin, normal and bold. FillStyle and Weight have a parse function that maps a string to Option of Self with a match, so unknown names become None rather than an error. All three derive Debug, Copy, Clone, PartialEq and Eq, which makes them cheap value types.

The DiagramTheme struct holds everything a painter needs: ground and surface colors, a HashMap of tone names to colors, an array of three stroke widths, line cap and join, dash and dot patterns, the default fill style and opacity, the marker, label settings, a text size table, a corner radius and a motion flag. Doc comments on the fields name the matching canvasTheme path.

## The heritage palette
Lines: 99-184
Three consts hold the data. TONES is a fixed array of twenty-two names, from ink and label through series-1 to series-8 and the semantic tones such as success, warning and error. HERITAGE_LIGHT and HERITAGE_DARK are arrays of the same length holding hex colors, so the two palettes line up with the names by position. The array type with an explicit length of 22 makes a mismatch a compile error.

The helper hex parses a CSS color with parse_css_color from the base crate and falls back to opaque black. The function heritage takes a bool for dark, picks a palette by reference, and zips TONES with the palette to build the HashMap using iterators and collect. It also fills a text size table for xs through 2xl, picks the ground and surface colors with an if expression, and sets stroke widths of 1, 1.5 and 2.5, round caps and joins, a dash of six and four, a dot of one and four, a tint fill at sixteen percent, a triangle marker and motion enabled.

```mermaid
flowchart LR
A[TONES] --> D[heritage]
B[HERITAGE_LIGHT] --> D
C[HERITAGE_DARK] --> D
D --> E[DiagramTheme]
```

## Overlaying a host theme
Lines: 185-298
The from_scene function reads the colorScheme string from the props, builds the heritage theme for it and then, if the props contain a canvasTheme object, calls overlay. The overlay method takes a mutable borrow of self and the JSON, and only writes fields that are present and valid.

It defines a closure named color that turns a JSON value into an Rgba through as_str and and_then. It then goes through ground, surfaces by JSON pointer, per-tone colors, stroke widths by key in an enumerate loop, dash lists through a second closure that collects an iterator of Option values into one Option of Vec, line caps, joins, fill style, opacity, marker, label settings, the motion flag, text sizes and the corner radius. Most branches are if-let chains or matches on a string with an underscore arm that ignores unknown values. Because every step is optional, a theme that carries only ground changes only ground, which the tests below confirm.

```mermaid
stateDiagram-v2
[*] --> Heritage
Heritage --> Overlaid : canvasTheme present
Heritage --> Ready : none
Overlaid --> Ready
Ready --> [*]
```

## Looking up colors and sizes
Lines: 299-366
The accessor tone returns an Option of Rgba copied out of the map. stroke_width matches a Weight to an index into the strokes array. text_px looks up a size step and falls back to the sm size through unwrap_or_else, although its comment says an unknown step is a caller bug.

The series_tone function returns the name series-N for a zero-based index, wrapping modulo eight. with_series takes self by value and returns it, replacing the categorical palette: each given color is resolved through mark_color and then written to all eight series tones by cycling with a modulo. Taking and returning self is the consuming builder pattern.

The mark_color function is the main resolver. An absent or empty value takes the fallback tone, a known tone name resolves through the theme, a CSS literal is parsed, and anything else is reported once through gap_once from the diagnostics module and uses the fallback. The nested closure fallback_color shows a closure that borrows self.

## Tests and how the crate uses the theme
Lines: 367-455
The test module checks the behavior of each piece. A dark scheme swaps palette and ground. Motion is on unless the theme turns it off, with controls for enabled and for a theme that says nothing. Surfaces overlay muted and card, while a plain scene keeps the heritage value. A partial overlay changes ground, ink and bold stroke but leaves grid and thin untouched. mark_color is tested through tone, literal and fallback. The series override cycles two colors across eight tones and leaves non-series tones alone.

Other learning modules, defined elsewhere, build a DiagramTheme from the scene props with from_scene and pass it to the shape painter through the paint context, so every mark resolves its color, stroke and text size here. The shape module in the same folder imports DiagramTheme, FillStyle, Marker, Rgba and Weight from this file.
