## What this file is for
Lines: 1-10
This file turns theme tokens into CSS custom properties, the name for variables like --color-primary that a stylesheet can read. It is the Rust counterpart of a TypeScript function named themeTokensToCssVars in the UI package, as a comment says. It sits in the theme module of the base crate and starts with use super glob to reach ThemeTokens, ThemeMode, ThemeVariant and the css_axes sibling module.

CssVars is a type alias for an IndexMap from string to string from the crate collections module. An IndexMap remembers insertion order, so the output order is the emission order.

## Building the variable map
Lines: 12-72
css_vars takes the base tokens, a mode and an optional dark variant. It creates an empty map and decides whether the dark variant applies: only when the mode equals Dark does it keep the variant, otherwise it uses None. The mode comparison works because ThemeMode derives PartialEq elsewhere.

Inside the function there is a nested helper, map_vars, which takes a mutable reference to the map, a prefix and an optional theme map. It loops over key and value pairs and inserts a name built with format. A nested function cannot capture variables, which is why the map is passed in.

The colors are chosen with and_then and or: take the variant colors if present, else the base. If the variant sets colors, the code also layers in base colors the variant did not name, using entry and or_insert_with, which only inserts when the key is missing. Radii, spacing, typography and shadows follow the same pick-variant-else-base shape with prefixes for radius, space, nothing and shadow.

```mermaid
flowchart LR
A[ThemeTokens] --> C[css_vars]
B[dark variant] --> C
C --> D[map_vars]
C --> E[css_axes]
D --> F[CssVars]
E --> F
```

## The axes and how the crate uses it
Lines: 74-125
The rest of the function calls one function in css_axes for each design axis: density, type_scale, motion, iconography, elevation, geometry, illustration, surface, diagram and scene. Each call is given the chosen option, variant first and base second, and the same mutable map. Those functions live in css_axes, a sibling file, and write their own variables.

The function ends by returning the map. Only keys the tokens set are emitted, so unset ones cascade from the parent in the browser. The theme module and the stylesheet emitters call css_vars to produce values for the runtime. Other callers are defined elsewhere.
