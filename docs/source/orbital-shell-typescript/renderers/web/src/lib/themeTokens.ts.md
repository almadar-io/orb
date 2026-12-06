## What this file is for
Lines: 1-33
This module is the runtime mirror of the compiler's theme code generation. The header explains that the compile path reads a theme's tokens and emits CSS custom properties into a data-theme block, while the runtime reads the same tokens object directly and produces the same map of variable names to values. Keeping the two byte-identical at the variable level is the contract, so editing tokens in the Studio produces the same result as editing them in source and compiling. One intended difference: compile emits the full set, while runtime emits only the keys present, so missing keys cascade from the parent theme rule. The per-axis tables are the one mapping between a typed field and its variable name, read forward here and in reverse by a migration script.

## Imports and the flat-table helper
Lines: 35-87
The long type import lists the token axis types from core. ThemeMode is a union of light and dark. StringValueKey is a mapped type: for each key K of T it keeps K when the value extends string or undefined, otherwise never, and then indexes by keyof T to produce a union of the surviving keys. This excludes nested objects. FlatVarEntry pairs a cssVar name with such a key. applyFlat is generic and loops over a table, reading obj at key with a cast to string or undefined, whose comment explains that the correlation cannot be collapsed inside a generic body and that the cast never goes through any or unknown. It sets a variable only when the value is defined.

```mermaid
flowchart LR
A[token object] --> B[applyFlat]
C[FlatVarEntry table] --> B
B --> D[CSS var map]
```

## The axis tables
Lines: 89-272
Each table is a constant readonly array. Density has spacing steps from space0 to space12 and element sizes for buttons, inputs, rows and cards. Type has family, heading voice, ten size keys and seven intent names. Motion has duration keys, easing keys, six intents and per-surface shapes. Iconography, elevation, geometry, surface, diagram and scene axes follow with their own flat tables. The comments say several of these orderings are exactly as emitted, so the order is part of the contract with the Rust code.

## themeTokensToCssVars
Lines: 274-388
LEGACY_PREFIXES is a const object for colors, radii, spacing and shadows, and as const keeps its literal types. themeTokensToCssVars takes tokens, a mode defaulting to light and an optional dark variant. In dark mode each category prefers the variant's value when present, otherwise the base. For colors, base colors are layered under a dark variant that supplies only some, and a value is added only when its variable is not already set. Typography keys already carry their prefix, so they become double-dash names directly. The skin axes are then picked the same way and passed to emitters, and surface, diagram and scene use applyFlat.

## Axis emitters and the theme reference
Lines: 390-510
emitDensity applies the spacing and element tables. emitTypeIntent writes size, weight and leading variables as var references to the scale. emitTypeScale applies the family and heading tables, then the size scale and the intents. emitMotion writes durations, easings, intents as var references, shapes, and optional entry, stagger, busy delay and skeleton display values. enterKeyframe maps an entry keyword to an almadar-enter keyframe name, keeping none as none. emitIconography, emitElevation and emitGeometry are one-line wrappers over applyFlat. emitIllustration sets a loading image variable and switches the loader displays when a loading asset exists. resolveThemeForRuntime returns the definition, and returns undefined for a string reference, since the compiler's import phase should have inlined it. The theme provider elsewhere calls these functions.

```mermaid
flowchart LR
A[themeTokensToCssVars] --> B[emitDensity]
A --> C[emitTypeScale]
A --> D[emitMotion]
A --> E[3 more emitters]
```
