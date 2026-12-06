## What this file is for
Lines: 1-58
This module resolves which theme a program uses. The doc comment says it mirrors the precedence of the old JavaScript runtime: the theme of an orbital first, then the theme of the whole app, then the baseline default minimalist-light. A theme reference is either an inline ThemeDefinition or a preset key such as clay-dark, which is looked up in a registry of presets. The kernel reads no files at runtime, so a program carries the presets it uses in its themeDefinitions, written by the compiler, while the compiler reads the installed set.

ThemeMode is an enum with Light and Dark. It derives Copy, Default and the serde traits, with the Default derive taking the variant marked with the default attribute. DEFAULT_THEME_BASE and DEFAULT_THEME_KEY name the fallback. ResolvedTheme is the answer: a key, a base, a mode and the merged tokens.

## Presets
Lines: 60-174
ThemeError wraps a serde_json error with the from attribute, which lets the question mark operator convert it automatically. ThemePresets keeps a HashMap from base name to ThemeDefinition in a private field, so callers must use methods. Its methods build and query the registry: from_json parses one definition, merge extends the map, get, len, is_empty, definitions sorted by name and theme_keys sorted. from_definitions takes impl IntoIterator over borrowed definitions with lifetime a, so it accepts a slice or any iterator without copying the source.

installed returns a static reference. It fills a local static OnceLock the first time by parsing each theme text from the language data, panicking if one is broken. The free function theme_keys decides which data-theme keys a preset defines: name-light when it declares base tokens, name-dark when it has a dark variant.

```mermaid
classDiagram
ThemePresets --> ThemeDefinition : holds many
ResolvedTheme --> ThemeMode : mode
ResolvedTheme --> ThemeTokens : tokens
ThemeRef --> ThemeDefinition : Inline
```

## What a program declares
Lines: 176-231
declared_themes returns impl Iterator of references to ThemeRef: the app theme, each orbital theme through filter_map, then the app list of themes, joined by chain. Returning impl Iterator hides the concrete iterator type while keeping it lazy. program_theme_definitions turns those references into definitions without duplicates, matching on the ThemeRef enum: inline definitions as written, empty keys skipped, preset keys looked up by their base. painted_themes takes definitions the program carries and falls back to the default preset it carries. declared_theme_keys lists the keys a program ships stylesheets for, with flat_map and a match on each ref.

## Choosing and building a theme
Lines: 233-393
ThemeChoice is a private struct with a lifetime parameter, holding a key, a base, a mode and an optional borrowed definition. The code splits deciding from building: choosing is cheap and borrows, while build merges tokens and allocates. A caller that needs only the key reads the key field and never builds tokens. resolve_declared_key, resolve_theme and resolve_theme_key are public wrappers over private choose functions.

choose_declared_key first looks for an inline theme a schema defines under the base name, using find_map, and otherwise uses the preset. choose_theme finds the orbital by name, then orbital theme or app theme, else the default with the requested mode or the default mode. choose_preset splits the key into base and mode and builds a choice with no definition when the preset is unknown, so an unknown key still resolves to a key.

carry_theme_definitions fills schema theme_definitions with the presets a program references, plus the default base, sorted and deduped. The expression not empty then_some gives Some only if the vector is not empty.

## Splitting keys and merging tokens
Lines: 395-500
split_theme_key strips a dark or light suffix and treats anything else as a bare base in light mode. merge_theme_tokens builds a new ThemeTokens by taking each axis from the dark variant if it has one, else from the base, using clone and or_else. merge_colors_map does the one deeper merge: colors the variant leaves out are filled from the base using entry and or_insert_with. empty_tokens returns a ThemeTokens with every field None, used for an unknown preset.

## Submodules
Lines: 502-514
The file ends by declaring the stylesheet module as public and re-exporting several of its items, declaring the css module and re-exporting css_vars and CssVars, and declaring css_axes as private. Two test modules are compiled only for tests. Re-exporting with pub use lets other code write the short path through theme.

The rest of the crate and the compiler call resolve_theme for the current theme, carry_theme_definitions at compile time, and the stylesheet functions to write themes.css. Those callers are defined elsewhere.
