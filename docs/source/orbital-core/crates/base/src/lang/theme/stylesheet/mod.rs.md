## What this file is for
Lines: 1-24
This is the root of the stylesheet module in the theme code of the base crate. The doc comment explains the theme architecture: hosts share one data attribute, data-theme with a value like name-light or name-dark, and generated themes define both modes. The module declares five private submodules, config, css, defaults, emitters and tokens, and re-exports only a few items: client_themes and ClientTheme from config, and generate_theme_css, program_themes, program_themes_css, theme_font_files and theme_font_imports from css. Declaring a module with mod and re-exporting items with pub use is how Rust lets a crate keep most files private while giving callers a short, stable path.

```mermaid
flowchart LR
A[stylesheet mod] --> B[config]
A --> C[css]
C --> D[tokens]
C --> E[defaults]
D --> F[emitters]
```

## Fixtures for the tests
Lines: 26-113
The rest of the file is a test module. It imports many token types from the schema module. create_test_theme builds a ThemeDefinition named ocean by hand, with a primary and a background color, one radius and a dark variant that changes only the background. Every optional field is written as None, which shows how wide the token structs are. The first test, test_generate_theme_css, calls generate_theme_css and checks the header, both selectors, a color, a radius and that default colors such as foreground and border appear even though the theme did not set them.

## Parity with the JavaScript runtime
Lines: 115-381
test_emit_skin_axes_parity builds a combined fixture that matches a test in the UI package. The comment says the Rust output and the JavaScript mirror must produce the same CSS variable set for the same input, so passing both tests means the byte-identical contract holds. It builds density, type scale, motion, iconography, elevation and geometry values by hand, calls emit_skin_axes, and checks a list of expected lines. Struct update syntax with Default fills the fields a test does not care about.

The test every_installed_preset_writes_the_same_skin_vars_as_the_runtime_map goes further. For each installed preset it reads the stylesheet lines into a BTreeMap, calls each css_axes function into a CssVars map, and records any difference in either direction. The assertion message prints all drifts and states they are never truncated. This test enforces the design in the emitters file, that both outputs come from one table.

```mermaid
sequenceDiagram
participant T as test
participant S as emit_skin_axes
participant R as css_axes
T->>S: preset tokens
S-->>T: stylesheet lines
T->>R: same tokens
R-->>T: runtime map
```

## Range, diagram and font tests
Lines: 383-580
range_fixture parses JSON for heading, geometry, elevation and surface tokens. The tests check that each variable is emitted, that the font import is not turned into a variable, and that a missing mono file gives no variable. Other tests check that font imports are collected once, are kept out of the theme block because at-import must come first, and that font files are collected across variants, deduplicated and sorted. A dark variant surface replaces the base surface. diagram_fixture covers the diagram, scene and surface diagram variables, with control tests showing a theme without those axes emits none, and that a partial axis emits only its keys. The last test in the group shows that deserializing an unknown line cap value such as wavy fails, which relies on the enum having a closed set of variants.

## Client themes and motion shapes
Lines: 582-625
Three tests cover client_themes: a default key ending in dark sets the base name and the mode, with the first theme used when no key is given, and a dark-only preset reports no light mode and no themes means no default. The display name is built from the name with the first letter in capitals when none is set. The final test checks the motion shape variables for modal, toast and page entry and a control that unset shapes emit nothing.

The module itself is used by the parent theme module, which re-exports its public functions; the compiler calls those to write themes.css.
