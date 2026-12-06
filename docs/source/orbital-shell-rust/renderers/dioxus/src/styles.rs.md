## What this file is for
Lines: 1-33
This module supplies the stylesheets for the native renderer. The doc comment says it uses the same compiled utility stylesheet as the web client, with preset themes available to hosts that ask for them.

BASE and WEB_CLIENT are constants made with include_str, which embeds the CSS files into the binary at compile time. Three public functions return a Vec of String. stylesheets returns the web client CSS and the base CSS. program_stylesheets takes an OrbitalSchema, asks the core theme module for the themes the program paints, and puts the generated theme CSS first. preset_stylesheets reads the installed ThemePresets, collects their definitions with an iterator chain of into_iter, cloned and collect, and prepends their CSS. Order matters because later sheets can override earlier ones.

```mermaid
flowchart LR
A[program themes css] --> D[stylesheet list]
B[web-client.css] --> D
C[almadar.css] --> D
```

## Inline style projection
Lines: 35-101
style_with_props starts from a base style string without a trailing semicolon, then reads the style object from props with a chain of Option methods, using let else to return the base when none exists. For each key and value, it keeps only string values, converts the name with css_property_name, and appends name, colon and value, adding semicolons between entries. Authored values therefore come after component defaults and win.

css_property_name turns a camelCase name into a CSS property. It maps cssFloat to float, rejects empty names, keeps custom properties that start with two dashes unchanged, and rejects names with characters outside letters, digits, dash and underscore. It adds a leading dash for vendor prefixes like Webkit, Moz, ms and O, then walks the characters and puts a dash before each uppercase letter and lowers it. Returning Option lets invalid names be skipped silently.

## Tests and use
Lines: 103-183
The tests build programs with parse_schema and carry_theme_definitions and check that program stylesheets include the declared theme, an inline theme, and the default theme when none is declared, while preset stylesheets include all presets. Two more tests check that authored CSS is projected after defaults with the right names and that non string values are ignored.

The renderer and shell call these functions when starting a page, and renderers call style_with_props to merge authored style, as game.rs does.

```mermaid
sequenceDiagram
participant R as Renderer
participant S as styles
R->>S: style_with_props base props
S-->>R: style string
```
