## What this file is for
Lines: 1-29

This module lets a 2D canvas scene be drawn in its host's theme. A colour slot named fill, stroke, color, bgColor or tint that holds a theme colour key or a diagram tone is replaced by that theme colour. A font whose family is display, body or mono takes the theme's family, loaded from a font file when the theme names one. With no theme, the names stay as written.

Two constants hold the rules: COLOR_SLOTS lists the five slot names, and FAMILY_KEYWORDS is public and lists the three family keywords. Both are fixed-size arrays, whose length is part of their type. register_face and TextFamily come from orbital_canvas_base, and the data is serde_json Map and Value.

The public functions are apply, families, apply_with and layered. apply resolves a props map in one call. families registers the theme's fonts once and apply_with reuses that list, so many values can be themed without registering again.

## Layering a theme
Lines: 30-52

layered takes the host's optional canvasTheme and the program's optional themeLayer and returns the merged theme. If there is no layer, the host theme is returned as is. Otherwise the host theme, or an empty object, becomes a mutable value, and for each of the two tables palette and fonts the layer's keys are inserted over the host's, key by key. The entry call with or_insert_with creates the table only when it is missing. Everything the layer does not name stays, so a program can change one colour without replacing the whole theme.

```mermaid
flowchart LR
A[Host theme] --> C[layered]
B[Theme layer] --> C
C --> D[Merged theme]
D --> E[apply]
```

## Registering families
Lines: 53-85

register_families goes through the three keywords. For each one found under fonts in the theme, it reads the generic family, the family name and the file, with defaults. It calls register_face, which returns an Option, and is_some tells whether the face is now available. If so the CSS family is the quoted name, otherwise it is the generic one. The result is a vector of pairs of a static keyword and a CSS string. filter_map drops keywords the theme does not define, because the question mark inside the closure returns None for them. generic_family is a match from the generic names to TextFamily variants.

## Walking the props
Lines: 86-135

walk and walk_object recurse over a mutable JSON tree. Because they take mutable references, they edit the value in place with no copying. walk_object loops over the map with iter_mut. A string under a colour slot name is looked up with theme_color, which searches palette and then tones and returns the first match. The match arms use guards, such as a pattern for a string with an if condition on the key, to pick the right branch. A string under the key font goes to theme_font. Every other value is walked further, so slots inside shadows and drawables are reached.

theme_font splits a CSS font string on whitespace, finds the token ending in px, and checks if the first family after it is a keyword. If it is, that keyword is replaced by the theme's CSS family and any fallback families after commas are kept.

```mermaid
sequenceDiagram
participant A as apply
participant W as walk_object
participant T as Theme
A->>W: props map
W->>T: look up colour or font
T->>W: replacement text
W->>W: edit in place
```

## Tests and how the crate uses it
Lines: 136-234

The tests build a theme with the json macro and check four things: tone and palette names in colour slots are replaced while literal colours and non-slot text such as a text field stay; a themeLayer wins key by key and leaves other host values; a layer can theme a scene alone, and no layer keeps the host theme; and a font keyword takes the theme face, or stays when the theme has no such font. The last test also checks the face was registered by name.

The rest of the crate calls apply or apply_with before mapping a scene, so later mappers see ordinary CSS colours and fonts. Those callers are defined elsewhere.
