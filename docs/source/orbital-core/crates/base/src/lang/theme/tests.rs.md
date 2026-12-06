## What this file is for
Lines: 1-43
This is the unit test file for the theme resolution code in the theme module. It starts with use super glob, so it can call theme_keys, ThemePresets, resolve_theme and the other items of the module, and it uses Arc from the standard library. The helper preset parses a ThemeDefinition from a JSON string, using raw string literals with two hash marks so a color such as hash 000 does not end the literal.

The first tests check theme_keys. A preset with base tokens and a dark variant gives name-light and name-dark, a preset with only base tokens gives name-light, a dark-only preset such as game-rpg gives only the dark key, and a control shows that a variant with another name such as high-contrast adds no key. A fourth test shows that ThemePresets theme_keys sorts keys across presets.

## Fixtures for programs
Lines: 44-121
minimal_orbital builds an Orbital value by listing every field. The inline trait is wrapped in an Arc and built by minimal_trait_def from JSON, because TraitDefinition has many fields and does not implement Default. A comment explains this choice: only the name and the state machine are not optional, so the test goes through serde_json instead of listing every field. Arc is a reference counted pointer that lets several holders share one value. minimal_schema does the same for OrbitalSchema, and presets returns a clone of the installed presets.

```mermaid
flowchart LR
A[minimal_trait_def] --> B[minimal_orbital]
B --> C[minimal_schema]
D[installed presets] --> E[resolve_theme]
C --> E
```

## Resolution tests
Lines: 123-249
resolve_theme_precedence_orbital_over_app_over_default builds three schemas to show the order: no theme gives the default key, an app theme wins over the default, and an orbital theme wins over the app theme. resolve_theme_dark_merges_variant checks that clay-dark gives dark mode and that its primary color differs from the light one, which proves the variant was merged and the key was not just relabeled. It also shows that a requested mode overrides the suffix in the key. resolve_theme_preset_key_lookup checks the clay primary color against a literal value from the installed preset file. installed_presets_cover_every_installed_file compares the number of presets to the number of theme texts.

## Carrying definitions
Lines: 251-341
A helper, carried, lists the names in theme_definitions with iter, flatten and map, where flatten on an Option adds nothing for None. The tests check that carry_theme_definitions writes each referenced preset once, sorted, together with the default base, that the themes a program switches to are carried, and that those switched-to themes never become the resolved theme. Control tests cover a program with no theme, which carries only the default, and an unknown key, which carries nothing for it and resolves as before. The final test in the group shows that a program resolves to the same value from its carried presets as from the installed ones, comparing the serde_json values of both.

## Serialization and painted themes
Lines: 343-413
resolved_theme_serde_round_trip writes a ResolvedTheme to JSON and reads it back. a_program_paints_its_declared_themes_or_the_default_preset checks program_themes with no declared themes and with clay. The next test builds programs from JSON with a closure named program, adds inline and preset themes, and checks painted_themes lists the inline theme first and then the preset it switches to, with a control that a program with none paints the carried default. The helpers key, own_theme and own_themes_schema build a schema with an inline theme with a dark variant, an orbital preset, a switched-to preset and a second inline theme.

## Mixed theme lists and bound keys
Lines: 415-473
a_themes_list_reads_a_theme_the_program_defines_beside_a_registry_key parses a list that mixes a string and an object into ThemeRef values, which shows ThemeRef accepts either form, and checks that a key stays a bare string when written. declared_keys_are_each_registry_key_as_written_and_each_mode_an_inline_theme_defines checks the order of declared_theme_keys. The tests then check that an inline theme without a dark variant declares no dark key, that carrying writes only registry themes, and that a bound key of an inline theme resolves to its own tokens, with the dark variant filling gaps from the base. A control shows that a key no inline theme defines resolves from the presets.

## The key without building
Lines: 475-510
the_theme_key_alone_is_the_key_a_built_theme_carries explains in a comment that a step binds only the key of the current theme, and building the theme on every step was measured as a large part of server CPU. So the key answered without building must equal the key of a built resolution in every branch. The test loops over combinations of app theme, orbital theme, presets, empty presets and mode, and compares resolve_theme_key to resolve_theme, then compares the default and declared key functions. Looping over arrays of cases is how Rust tests cover many branches without a macro.

The file only tests the theme module in mod.rs, which is defined in the same directory.
