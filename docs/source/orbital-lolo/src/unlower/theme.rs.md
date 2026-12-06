## What this file is for
Lines: 1-7

This small file belongs to the unlower module of orbital-lolo. Its doc comment says it turns theme definitions back into the lolo theme declaration. A theme in the lowered program is JSON-like data with token maps, and the lolo surface language has a block syntax for it, so this file rebuilds the surface form.

It imports UnlowerError from the parent module, the theme AST types InlineTheme, ThemeDecl and ThemeTokenMaps with a constant THEME_TYPED_AXIS_KEYS from the crate's ast module, ThemeRef from the core schema, and serde_json::Value. The only item other files use is theme_decl at the end.

```mermaid
flowchart LR
A[ThemeRef] --> B[theme_decl]
B --> C[token_maps]
C --> D[string_map]
C --> E[typed_axis]
B --> F[ThemeDecl]
```

## Reading token maps from JSON
Lines: 8-51

string_map takes an optional JSON value, treats it as an object if it is one, and collects every entry whose value is a string into a Vec of key and value pairs, then sorts it. The chain and_then, into_iter and flatten turns an Option of an object into zero or more entries, which is a compact way to skip absent data. Sorting makes the printed theme deterministic.

typed_axis does a similar job for axes that have a fixed list of keys. It looks up the axis name in THEME_TYPED_AXIS_KEYS, a table of pairs of an axis and its key slice, and falls back to an empty slice with unwrap_or. Then it walks the keys in the table's order, not the data's order, and keeps those present as strings. The let else form at the top returns an empty Vec when the value is not an object, which keeps the happy path unindented.

AUTHORABLE is a const array of thirteen names with a fixed length written in its type. It lists the token axes that the lolo syntax can spell, plus displayName.

## Building the token maps
Lines: 52-80

token_maps converts one JSON value into a ThemeTokenMaps. First it refuses any key that is not in AUTHORABLE by calling find on the object's keys, and returns an UnlowerError that says the axis has no lolo spelling. This is the error handling: a value that cannot be printed is reported, not dropped, since the contract is that the printed text lowers to the same program.

The motion axis is stored one level deeper, under a shapes key, so the function digs it out with chained get and map calls. The result fills twelve fields. Five of them, colors, radii, spacing, typography and shadows, go through string_map. The others go through typed_axis with their own axis names. The struct literal makes the symmetry with the formatter's list of categories easy to see.

```mermaid
sequenceDiagram
participant T as theme_decl
participant M as token_maps
T->>M: tokens as JSON
M-->>T: ThemeTokenMaps or error
T->>M: each variant
M-->>T: variant maps
```

## Resolving a theme reference
Lines: 82-103

theme_decl matches on ThemeRef. A Reference holds a registry key and becomes ThemeDecl::Reference with a clone of the key. An Inline theme definition is converted through serde_json::to_value, with map_err turning a serde error into an UnlowerError. Going through JSON gives the code a uniform Value to read with the helpers above.

Variants are handled by looping over the optional map with flatten, so an absent map is an empty loop. Each variant is converted to a Value and run through token_maps, and the list is sorted by name. The function returns ThemeDecl::Inline with the name, the optional display name, the main token maps and the variants.

The parent unlower function calls theme_decl for the app level theme and each entry of the themes list, and orbital.rs calls it for an orbital's own theme. The formatter in the tooling folder then prints the ThemeDecl.
