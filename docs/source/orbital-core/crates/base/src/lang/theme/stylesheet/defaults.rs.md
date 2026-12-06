## What this file is for
Lines: 1-8
This file holds the default values a generated theme stylesheet uses when a theme does not set a token. It is in the stylesheet module of the theme code in the base crate. Every function returns a BTreeMap from a static string to a static string. A BTreeMap keeps its keys sorted, so the order of any output built from it is the same every time, and a static string slice is a literal that needs no allocation.

The functions are marked pub with crate in parentheses, which means visible anywhere in this crate but not outside it. This is a visibility level between private and fully public.

## General defaults
Lines: 6-58
get_default_tokens builds a map by calling insert for each pair. The groups are shadows, border widths, typography, transitions, transforms for hover and active states, focus ring sizes and component values like the icon stroke width. For example the default font family is a stack starting with Inter and the default timing is ease in out. The map starts as mut and is returned at the end; the type is inferred from the return type of the function and the first insert.

```mermaid
flowchart LR
A[get_default_tokens] --> D[stylesheet writer]
B[get_default_colors_light] --> D
C[get_default_colors_dark] --> D
E[get_default_radii] --> D
```

## Default colors
Lines: 60-160
get_default_colors_light lists the semantic colors: primary, secondary, accent, background, foreground, surface, muted, border, input, status colors, card and ring. Each color that sits on a colored background has a matching foreground. get_default_colors_dark has the same names with values chosen for dark mode, with brighter status colors so they stay readable. Having both maps share the same names means any theme that omits a color still gets a full set in either mode.

## Default radii and how the crate uses it
Lines: 162-172
get_default_radii maps none, sm, md, lg, xl and full to sizes from zero up to 9999 pixels for fully round shapes.

These maps are not called inside this file. The token writer in the tokens file reads them to fill in variables that a theme does not set, and generate_theme_css in the css file passes get_default_tokens to it.
