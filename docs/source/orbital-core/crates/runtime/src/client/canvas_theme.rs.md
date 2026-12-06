## What this file is for
Lines: 1-12

This file resolves the drawing axes a native canvas paints with from the merged tokens of the current theme. Its header calls it the Rust twin of resolveCanvasTheme in the web UI package, evaluated over the same token and CSS chain the web theme provider runs, limited to the fields the native renderer reads. Parity with the web is pinned by JSON fixtures generated in Chromium.

It sits in the client module of the runtime crate. It depends on ThemeTokens from the base schema types and on serde and BTreeMap for the output type.

## Constant tables
Lines: 14-98

Several const arrays hold the lookup data. DIAGRAM_TONE_COLOR_KEYS maps 22 tone names to the color key each reads. DIAGRAM_COLOR_DEFAULTS gives the alias each diagram key falls back to when the theme sets none. TEXT_SIZES gives default pixel sizes, and THEME_PALETTE_KEYS lists the 34 colour keys the palette carries. UNRESOLVED_COLOR is the string currentColor.

A const array has its length in its type, such as [(&str, &str); 22], so the compiler checks the count. The string slices are &str with a static lifetime, since literals live for the whole program.

## The output types
Lines: 100-172

CanvasStrokes, CanvasSurfaces, CanvasLabel, CanvasScene, CanvasTheme and CanvasFont are plain structs. They derive Debug, Clone, PartialEq, Serialize and Deserialize. The derive macros generate the trait implementations at compile time, and serde's rename_all attribute makes fields such as key_color appear as keyColor in JSON, matching the web names. CanvasTheme holds BTreeMaps, which keep keys sorted so output is deterministic.

```mermaid
classDiagram
CanvasTheme --> CanvasStrokes : strokes
CanvasTheme --> CanvasSurfaces : surfaces
CanvasTheme --> CanvasLabel : label
CanvasTheme --> CanvasScene : scene
CanvasTheme --> CanvasFont : fonts
```

## The canvas_theme function
Lines: 174-404

canvas_theme takes a borrowed ThemeTokens and returns an owned CanvasTheme. Most of it is Option chaining. It defines closures that capture the colors map: color_of parses one key, diagram_key falls back to the alias table, and series_key falls back to rotating the primary hue by 45 degrees per step. A closure is an anonymous function that can borrow the variables around it.

It then resolves tones by a loop over the tone table, with a branch on the key prefix. The series is the first eight tones. The ground comes from the surface diagram token, then the card color, then transparent. Strokes use a chain of and_then, or_else and unwrap_or_else, where each level falls back to a geometry or typography token and then a number. Text sizes pull from the type scale with a match on the key. The scene reads numbers with a helper that parses text and falls back to a default. The palette is built with filter_map, which keeps only the colors that parse.

Fonts are the most involved. For display, body and mono, it replaces var(--font-family) with the typography stack, splits by commas, trims quotes, and finds the last generic family name with matches!. The question mark operator inside the closure skips a role with no family. The final struct literal fills the remaining fields with defaults such as round caps and a 0.18 fill opacity.

## Parsing helpers and Rgba
Lines: 406-497

parse_px strips an optional px suffix and parses. parse_list splits on commas or whitespace and collects a Vec of f64 into an Option, so one bad number makes the whole result None. Collecting an iterator of Options into an Option is a standard Rust idiom.

Rgba is a Copy struct, so passing it never moves ownership. Its css method serializes like Chromium, with rgb when opaque and rgba otherwise. parse_color handles hex in 3, 4, 6 and 8 digits and rgb or rgba functions with percent values, returning None for anything else such as currentColor.

## Colour space maths
Lines: 499-557

rotate_series reproduces a CSS relative color: it converts the primary to OKLCH, clamps lightness to 0.45 through 0.72, raises chroma to at least 0.12, rotates the hue and converts back. to_linear and from_linear apply the sRGB transfer curve. srgb_to_oklch and oklch_to_srgb use fixed matrices and cube and cube-root steps. These are private functions in the module, visible only here.

```mermaid
flowchart LR
A[rotate_series] --> B[srgb_to_oklch]
A --> C[oklch_to_srgb]
B --> D[to_linear]
C --> E[from_linear]
```

## Tests and how the crate uses this file
Lines: 559-793

The main test loads the JSON fixtures, resolves each preset in light and dark, and compares every field to the web value with a tolerance on colors. A control test changes a tone and a stroke and checks that exactly two mismatches are reported, proving the checker can fail. Other tests cover rotated series, a theme with no colors, the palette and fonts, and parse_color forms. Native renderers call canvas_theme to paint. The renderer code is defined elsewhere.
