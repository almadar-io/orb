## What this file is for
Lines: 1-25
This file writes the body of a theme block in a stylesheet: the colors, radii, typography, shadows, transitions and the skin axes, each with defaults filled in for anything a theme leaves out. It belongs to the stylesheet module of the theme code in the base crate. The imports pull in the default maps from defaults, emit_axes and SkinAxes from emitters, the token types, and BTreeMap.

emit_skin_axes takes a ThemeTokens and an indent string and returns the skin axes as lines. It builds a SkinAxes with each axis borrowed from the tokens using as_ref, which turns an Option of an owned value into an Option of a reference without moving it. All the functions here are pub with crate in parentheses, so only code in this crate can call them.

## The dark cascade for skin axes
Lines: 27-67
emit_skin_axes_dark picks each axis from the dark variant when the variant declares it, and from the base tokens otherwise. The pattern, and_then to look inside the Option of the variant and or to fall back, repeats for all nine axes. The doc comment calls it a category-level cascade: a dark axis replaces the whole base axis rather than merging key by key. This is the same rule the runtime applies in css_vars and the theme merge function.

```mermaid
flowchart LR
A[base tokens] --> C[emit_skin_axes_dark]
B[dark variant] --> C
C --> D[SkinAxes]
D --> E[emit_axes]
```

## Light mode tokens
Lines: 69-204
generate_tokens_css writes the complete set of variables for light mode. It takes tokens, an indent, the defaults map and a flag named with a leading underscore, which tells the compiler the parameter is unused on purpose. It builds a String with push_str and format.

For colors it loops over the default light colors, a BTreeMap so the order is stable. For each key it looks in the theme colors with and_then and map, and uses unwrap_or with the default when the theme has none. It then adds any custom colors the theme has that are not in the defaults, using contains_key. Radii follow the same pair of loops.

The other groups walk the shared defaults and pick keys by prefix with starts_with: border width, then font, letter and line for typography, shadow for shadows, transition, hover and active for transforms, focus and icon. Typography and shadows check the theme first. For shadows the key is stripped of its shadow prefix, because the theme stores them without the prefix. The function ends by appending emit_skin_axes. Because each section is a loop over a sorted map, the CSS is deterministic.

## Dark mode tokens
Lines: 206-342
generate_tokens_css_dark writes the complete dark set. For colors, the priority is the dark variant, then the dark defaults; note that base colors are read into a variable with a leading underscore and not used, so base theme colors do not carry into dark mode. Custom colors from the variant are added after the defaults. Radii, typography, transitions, transforms, focus and icons are the same as light mode and come from the base tokens or defaults.

Shadows use a three-step chain: the dark variant first, then the base tokens with or_else, which only runs when the first lookup misses, then the default. The function ends by appending emit_skin_axes_dark.

The css file in the same module calls both functions inside generate_theme_css, and the tests in the module file call the skin axis functions directly. The default maps are defined in the defaults file.
